"""Offline Chromium harness for actual locally served pages.
The external frame is replaced with about:blank for host layout inspection only.
No Google content, availability or success result is mocked. No external POSTs.
"""
from pathlib import Path
import os, subprocess, tempfile, urllib.request, json, re, base64
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE='http://127.0.0.1:3095'
URL='https://calendar.google.com/calendar/appointments/schedules/AcZssZ26t2HxeMSsCR0612f0_kYIg8ZSkXMGFyLMxJwANxYQirKp4rXOO6w4RQBjWkkHGwwh2TgnkR7O?gv=true'
OUT=ROOT/'previews';OUT.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as store:
 server=subprocess.Popen(['node','server.mjs'],cwd=ROOT,env={**os.environ,'MODE':'demo','BOOKING_PROVIDER':'google','GOOGLE_BOOKING_URL':'','HOST':'127.0.0.1','PORT':'3095','DEMO_STORE_DIR':store,'PREVIEW_USER':'','PREVIEW_PASSWORD':''},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b'review running' in server.stdout.readline()
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':1440,'height':960},device_scale_factor=1)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/*',lambda r:r.abort())
   css='\n'.join((ROOT/'public'/x).read_text() for x in ['style.css','redesign.css','studio.css','signature.css','booking.css','google-booking.css'])
   catalog=(ROOT/'public/catalog.mjs').read_text().replace('export ','')
   client=re.sub(r'^import .*?;\n','',(ROOT/'public/app.js').read_text(),count=1).replace('location.search','window.__testQuery').replace('location.hash','window.__testHash').replace('sessionStorage','window.__reviewStorage')
   assets={'/photos/'+p.name:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (ROOT/'public/photos').glob('*.webp')}
   client=client.replace('/photos/vehicle-${({Car:\'car\',SUV:\'suv\',Pickup:\'pickup\'})[value]}.webp','${__vehicleAssets[({Car:\'car\',SUV:\'suv\',Pickup:\'pickup\'})[value]]}')
   js='const __vehicleAssets='+json.dumps({k:assets['/photos/vehicle-'+k+'.webp'] for k in ['car','suv','pickup']})+';\n'+catalog+'\n'+client
   def load(path):
    html=urllib.request.urlopen(BASE+path,timeout=5).read().decode()
    html=re.sub(r'<link[^>]+(?:stylesheet|icon)[^>]*>','',html)
    html=html.replace('<script type="module" src="/app.js"></script>','')
    html=html.replace('</head>','<style>'+css+'</style></head>')
    html=re.sub(r'src="(/photos/[a-z0-9-]+\.webp)"',lambda m:'src="'+assets[m.group(1)]+'"',html)
    html=html.replace('src="'+URL+'"','src="about:blank" data-test-original-src="'+URL+'"')
    page.set_content(html,wait_until='load')
    page.evaluate('''q=>{window.__testQuery=q;window.__testHash='';if(!window.__reviewStorage){const m=new Map();window.__reviewStorage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};window.fetch=async()=>{throw Error('Network disabled in layout harness')};window.scrollTo(0,0)}''',('?'+path.split('?',1)[1]) if '?' in path else '')
    page.evaluate('''assets=>{const fix=()=>{for(const i of document.images){const src=i.getAttribute('src');if(assets[src])i.src=assets[src]}};new MutationObserver(fix).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});fix()}''',assets)
    page.evaluate('''code=>{const s=document.createElement('script');s.type='module';s.textContent=code;document.body.append(s)}''',js)
    page.wait_for_timeout(150)
   results=[]
   for width in [320,375,390,430,768,1024,1280,1440,1920]:
    page.set_viewport_size({'width':width,'height':900 if width>600 else 844})
    load('/booking?service=krown&vehicle=Pickup&year=2019')
    frame=page.locator('iframe');assert frame.is_visible();assert frame.get_attribute('data-test-original-src')==URL
    assert frame.get_attribute('title')=='Book your vehicle service';assert frame.get_attribute('height')=='850'
    box=frame.bounding_box();expected=1200 if width<=600 else 1000 if width<=900 else 850
    assert box['x']>=0 and box['x']+box['width']<=width+1,(width,box)
    assert box['height']==expected,(width,box)
    assert page.locator('.google-booking-layout').bounding_box()['width']<=1200
    assert page.evaluate('document.documentElement.scrollWidth')<=width+1
    assert frame.evaluate('(e)=>{let a=e.parentElement;while(a&&a!==document.body){let s=getComputedStyle(a);if(["hidden","auto","scroll"].includes(s.overflowY)&&a.clientHeight<a.scrollHeight)return false;a=a.parentElement}return true}')
    assert page.locator('#booking-form').count()==0
    assert page.locator('.mobile-bookbar').count()==0
    assert page.locator('.assistant-dock').count()==1
    assert page.locator('.assistant-launcher').is_visible()
    assert page.locator('.nav-book').get_attribute('href')=='/booking'
    assert page.locator('.booking-footer').count()==1
    if width in (390,768,1440):
     # Empty about:blank frame; image shows only host page, not live Google UI.
     page.screenshot(path=str(OUT/f'google-booking-host-{width}.png'),animations='disabled')
    results.append({'width':width,'iframe_height':expected,'host_layout':'pass'})
    print('PASS',width,'px: iframe width/height, no parent overflow, nav/footer/assistant',flush=True)
   page.set_viewport_size({'width':1440,'height':900});load('/pricing');page.locator('input[name=vehicle][value=Pickup]').check();href=page.locator('.price-row').first.locator('.price-actions a').get_attribute('href');assert 'service=krown' in href;load(href);assert 'Pickup truck' in page.locator('.google-booking-context').inner_text();print('PASS pricing to embedded Google calendar',flush=True)
   load('/instant-quote');page.locator('[data-calculator] input[name=vehicle][value=Car]').check();href=page.locator('[data-book]').get_attribute('href');load(href);assert 'Car / Sedan' in page.locator('.google-booking-context').inner_text();print('PASS calculator to embedded Google calendar',flush=True)
   load('/krown');href=page.locator('a[href="/booking?service=krown"]').first.get_attribute('href');load(href);assert page.locator('.google-booking-frame').is_visible();print('PASS Krown service CTA',flush=True)
   load('/');href=page.locator('.nav-book').get_attribute('href');load(href);assert page.locator('.google-booking-frame').is_visible();print('PASS generic Book now stays on internal route',flush=True)
   assert not errors,errors
   assert not (Path(store)/'enquiries.json').exists()
   browser.close()
   (ROOT/'docs/google-rendered-results.json').write_text(json.dumps({'checks':results,'client_handoffs':['pricing','calculator','Krown service CTA','generic Book now'],'errors':errors,'provider_status':'Google public page identified via web lookup; runtime DNS blocked; about:blank iframe for parent layout only','external_appointments_submitted':0},indent=2)+'\n')
 finally:
  server.terminate();server.wait(timeout=5)
