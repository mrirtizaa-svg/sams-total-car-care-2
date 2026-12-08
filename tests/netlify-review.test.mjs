import {test} from 'node:test';
import assert from 'node:assert/strict';
import site, {config} from '../netlify/functions/site.mjs';
import {routes} from '../src/business.mjs';
const base='https://sam-review.example.test';
const secret='example-long-review-password-for-test';
const auth='Basic '+Buffer.from('review:'+secret).toString('base64');
const call=(url,opts={})=>site(new Request(base+url,{...opts,headers:{authorization:auth,...opts.headers}}),{ip:'192.0.2.10'});
test('ordinary Netlify function: closed by default, authenticated pages and route-specific CSP',async()=>{
 delete process.env.REVIEW_PASSWORD;
 assert.equal((await call('/')).status,503);
 process.env.REVIEW_PASSWORD=secret;
 assert.equal((await call('/',{headers:{authorization:'wrong'}})).status,401);
 assert.equal((await call('/api/owner/enquiries',{headers:{authorization:'wrong'}})).status,401);
 assert.equal(config.preferStatic,true);
 for(const path of routes){const r=await call(path);assert.equal(r.status,200,path);assert.match(await r.text(),/<!doctype html>/i,path);assert.match(r.headers.get('x-robots-tag'),/noindex/);}
 const home=await call('/');assert.match(await home.text(),/6b13108cdf6f590bd0c9ddab/);
 const voice=await call('/sam-ai?mode=voice');const voiceHtml=await voice.text();assert.match(voiceHtml,/6b12fd4845b782e2193241d9/);assert.doesNotMatch(voiceHtml,/6b13108cdf6f590bd0c9ddab/);assert.match(voice.headers.get('permissions-policy'),/microphone=\(self/);assert.match(voice.headers.get('content-security-policy'),/fonts.bunny.net/);
 const booking=await call('/booking');assert.match(await booking.text(),/https:\/\/calendar.google.com\/calendar\/appointments/);assert.match(booking.headers.get('content-security-policy'),/frame-src https:\/\/calendar.google.com/);
 assert.equal((await call('/api/answer')).status,410);assert.equal((await call('/api/bookings')).status,409);
 assert.equal((await call('/api/owner/enquiries')).status,401);
 assert.equal((await call('/demo/owner/login',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',origin:'https://unrelated.example.test'},body:'password='+secret})).status,403);
 const login=await call('/demo/owner/login',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',origin:base},body:'password='+secret});assert.equal(login.status,303);assert.match(login.headers.get('set-cookie'),/HttpOnly; SameSite=Strict; Path=\/; Max-Age=28800; Secure/);
 const cookie=login.headers.get('set-cookie').split(';')[0];assert.equal((await call('/api/owner/enquiries',{headers:{cookie}})).status,200);
 assert.equal((await call('/api/owner/enquiries',{headers:{cookie:cookie.slice(0,-1)+(cookie.endsWith('a')?'b':'a')}})).status,401);
 const head=await call('/',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
});
