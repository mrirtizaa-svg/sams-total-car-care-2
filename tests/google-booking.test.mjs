import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {DEFAULT_GOOGLE_BOOKING_URL,googleBookingUrl,bookingWidgets,resolveBooking,bookingPreviewMode} from '../src/booking-embed.mjs';
import {catalogue,bookingLink,types} from '../public/catalog.mjs';
import {routes} from '../src/business.mjs';
const base='http://127.0.0.1:3096';const store=fs.mkdtempSync(path.join(os.tmpdir(),'sams-google-qa-'));let server;
const URL='https://calendar.google.com/calendar/appointments/schedules/AcZssZ26t2HxeMSsCR0612f0_kYIg8ZSkXMGFyLMxJwANxYQirKp4rXOO6w4RQBjWkkHGwwh2TgnkR7O?gv=true';
const get=(url)=>fetch(base+url,{redirect:'manual'});
const post=(url,data)=>fetch(base+url,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(data)});
before(async()=>{server=spawn(process.execPath,['server.mjs'],{env:{...process.env,MODE:'demo',BOOKING_PROVIDER:'google',GOOGLE_BOOKING_URL:'',HOST:'127.0.0.1',PORT:'3096',DEMO_STORE_DIR:store,PREVIEW_USER:'',PREVIEW_PASSWORD:''},stdio:'pipe'});await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',code=>reject(Error('Server exited: '+code)));server.once('error',reject);});});
after(()=>{server?.kill();fs.rmSync(store,{recursive:true,force:true});});
test('Google is default; centralized URL can be replaced at runtime; reject other origins and non-inline URLs',()=>{
 assert.equal(DEFAULT_GOOGLE_BOOKING_URL,URL);assert.equal(bookingPreviewMode({}),'google');assert.deepEqual(Object.keys(bookingWidgets),['krown']);
 const replacement='https://calendar.google.com/calendar/appointments/schedules/replacement_schedule?gv=true';
 assert.equal(resolveBooking(new URLSearchParams(),{GOOGLE_BOOKING_URL:replacement}).widget.url,replacement);
 for(const value of ['https://example.test/calendar/appointments/schedules/a?gv=true','https://calendar.google.com/other?gv=true','https://calendar.google.com/calendar/appointments/schedules/a','http://calendar.google.com/calendar/appointments/schedules/a?gv=true','https://calendar.google.com@evil.test/calendar/appointments/schedules/a?gv=true'])assert.throws(()=>googleBookingUrl({GOOGLE_BOOKING_URL:value}),/GOOGLE_BOOKING_URL/);
 assert.throws(()=>bookingPreviewMode({BOOKING_PROVIDER:'highlevel'}),/Invalid/);
});
test('Default and Krown routes render one inline Google iframe without popup, script, redirect, or simulated success',async()=>{
 for(const route of ['/booking','/booking?service=krown&vehicle=Pickup&year=2019']){
 const res=await get(route);assert.equal(res.status,200);assert.equal(res.headers.get('location'),null);const html=await res.text();
 assert.equal((html.match(/<iframe /g)||[]).length,1);assert.ok(html.includes(`src="${URL}"`));assert.match(html,/<iframe[^>]*style="border: 0; width: 100%;"[^>]*height="850"[^>]*frameborder="0"[^>]*title="Book your vehicle service"/);
 for(const absent of ['form_embed.js','highlevel-booking.js','links.smarthub247.com','calendar.google.com/calendar/scheduling-button-script.js','id="booking-form"','Demo appointment completed.','href="'+URL+'"','scrolling="no"'])assert.ok(!html.includes(absent),absent);
 for(const required of ['Book your next visit.','Your vehicle. Your time.','Private calendar preview.','do not enter customer information or submit an appointment','assistant-dock','booking-footer','Main navigation'])assert.ok(html.includes(required),required);
 if(route.includes('Pickup'))assert.ok(html.includes('2019 Pickup truck'));
 const csp=res.headers.get('content-security-policy');assert.ok(csp.includes('frame-src https://calendar.google.com'));assert.ok(csp.includes("script-src 'self'"));assert.ok(csp.includes("form-action 'self'"));assert.ok(csp.includes("frame-ancestors 'none'"));assert.ok(!csp.includes('smarthub247'));
 assert.match(res.headers.get('x-robots-tag'),/noindex/);
 }
});
test('Existing quote-only routing and unsupported vehicle/extra safeguards remain intact',async()=>{
 for(const service of catalogue.filter(s=>s.id!=='krown')){const res=await get('/booking?'+new URLSearchParams({service:service.id,vehicle:'Car'}));assert.equal(res.status,303,service.id);assert.ok(res.headers.get('location').startsWith('/contact?'));}
 for(const query of ['service=unknown','service=__proto__','service=','service=krown&service=tires','vehicle=Tractor','vehicle=Car&vehicle=Pickup','addon=1']){const res=await get('/booking?'+query);assert.equal(res.status,303,query);assert.ok(res.headers.get('location').startsWith('/contact'));}
 for(const service of catalogue.filter(s=>s.price))for(const vehicle of types)assert.ok(bookingLink(service.id,vehicle).startsWith(service.id==='krown'?'/booking?':'/contact?'));
});
test('All 23 routes respond, iframe permission scoped to booking, former provider booking assets removed',async()=>{
 for(const route of routes){const res=await get(route);assert.equal(res.status,200,route);const html=await res.text();assert.equal((html.match(/<h1>/g)||[]).length,1,route);assert.equal(html.includes(URL),route==='/booking',route);assert.equal(res.headers.get('content-security-policy').includes('frame-src https://calendar.google.com'),route==='/booking',route);}
 for(const asset of ['/highlevel-booking.js','/highlevel-booking.css'])assert.equal((await get(asset)).status,404);
 const res=await get('/booking?manage=1');assert.equal(res.status,200);assert.ok(!(await res.text()).includes(URL));assert.ok(!res.headers.get('content-security-policy').includes('calendar.google.com'));
});
test('No local appointment creation, simulated confirmation or live integration writes in Google mode; simulated text API retired',async()=>{
 assert.equal((await get('/api/availability?service=krown&vehicle=Pickup')).status,409);
 for(const route of ['/api/bookings','/api/chat-booking','/api/manage-booking']){const res=await post(route,{});assert.equal(res.status,409);assert.match((await res.json()).error,/Local booking is disabled/);}
 assert.equal((await post('/api/webhooks/highlevel',{})).status,503);assert.ok(!fs.existsSync(path.join(store,'enquiries.json')));
 const ai=await post('/api/answer',{question:'How much is Krown for my pickup?'});assert.equal(ai.status,410);assert.match((await ai.json()).error,/retired/);assert.ok(!fs.existsSync(path.join(store,'enquiries.json')));
});
test('Existing local synthetic quotation storage stays separate from Google appointments',async()=>{
 const res=await post('/api/enquiries',{name:'Demo Quote',email:'quote@example.test',phone:'+15065550123',service:'detailing/full',vehicle:'Car',date:'2027-01-04',time:'09:30',source:'Contact form',consent:true});assert.equal(res.status,201);const r=await res.json();assert.equal(r.status,'local request saved');const data=JSON.parse(fs.readFileSync(path.join(store,'enquiries.json'),'utf8'));assert.equal(data.length,1);assert.equal(data[0].appointmentStatus,null);assert.equal(data[0].date,'');
});
