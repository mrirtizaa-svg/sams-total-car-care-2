import { Readable } from 'node:stream';
import { timingSafeEqual } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';

// A normal Netlify deployment, not a Preview Server. Static browser assets
// are served by Netlify; all HTML and API routes require a review password.
export const config = { path: ['/', '/*'], preferStatic: true };
const safeHeaders = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'", 'Permissions-Policy': 'microphone=(), camera=(), geolocation=()', 'X-Frame-Options': 'DENY' };
const plain = (body, status, extra={}) => new Response(body, { status, headers: { ...safeHeaders, 'Content-Type':'text/plain; charset=utf-8', ...extra } });
function equal(a,b) { const x=Buffer.from(a||''), y=Buffer.from(b||''); return x.length===y.length && timingSafeEqual(x,y); }
let app;
async function application(password) {
  if (!app) {
    process.env.SAM_NETLIFY_REVIEW='true';
    process.env.MODE='demo';
    process.env.BOOKING_PROVIDER='google';
    process.env.GHL_TEXT_PREVIEW_ENABLED='true';
    process.env.GHL_VOICE_PREVIEW_ENABLED='true';
    process.env.SAM_LEGACY_TEXT_TESTS='false';
    process.env.HOST='127.0.0.1';
    process.env.PREVIEW_USER='review';
    process.env.PREVIEW_PASSWORD=password;
    // Optional separate owner password. Otherwise use the same strong review password.
    if (!process.env.OWNER_PASSWORD || process.env.OWNER_PASSWORD.length<16 || process.env.OWNER_PASSWORD==='sams-review-demo') process.env.OWNER_PASSWORD=password;
    process.env.DEMO_STORE_DIR=path.join(tmpdir(),'sam-netlify-review');
    app=import('../../server.mjs');
  }
  return app;
}
export default async function site(request, context={}) {
  const password=process.env.REVIEW_PASSWORD;
  if (!password || password.length<16 || password==='sams-review-demo') return plain('Private SAM review is locked. Set REVIEW_PASSWORD (at least 16 characters) in Netlify and redeploy.',503);
  const expected='Basic '+Buffer.from('review:'+password).toString('base64');
  if (!equal(request.headers.get('authorization'),expected)) return plain('Private SAM review. Enter username review and the review password.',401,{'WWW-Authenticate':'Basic realm="SAM private review", charset="UTF-8"'});
  try {
    const url=new URL(request.url);
    // Only the regular customer/owner/API routes are dispatched; no arbitrary file paths.
    const req=request.body ? Readable.fromWeb(request.body) : Readable.from([]);
    req.url=url.pathname+url.search;
    req.method=request.method==='HEAD'?'GET':request.method;
    req.headers=Object.fromEntries(request.headers);
    req.headers.host=url.host;
    req.headers['x-forwarded-proto']=url.protocol.slice(0,-1);
    req.socket={remoteAddress:context.ip||'review'};
    let status,headers,body;
    const res={writeHead(code,values){status=code;headers=values;},end(value){body=value;}};
    const {handleRequest}=await application(password);
    await handleRequest(req,res);
    if (!status) return plain('Review application did not return a response.',500);
    return new Response(request.method==='HEAD'||[204,205,304].includes(status)?null:body,{status,headers});
  } catch (error) {
    // Keep diagnostic details in the private function logs, never in the browser response.
    console.error('[SAM review] Application failure:', error?.name, error?.code, error?.message);
    return plain('Review application could not start. Check the Netlify function logs.',500);
  }
}
