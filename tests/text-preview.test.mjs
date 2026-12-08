import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {TEXT_WIDGET_ID,TEXT_LOADER,TEXT_RESOURCES,textCsp,textPreviewEnabled} from '../src/text-embed.mjs';
import {VOICE_WIDGET_ID} from '../src/voice-embed.mjs';
import {DEFAULT_GOOGLE_BOOKING_URL} from '../src/booking-embed.mjs';
import {routes} from '../src/business.mjs';
const base='http://127.0.0.1:3095',store=fs.mkdtempSync(path.join(os.tmpdir(),'sam-v11-'));let server;
before(async()=>{server=spawn(process.execPath,['server.mjs'],{env:{...process.env,MODE:'demo',BOOKING_PROVIDER:'google',GOOGLE_BOOKING_URL:'',HOST:'127.0.0.1',PORT:'3095',DEMO_STORE_DIR:store,GHL_VOICE_PREVIEW_ENABLED:'true',GHL_TEXT_PREVIEW_ENABLED:'true',PREVIEW_USER:'',PREVIEW_PASSWORD:''},stdio:'pipe'});await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',n=>reject(Error('Server exited '+n)));server.once('error',reject);});});
after(()=>{server?.kill();fs.rmSync(store,{recursive:true,force:true});});
const get=p=>fetch(base+p,{redirect:'manual'});
test('All public pages use one lazy text entry; Voice and owner pages never receive text loader',async()=>{
 for(const p of routes){const r=await get(p),h=await r.text();assert.equal(r.status,200,p);const enabled=p!=='/demo/owner';assert.equal(h.includes(TEXT_WIDGET_ID),enabled,p);assert.equal((h.match(/id="sam-text-runtime"/g)||[]).length,enabled?1:0,p);assert.equal(h.includes('/text-preview.js'),enabled,p);assert.ok(!h.includes(VOICE_WIDGET_ID),p);assert.ok(!h.includes('data-chat data-approved-photos'),p);assert.ok(!h.includes('class="chat-form"'),p);assert.ok(!h.includes('src="'+TEXT_LOADER+'"'),p);assert.match(r.headers.get('permissions-policy'),/microphone=\(\)/,p);}
 const r=await get('/sam-ai?mode=voice'),h=await r.text();assert.ok(h.includes(VOICE_WIDGET_ID));assert.ok(!h.includes(TEXT_WIDGET_ID));assert.ok(!h.includes('/text-preview.js'));assert.match(r.headers.get('permissions-policy'),/microphone=\(self/);
});
test('Official widget identity, public API and ready event only; retired local composer is absent',async()=>{
 const js=await (await get('/text-preview.js')).text();assert.ok(js.includes("script.setAttribute('data-widget-id',widgetId)"));assert.ok(js.includes(TEXT_LOADER));assert.ok(js.includes(TEXT_RESOURCES));assert.ok(!js.includes(VOICE_WIDGET_ID));for(const method of ['openWidget','closeWidget','isActive','LC_chatWidgetLoaded'])assert.ok(js.includes(method));
 assert.ok(js.indexOf("window.addEventListener('LC_chatWidgetLoaded'")<js.indexOf('document.body.append(script)'));assert.ok(!js.includes('sendMessage'));assert.ok(!js.includes('shadowRoot'));assert.ok(!js.includes('deviceId'));
 const app=await (await get('/app.js')).text();assert.ok(!app.includes('/api/answer'));assert.ok(!app.includes('/api/chat-booking'));assert.ok(!app.includes('chatState.history'));
 const h=await (await get('/sam-ai?vehicle=Pickup&year=2019&service=krown')).text();assert.match(h,/data-sam-text-open/);assert.match(h,/data-sam-text-close hidden/);assert.match(h,/id="text-context"/);assert.match(h,/\/sam-ai\?mode=voice/);assert.match(h,/href="\/booking"/);
});
test('Google calendar frame CSP is merged, microphone disabled, only scoped vendor families and verified font hosts',async()=>{
 for(const p of ['/','/sam-ai','/booking','/pricing']){const r=await get(p);const c=r.headers.get('content-security-policy');const map=Object.fromEntries(c.split(';').map(s=>s.trim().split(/\s+/)).filter(a=>a[0]).map(([k,...a])=>[k,a]));assert.equal(map['default-src'].join(' '),"'self'");assert.equal(map['object-src'].join(' '),"'none'");assert.equal(map['frame-ancestors'].join(' '),"'none'");assert.equal(map['base-uri'].join(' '),"'none'");assert.equal(map['form-action'].join(' '),"'self'");for(const key of ['script-src','style-src','connect-src','img-src','frame-src','font-src']){assert.ok(!map[key].includes('*'));assert.ok(!map[key].includes('https:'));assert.ok(!map[key].includes('wss:'));assert.ok(!map[key].includes("'unsafe-eval'"));}assert.ok(map['style-src'].includes('https://fonts.bunny.net'));assert.ok(map['font-src'].includes('https://fonts.bunny.net'));assert.equal(map['frame-src'].includes('https://calendar.google.com'),p==='/booking');assert.match(r.headers.get('permissions-policy'),/microphone=\(\)/);assert.equal(r.headers.get('x-frame-options'),'DENY');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.match(r.headers.get('x-robots-tag'),/noindex/);if(p==='/booking')assert.ok((await r.text()).includes(DEFAULT_GOOGLE_BOOKING_URL));}
 assert.equal(textPreviewEnabled({GHL_TEXT_PREVIEW_ENABLED:'false'}),false);
 const c=(await get('/demo/owner')).headers.get('content-security-policy');assert.ok(!c.includes('leadconnectorhq.com'));
 const sample="default-src 'self'; frame-src https://calendar.google.com; script-src 'self'; object-src 'none'";assert.equal((textCsp(sample).match(/frame-src/g)||[]).length,1);
});
test('Local chat and booking writes are not available; no synthetic answer or record created',async()=>{
 for(const p of ['/api/answer','/api/chat-booking','/api/bookings','/api/manage-booking']){const r=await fetch(base+p,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({question:'How much for a pickup?'})});assert.ok([409,410].includes(r.status));const b=await r.json();assert.ok(!b.answer);assert.ok(!b.id);}
 assert.equal(fs.existsSync(path.join(store,'enquiries.json')),false);
});
