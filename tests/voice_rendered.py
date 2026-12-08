"""Render actual local responses with external provider requests blocked.
No provider UI, connection, audio or availability is mocked. This harness
works around direct Chromium localhost navigation being blocked in review.
"""
from pathlib import Path
import os, subprocess, tempfile, urllib.request, json, re, base64
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE='http://127.0.0.1:3098'
LOADER='https://widgets.leadconnectorhq.com/loader.js'
OUT=ROOT/'previews';OUT.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as store:
 server=subprocess.Popen(['node','server.mjs'],cwd=ROOT,env={**os.environ,'MODE':'demo','BOOKING_PROVIDER':'google','GOOGLE_BOOKING_URL':'','HOST':'127.0.0.1','PORT':'3098','DEMO_STORE_DIR':store,'GHL_VOICE_PREVIEW_ENABLED':'true','PREVIEW_USER':'','PREVIEW_PASSWORD':''},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b'review running' in server.stdout.readline()
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':1440,'height':960},device_scale_factor=1)
   errors=[];external=[];page.on('pageerror',lambda e:errors.append(str(e)))
   def blocked(route):
    if route.request.url.startswith('https://'):external.append(route.request.url)
    route.abort()
   page.route('**/*',blocked)
   styles=['style.css','redesign.css','studio.css','signature.css','booking.css','google-booking.css','voice-preview.css']
   css='\n'.join((ROOT/'public'/x).read_text() for x in styles)
   catalog=(ROOT/'public/catalog.mjs').read_text().replace('export ','')
   client=re.sub(r'^import .*?;\n','',(ROOT/'public/app.js').read_text(),count=1).replace('location.search','window.__testQuery').replace('location.hash','window.__testHash').replace('sessionStorage','window.__reviewStorage')
   assets={'/photos/'+p.name:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (ROOT/'public/photos').glob('*.webp')}
   js='const __vehicleAssets='+json.dumps({k:assets['/photos/vehicle-'+k+'.webp'] for k in ['car','suv','pickup']})+';\n'+catalog+'\n'+client
   voice=(ROOT/'public/voice-preview.js').read_text()
   def load(path):
    # Replace only local CSS/JS delivery, and the external Google iframe in
    # the offline harness. Retain the real provider script to test failure.
    html=urllib.request.urlopen(BASE+path,timeout=5).read().decode()
    html=re.sub(r'<link[^>]+(?:stylesheet|icon)[^>]*>','',html)
    html=html.replace('<script type="module" src="/app.js"></script>','')
    html=html.replace('</head>','<style>'+css+'</style></head>')
    html=re.sub(r'src="(/photos/[a-z0-9-]+\.webp)"',lambda m:'src="'+assets[m.group(1)]+'"',html)
    html=html.replace('<script src="/voice-preview.js"></script>','<script>'+voice+'</script>')
    html=re.sub(r'src="(https://calendar\.google\.com/[^\"]+)"',r'src="about:blank" data-test-original-src="\1"',html)
    page.set_content(html,wait_until='load')
    page.evaluate('''q=>{window.__testQuery=q;window.__testHash='';if(!window.__reviewStorage){const m=new Map();window.__reviewStorage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};window.fetch=async()=>{throw Error('Network disabled in layout harness')};window.scrollTo(0,0)}''',('?'+path.split('?',1)[1]) if '?' in path else '')
    page.evaluate('''code=>{const s=document.createElement('script');s.type='module';s.textContent=code;document.body.append(s)}''',js)
    page.wait_for_timeout(150)
   results=[]
   for width in [320,375,390,430,768,1024,1280,1440,1920]:
    page.set_viewport_size({'width':width,'height':900 if width>600 else 844})
    # New document per view avoids stale provider event handlers in harness.
    old=page;page=browser.new_page(viewport={'width':width,'height':900 if width>600 else 844});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',blocked);old.close()
    before=len(external)
    load('/sam-ai?mode=voice')
    assert page.locator('#voice').is_visible()
    assert page.locator('#sam-voice-provider').count()==1
    assert page.locator('#voice-widget-status').get_attribute('data-state')=='error', page.locator('#voice-widget-status').inner_text()
    assert 'Unable to load' in page.locator('#voice-widget-status').inner_text()
    assert 'No call has started' in page.locator('#voice-widget-status').inner_text()
    assert external[before:].count(LOADER)==1
    assert page.locator('.voice-known-issue').is_visible()
    assert not page.locator('#chat-mode').is_visible()
    assert page.locator('#voice-demo').count()==0
    assert page.evaluate('document.documentElement.scrollWidth')<=width+1,(width,page.evaluate('document.documentElement.scrollWidth'))
    box=page.locator('#voice').bounding_box();assert box['x']>=0 and box['x']+box['width']<=width+1,(width,box)
    book=page.locator('.voice-booking a');assert book.get_attribute('href')=='/booking';assert book.is_visible()
    page.locator('.voice-troubleshooting summary').click();assert page.locator('.voice-troubleshooting').get_attribute('open') is not None
    assert page.locator('#voice-check-mic').is_visible()
    assert page.locator('#voice-mic-test').is_visible()
    assert 'Checking browser voice support' not in page.locator('#voice-rtc-status').inner_text()
    if not page.evaluate('window.isSecureContext'): assert page.locator('#voice-check-mic').is_disabled()
    assert page.evaluate('document.documentElement.scrollWidth')<=width+1
    if width in [390,1440]:
     page.locator('.voice-troubleshooting').screenshot(path=str(OUT/f'voice-diagnostics-{width}.png'),animations='disabled')
    page.locator('.voice-troubleshooting summary').click()
    page.locator('#voice-tab').focus();page.keyboard.press('ArrowLeft');assert page.locator('#chat-tab').evaluate('(el)=>el===document.activeElement')
    page.evaluate('document.activeElement?.blur();window.scrollTo(0,0)')
    if width in [390,768,1440]:page.screenshot(path=str(OUT/f'voice-host-{width}.png'),animations='disabled')
    results.append({'width':width,'host_layout':'pass','external_loader_attempts':1,'provider_failure_visible':True,'diagnostics_panel_visible':True})
    print('PASS',width,'px: provider script failure visible, no horizontal overflow (including open diagnostics), internal booking and keyboard tab access',flush=True)
   # Check actual route targets and their rendered contents, not cross-origin calls.
   old=page;page=browser.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',blocked);old.close()
   load('/sam-ai');assert page.locator('#sam-text-panel').is_visible();assert page.locator('#sam-voice-provider').count()==0
   href=page.locator('#voice-tab').get_attribute('href');assert href=='/sam-ai?mode=voice';print('PASS Text tab retains native assistant entry and links to voice-only view',flush=True)
   old=page;page=browser.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',blocked);old.close()
   load(href);href=page.locator('.voice-booking a').get_attribute('href');assert href=='/booking'
   old=page;page=browser.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',blocked);old.close()
   load(href);assert page.locator('.google-booking-frame').is_visible();assert page.locator('iframe').get_attribute('data-test-original-src').startswith('https://calendar.google.com/');assert page.locator('#sam-voice-provider').count()==0;assert page.locator('.assistant-dock').count()==1;print('PASS voice booking link returns existing Google booking and text launcher',flush=True)
   assert not errors,errors
   assert not (Path(store)/'enquiries.json').exists()
   browser.close()
   (ROOT/'docs/voice-rendered-results.json').write_text(json.dumps({'checks':results,'route_checks':['chat-to-voice','voice-to-google-booking'],'errors':errors,'scope':'offline host layout including microphone diagnostics; all external requests intentionally blocked; no provider interface, live audio or booking tested','voice_calls_started':0,'external_appointments_submitted':0},indent=2)+'\n')
 finally:
  server.terminate();server.wait(timeout=5)
