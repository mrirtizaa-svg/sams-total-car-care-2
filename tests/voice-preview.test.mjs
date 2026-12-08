import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import vm from 'node:vm';
import {voicePreviewEnabled,voicePreviewActive,VOICE_LOADER,VOICE_RESOURCES,VOICE_WIDGET_ID} from '../src/voice-embed.mjs';
import {routes} from '../src/business.mjs';
import {DEFAULT_GOOGLE_BOOKING_URL} from '../src/booking-embed.mjs';
const base='http://127.0.0.1:3097';const store=fs.mkdtempSync(path.join(os.tmpdir(),'sams-voice-qa-'));let server;
before(async()=>{server=spawn(process.execPath,['server.mjs'],{env:{...process.env,MODE:'demo',BOOKING_PROVIDER:'google',GOOGLE_BOOKING_URL:'',HOST:'127.0.0.1',PORT:'3097',DEMO_STORE_DIR:store,GHL_VOICE_PREVIEW_ENABLED:'true',PREVIEW_USER:'',PREVIEW_PASSWORD:''},stdio:'pipe'});await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',code=>reject(Error('Server exited: '+code)));server.once('error',reject);});});
after(()=>{server?.kill();fs.rmSync(store,{recursive:true,force:true});});
const get=p=>fetch(base+p,{redirect:'manual'});
test('Voice is explicitly page scoped; one exact official loader, no fake controls',async()=>{
 const r=await get('/sam-ai?mode=voice');assert.equal(r.status,200);const h=await r.text();
 assert.equal((h.match(new RegExp(VOICE_LOADER.replaceAll('.','\\.'),'g'))||[]).length,1);
 assert.match(h,new RegExp(`src="${VOICE_LOADER}" data-resources-url="${VOICE_RESOURCES}" data-widget-id="${VOICE_WIDGET_ID}"`));
 assert.equal((h.match(/id="sam-voice-provider"/g)||[]).length,1);
 assert.match(h,/id="voice-tab"[^>]*data-ai-mode="voice"/);assert.match(h,/href="\/sam-ai\?mode=voice" role="tab" aria-selected="true"/);
 assert.match(h,/id="chat-mode"[^>]*hidden/);assert.match(h,/native-voice-mount[^>]*>[\s\S]*sam-voice-provider/);
 assert.match(h,/Web Call Failed/);assert.match(h,/builder worked after audio settings were corrected/);assert.match(h,/id="voice-check-mic"/);assert.match(h,/Talk to SAM/);assert.match(h,/href="\/booking"/);assert.match(h,/SAM — AI Receptionist — DEMO/);
 for(const x of ['id="voice-demo"','id="voice-example"','Illustrative transcript','data-chat','assistant-dock','Connected successfully','Listening…'])assert.ok(!h.includes(x),x);
 assert.match(r.headers.get('x-robots-tag'),/noindex/);
});
test('All 23 normal routes and Chat view exclude Voice and keep microphone restrictions',async()=>{
 for(const p of [...routes,'/sam-ai?mode=chat','/sam-ai?mode=voice&mode=voice','/booking?mode=voice','/pricing?mode=voice']){
 const r=await get(p);assert.equal(r.status,200,p);const h=await r.text();assert.ok(!h.includes('src="'+VOICE_LOADER+'"'),p);assert.ok(!h.includes(VOICE_WIDGET_ID),p);assert.match(r.headers.get('permissions-policy'),/microphone=\(\)/);assert.equal(r.headers.get('content-security-policy').includes('leadconnectorhq.com'),p!=='/demo/owner',p);assert.equal(r.headers.get('content-security-policy').includes('fonts.bunny.net'),p!=='/demo/owner',p);assert.ok(!h.includes('voice-check-mic'),p);
 }
 const h=await (await get('/sam-ai')).text();assert.match(h,/id="sam-text-runtime"/);assert.doesNotMatch(h,/data-chat/);assert.match(h,/href="\/sam-ai\?mode=voice"/);assert.ok(!h.includes('voice-example'));
 const home=await (await get('/')).text();assert.match(home,/assistant-dock/);
});
test('Only active Voice view permits microphone and provider resources, retains other controls',async()=>{
 const r=await get('/sam-ai?mode=voice');const c=r.headers.get('content-security-policy'),p=r.headers.get('permissions-policy');assert.ok(c.includes('https://*.leadconnectorhq.com'));assert.ok(c.includes("connect-src 'self' https: wss:"));const directives=Object.fromEntries(c.split(';').map(x=>x.trim().split(/\s+/)).filter(x=>x[0]).map(([key,...v])=>[key,v]));assert.ok(directives['style-src'].includes('https://fonts.bunny.net'));assert.deepEqual(directives['font-src'],["'self'",'data:','https://fonts.gstatic.com','https://fonts.bunny.net']);assert.ok(c.includes("frame-ancestors 'none'"));assert.ok(c.includes("form-action 'self'"));assert.ok(!c.includes("'unsafe-eval'"));assert.match(p,/microphone=\(self/);assert.match(p,/camera=\(\), geolocation=\(\)/);
 assert.equal(voicePreviewEnabled({GHL_VOICE_PREVIEW_ENABLED:'false'}),false);assert.equal(voicePreviewActive('/sam-ai',new URLSearchParams('mode=voice'),false),false);assert.equal(voicePreviewActive('/booking',new URLSearchParams('mode=voice'),true),false);
});
test('Font fix is narrowly scoped: existing non-font CSP and response protections remain unchanged',async()=>{
 const r=await get('/sam-ai?mode=voice');const c=r.headers.get('content-security-policy');
 const vendor='https://*.leadconnectorhq.com https://*.gohighlevel.com https://*.msgsndr.com';
 const captcha='https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://recaptcha.google.com';
 const v9=`default-src 'self'; script-src 'self' ${vendor} ${captcha}; style-src 'self' 'unsafe-inline' ${vendor} https://fonts.googleapis.com; img-src 'self' blob: data: https:; connect-src 'self' https: wss:; font-src 'self' data: https:; media-src 'self' blob: https:; worker-src 'self' blob:; frame-src ${vendor} ${captcha}; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`;
 assert.equal(c.replace('https://fonts.googleapis.com https://fonts.bunny.net','https://fonts.googleapis.com').replace("font-src 'self' data: https://fonts.gstatic.com https://fonts.bunny.net","font-src 'self' data: https:"),v9);
 assert.equal(r.headers.get('x-frame-options'),'DENY');assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.match(r.headers.get('cache-control'),/no-store/);
 for(const file of fs.readdirSync(new URL('../public/',import.meta.url)).filter(x=>x.endsWith('.css')))assert.doesNotMatch(fs.readFileSync(new URL('../public/'+file,import.meta.url),'utf8'),/@import\s/i,file);
});
test('Google booking remains official inline iframe, local appointment writes remain blocked',async()=>{
 const r=await get('/booking');const h=await r.text();assert.ok(h.includes(DEFAULT_GOOGLE_BOOKING_URL));assert.match(h,/title="Book your vehicle service"/);assert.ok(!h.includes('src="'+VOICE_LOADER+'"'));assert.match(r.headers.get('permissions-policy'),/microphone=\(\)/);
 for(const p of ['/api/bookings','/api/chat-booking','/api/manage-booking']){const r=await fetch(base+p,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:'{}'});assert.equal(r.status,409,p);}
 assert.equal(fs.existsSync(path.join(store,'enquiries.json')),false);
});
// Exercise only the host status logic in isolation: these synthetic DOM events
// are not provider responses, and never simulate a successful voice call.
const code=fs.readFileSync(new URL('../public/voice-preview.js',import.meta.url),'utf8');
function harness(options={}){
 const elements=Object.fromEntries(['voice-widget-status','voice-mic-status','voice-rtc-status','voice-check-mic','voice-mic-test'].map(id=>[id,{textContent:'',dataset:{},disabled:false,addEventListener(name,fn){this[name]=fn}}]));
 const events={},docEvents={},mediaEvents={};let requested=0,timer,stopped=0,received;
 const permission={state:options.permission??'prompt',addEventListener(name,fn){this[name]=fn}};
 let inputs=options.inputs??1;
 const track={readyState:'live',stop(){stopped++;this.readyState='ended'}};
 const media={async enumerateDevices(){if(options.enumerationError)throw Error('Unavailable');return Array.from({length:inputs},()=>({kind:'audioinput',deviceId:'not-used',label:'not-used'})).concat({kind:'audiooutput'});},addEventListener(name,fn){mediaEvents[name]=fn},async getUserMedia(constraints){requested++;received=constraints;if(options.error)throw Object.assign(Error('Test-only rejection'),{name:options.error});if(options.capture)return options.capture();return{getAudioTracks:()=>[track],getTracks:()=>[track]};}};
 const context={window:{isSecureContext:options.secure!==false,RTCPeerConnection:options.rtc===false?undefined:function(){throw Error('Must not create peer connection')},addEventListener:(name,fn)=>events[name]=fn},document:{getElementById:id=>elements[id],addEventListener:(name,fn)=>docEvents[name]=fn,permissionsPolicy:{allowsFeature:()=>options.policy!==false}},navigator:{mediaDevices:options.noMedia?undefined:media,permissions:options.noPermission?undefined:{query:async()=>{if(options.permissionError)throw Error('Unsupported');return permission}}},setTimeout:fn=>{timer=fn;return 1},clearTimeout:()=>{timer=null}};
 vm.runInNewContext(code,context);return{elements,events,docEvents,mediaEvents,permission,track,requested:()=>requested,stopped:()=>stopped,received:()=>received,timeout:()=>timer?.(),setInputs:n=>{inputs=n},rerun:()=>vm.runInNewContext(code,context)};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('Host failure and timeout are honest; documented widget-loaded event is not call success',()=>{
 const h=harness();h.docEvents.error({target:{id:'sam-voice-provider'}});assert.match(h.elements['voice-widget-status'].textContent,/Unable to load/);assert.equal(h.elements['voice-widget-status'].dataset.state,'error');assert.match(h.elements['voice-widget-status'].textContent,/No call has started/);assert.equal(h.requested(),0);
 const t=harness();t.timeout();assert.match(t.elements['voice-widget-status'].textContent,/No connection has been verified/);
 const l=harness();l.docEvents.load({target:{id:'sam-voice-provider'}});assert.match(l.elements['voice-widget-status'].textContent,/Waiting/);l.events.LC_chatWidgetLoaded();assert.match(l.elements['voice-widget-status'].textContent,/widget loaded/);assert.doesNotMatch(l.elements['voice-widget-status'].textContent,/connected|call active|listening/i);assert.equal(l.requested(),0);
});
test('Passive permission guidance covers blocked, prompt, granted and insecure contexts without recording',async()=>{
 for(const [state,expected] of [['denied',/blocked/],['prompt',/may ask/],['granted',/does not mean a call is active/]]){const h=harness({permission:state});await settle();assert.match(h.elements['voice-mic-status'].textContent,expected);assert.equal(h.requested(),0);assert.equal(h.elements['voice-check-mic'].disabled,state==='denied');}
 const h=harness({secure:false});assert.match(h.elements['voice-mic-status'].textContent,/HTTPS or localhost/);assert.equal(h.requested(),0);assert.equal(h.elements['voice-check-mic'].disabled,true);
});
test('Missing microphone, unplug/replug and focus refresh are passive and recover without stale device references',async()=>{
 const h=harness({permission:'granted',inputs:0});await settle();assert.equal(h.elements['voice-mic-status'].dataset.state,'missing');
 h.setInputs(1);h.mediaEvents.devicechange();await settle();assert.equal(h.elements['voice-mic-status'].dataset.state,'available');assert.equal(h.elements['voice-mic-test'].dataset.state,'recheck');
 h.setInputs(0);h.events.focus();await settle();assert.equal(h.elements['voice-mic-status'].dataset.state,'missing');assert.equal(h.requested(),0);
 const p=harness({permission:'prompt',inputs:0});await settle();assert.match(p.elements['voice-mic-status'].textContent,/permission can hide devices/);assert.equal(p.requested(),0);
});
test('Opt-in microphone diagnostic requests only default input, releases tracks, never marks widget or call connected',async()=>{
 const h=harness({permission:'granted'});await settle();const run=h.elements['voice-check-mic'].click;await run();await settle();
 assert.equal(h.requested(),1);assert.deepEqual(JSON.parse(JSON.stringify(h.received())),{audio:true,video:false});assert.equal(h.stopped(),1);assert.equal(h.elements['voice-mic-test'].dataset.state,'passed');assert.match(h.elements['voice-mic-test'].textContent,/no voice call has been verified/);assert.notEqual(h.elements['voice-widget-status'].dataset.state,'loaded');assert.equal(h.elements['voice-check-mic'].disabled,false);
 h.mediaEvents.devicechange();await settle();assert.equal(h.elements['voice-mic-test'].dataset.state,'recheck');assert.equal(h.requested(),1);
});
test('Opt-in diagnostic distinguishes missing, stale, denied, busy and interrupted inputs',async()=>{
 for(const [error,expected] of [['NotFoundError',/No matching microphone/],['OverconstrainedError',/requested audio device/],['NotAllowedError',/denied or blocked/],['NotReadableError',/could not open/],['AbortError',/interrupted/]]){
  const h=harness({error});await settle();await h.elements['voice-check-mic'].click();assert.equal(h.elements['voice-mic-test'].dataset.state,'error');assert.match(h.elements['voice-mic-test'].textContent,expected);assert.equal(h.requested(),1);assert.equal(h.elements['voice-check-mic'].disabled,false);
 }
});
test('Policy, missing API, unavailable WebRTC and unsupported permission/enumeration are diagnosed without a call',async()=>{
 for(const options of [{policy:false},{noMedia:true}]){const h=harness(options);await settle();assert.equal(h.elements['voice-check-mic'].disabled,true);assert.equal(h.requested(),0);}
 const h=harness({rtc:false,permissionError:true,enumerationError:true});await settle();assert.match(h.elements['voice-rtc-status'].textContent,/not detected/);assert.match(h.elements['voice-mic-status'].textContent,/not been determined/);assert.equal(h.requested(),0);
});
test('Permission changes disable/re-enable the diagnostic; duplicate host initialization never adds capture or reloads provider',async()=>{
 const h=harness({permission:'granted'});await settle();const click=h.elements['voice-check-mic'].click;h.rerun();assert.equal(h.elements['voice-check-mic'].click,click);h.permission.state='denied';h.permission.change();await settle();assert.equal(h.elements['voice-check-mic'].disabled,true);await click();assert.equal(h.requested(),0);h.permission.state='granted';h.permission.change();await settle();assert.equal(h.elements['voice-check-mic'].disabled,false);
});
test('A device change during a diagnostic prevents a stale success; rapid repeat clicks do not open two streams',async()=>{
 let finish,stops=0;const h=harness({permission:'granted',capture:()=>new Promise(resolve=>{finish=resolve})});await settle();const first=h.elements['voice-check-mic'].click();assert.equal(h.elements['voice-check-mic'].disabled,true);await h.elements['voice-check-mic'].click();assert.equal(h.requested(),1);h.mediaEvents.devicechange();const track={readyState:'live',stop(){stops++}};finish({getAudioTracks:()=>[track],getTracks:()=>[track]});await first;assert.equal(stops,1);assert.equal(h.elements['voice-mic-test'].dataset.state,'recheck');
});
