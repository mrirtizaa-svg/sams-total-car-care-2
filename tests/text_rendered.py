"""Offline Chromium host layout & public-API contract fixture, never a provider chat.
Actual local HTTP page markup is rendered; all external requests are intercepted.
The public API fixture only counts method calls and emits the documented ready event.
No native provider UI or AI message is fabricated, sent or tested.
"""
from pathlib import Path
import os, subprocess, tempfile, urllib.request, re, base64, json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; BASE='http://127.0.0.1:3098'
LOADER='https://widgets.leadconnectorhq.com/loader.js'; TEXT='6b13108cdf6f590bd0c9ddab'; VOICE='6b12fd4845b782e2193241d9'
OUT=ROOT/'previews'; OUT.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as store:
 server=subprocess.Popen(['node','server.mjs'],cwd=ROOT,env={**os.environ,'MODE':'demo','BOOKING_PROVIDER':'google','HOST':'127.0.0.1','PORT':'3098','DEMO_STORE_DIR':store,'GHL_VOICE_PREVIEW_ENABLED':'true','GHL_TEXT_PREVIEW_ENABLED':'true','PREVIEW_USER':'','PREVIEW_PASSWORD':''},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b'review running' in server.stdout.readline()
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
   css='\n'.join((ROOT/'public'/x).read_text() for x in ['style.css','redesign.css','studio.css','signature.css','booking.css','google-booking.css','voice-preview.css','text-preview.css'])
   catalog=(ROOT/'public/catalog.mjs').read_text().replace('export ','')
   client=re.sub(r'^import .*?;\n','',(ROOT/'public/app.js').read_text(),count=1).replace('location.search','window.__testQuery').replace('location.hash','window.__testHash')
   assets={'/photos/'+p.name:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (ROOT/'public/photos').glob('*.webp')}
   # Dynamic local vehicle selector images are fulfilled through the offline harness.
   js=catalog+'\n'+client
   text=(ROOT/'public/text-preview.js').read_text().replace('location.search','window.__testQuery').replace('location.href','window.__testHref').replace('location.origin','window.__testOrigin')
   voice=(ROOT/'public/voice-preview.js').read_text()
   errors=[];results=[]
   def load(path,width,fixture=False):
    page=browser.new_page(viewport={'width':width,'height':900 if width>600 else 844},device_scale_factor=1)
    page.on('pageerror',lambda e:errors.append(str(e)))
    attempted=[]
    def block(route):
     url=route.request.url
     if url==LOADER:
      attempted.append(url)
      if fixture: route.fulfill(status=200,content_type='application/javascript',body='/* Offline public API contract fixture only. No UI or replies. */')
      else: route.abort()
     else: route.abort()
    page.route('**/*',block)
    html=urllib.request.urlopen(BASE+path,timeout=5).read().decode()
    html=re.sub(r'<link[^>]+(?:stylesheet|icon)[^>]*>','',html)
    html=html.replace('<script type="module" src="/app.js"></script>','')
    html=html.replace('<script src="/text-preview.js" defer></script>','')
    html=html.replace('</head>','<style>'+css+'</style></head>')
    html=re.sub(r'src="(/photos/[a-z0-9-]+\.webp)"',lambda m:'src="'+assets[m.group(1)]+'"',html)
    html=html.replace('<script src="/voice-preview.js"></script>','<script>'+voice+'</script>')
    html=re.sub(r'src="(https://calendar\.google\.com/[^\"]+)"',r'src="about:blank" data-test-original-src="\1"',html)
    page.set_content(html,wait_until='load')
    page.evaluate('''([q,href])=>{window.__testQuery=q;window.__testHash='';window.__testHref=href;window.__testOrigin='http://127.0.0.1:3098';document.querySelectorAll('a[href^="/"]').forEach(a=>a.href=new URL(a.getAttribute('href'),href).href);window.fetch=async()=>{throw Error('Network disabled in layout harness')}}''',[('?'+path.split('?',1)[1]) if '?' in path else '',BASE+path])
    page.evaluate('''code=>{const s=document.createElement('script');s.type='module';s.textContent=code;document.body.append(s)}''',js)
    if page.locator('#sam-text-runtime').count():page.evaluate(text)
    page.wait_for_timeout(120)
    return page,attempted
   def fits(page,width):
    assert page.evaluate('document.documentElement.scrollWidth')<=width+1,(width,page.evaluate('document.documentElement.scrollWidth'))
   for width in [320,375,390,430,768,1024,1280,1440,1920]:
    page,attempted=load('/',width)
    fits(page,width);assert page.locator('#sam-text-provider').count()==0 and attempted==[]
    assert page.locator('#sam-voice-provider').count()==0
    buttons=page.locator('[data-sam-text-open]:visible');assert buttons.count()==1,(width,buttons.count())
    if width in [390,1440]:page.screenshot(path=str(OUT/f'text-launcher-{width}.png'),animations='disabled')
    buttons.first.click();page.wait_for_function("document.body.dataset.samTextState==='error'")
    assert page.locator('#sam-text-provider').count()==1 and attempted==[LOADER]
    assert page.locator('#sam-text-provider').get_attribute('data-widget-id')==TEXT
    assert page.locator('[data-sam-text-open]:visible').count()==0
    assert 'No message was sent' in page.locator('#sam-text-feedback').inner_text()
    assert page.locator('#sam-text-feedback').is_visible();fits(page,width)
    page.locator('[data-sam-text-dismiss]').click();assert not page.locator('#sam-text-feedback').is_visible()
    page.close()
    page,attempted=load('/sam-ai',width)
    fits(page,width);assert page.locator('#sam-text-panel').is_visible();assert page.locator('#sam-voice-provider').count()==0
    assert page.locator('[data-sam-text-open]:visible').count()==1;assert page.locator('.chat-form').count()==0
    if width in [390,768,1440]:page.screenshot(path=str(OUT/f'text-host-{width}.png'),animations='disabled')
    page.locator('#sam-text-panel [data-sam-text-open]').click();page.wait_for_function("document.body.dataset.samTextState==='error'")
    assert page.locator('#sam-text-provider').count()==1 and attempted==[LOADER]
    assert page.locator('#sam-text-panel [data-sam-text-open]').is_disabled();fits(page,width)
    if width in [390,1440]:page.screenshot(path=str(OUT/f'text-error-{width}.png'),animations='disabled')
    page.close();results.append({'width':width,'home':'pass','chat':'pass','external_request_blocked':True});print('PASS',width,'px: one visible entry, no automatic initialization, exact single loader, honest failure, no overflow',flush=True)
   # Public API contract fixture: it is not HighLevel, does not display a chat or produce messages.
   for width in [390,1440]:
    page,attempted=load('/sam-ai?vehicle=Pickup&year=2019&service=krown',width,True)
    page.evaluate('''() => {window.fixtureCalls={opens:0,closes:0,active:false,checks:0};window.leadConnector={chatWidget:{openWidget(){fixtureCalls.opens++;fixtureCalls.active=true},closeWidget(){fixtureCalls.closes++;fixtureCalls.active=false},isActive(){fixtureCalls.checks++;return fixtureCalls.active}}}}''')
    assert not page.locator('#text-context').get_attribute('hidden');page.locator('#text-context summary').click();assert '2019' in page.locator('#text-context-content').inner_text()
    button=page.locator('#sam-text-panel [data-sam-text-open]');button.click();page.wait_for_function("document.querySelector('#sam-text-provider')!==null")
    assert page.evaluate('fixtureCalls.opens')==0
    page.evaluate("window.dispatchEvent(new Event('LC_chatWidgetLoaded'))")
    assert page.evaluate('fixtureCalls.opens')==1
    page.evaluate("window.dispatchEvent(new Event('LC_chatWidgetLoaded'))")
    button.click();assert page.evaluate('fixtureCalls.opens')==1
    page.locator('[data-sam-text-close]').click();assert page.evaluate('fixtureCalls.closes')==1
    button.click();assert page.evaluate('fixtureCalls.opens')==2
    assert page.locator('#sam-text-provider').count()==1 and attempted==[LOADER]
    assert page.locator('.chat-log').count()==0;fits(page,width);page.close();print('PASS',width,'px: public API fixture waits for ready, checks isActive, opens/closes, no duplicate loader, context visible',flush=True)
   # Check native Voice/Google booking route layout without starting a call or booking.
   for width in [390,768,1440]:
    page,attempted=load('/sam-ai?mode=voice',width);fits(page,width);assert page.locator('#sam-voice-provider').count()==1;assert page.locator('#sam-voice-provider').get_attribute('data-widget-id')==VOICE;assert not page.locator('#sam-text-runtime').count();assert page.locator('#voice-check-mic').count()==1;assert page.locator('.voice-booking a').get_attribute('href').endswith('/booking');page.close()
    page,attempted=load('/booking',width);fits(page,width);assert page.locator('iframe').get_attribute('data-test-original-src').startswith('https://calendar.google.com/calendar/appointments/schedules/');assert page.locator('#sam-text-runtime').count()==1;assert not page.locator('#sam-voice-provider').count();page.close();print('PASS',width,'px: Voice and Google booking host layout, isolated widgets, no real transactions',flush=True)
   assert not errors,errors;assert not (Path(store)/'enquiries.json').exists();browser.close()
   (ROOT/'docs/v11-rendered-results.json').write_text(json.dumps({'host_checks':results,'public_api_fixture_widths':[390,1440],'voice_booking_widths':[390,768,1440],'page_errors':errors,'real_provider_messages':0,'real_calls':0,'real_bookings':0,'scope':'offline host layout and public method contract only; actual native widget, chat and provider routing unverified'},indent=2)+'\n')
 finally:
  server.terminate();server.wait(timeout=5)
