"""Offline browser CSP enforcement using the actual response policy, without provider access."""
from pathlib import Path
import html,os,subprocess,tempfile,urllib.request
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];BASE='http://127.0.0.1:3094'
with tempfile.TemporaryDirectory() as store:
 s=subprocess.Popen(['node','server.mjs'],cwd=ROOT,env={**os.environ,'MODE':'demo','BOOKING_PROVIDER':'google','HOST':'127.0.0.1','PORT':'3094','DEMO_STORE_DIR':store,'GHL_TEXT_PREVIEW_ENABLED':'true','PREVIEW_USER':'','PREVIEW_PASSWORD':''},stdout=subprocess.PIPE)
 try:
  assert b'review running' in s.stdout.readline()
  with sync_playwright() as p:
   b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
   for path,allowed in [('/',True),('/demo/owner',False)]:
    with urllib.request.urlopen(BASE+path) as response: policy=response.headers['Content-Security-Policy']
    page=b.new_page();attempted=[]
    def block(r):attempted.append(r.request.url);r.abort()
    page.route('**/*',block)
    page.set_content('<meta http-equiv="Content-Security-Policy" content="'+html.escape(policy,quote=True)+'"><p>Offline CSP fixture</p>')
    page.evaluate('''() => {window.violations=[];document.addEventListener('securitypolicyviolation',e=>violations.push(e.blockedURI));for(const u of ['https://widgets.leadconnectorhq.com/loader.js','https://unapproved.example/loader.js']){const s=document.createElement('script');s.src=u;document.body.append(s)}for(const u of ['https://fonts.bunny.net/css?family=inter:400','https://unapproved.example/style.css']){const s=document.createElement('link');s.rel='stylesheet';s.href=u;document.head.append(s)}}''')
    page.wait_for_timeout(500)
    assert ('https://widgets.leadconnectorhq.com/loader.js' in attempted)==allowed,(path,attempted)
    assert ('https://fonts.bunny.net/css?family=inter:400' in attempted)==allowed,(path,attempted)
    assert not any('unapproved.example' in u for u in attempted),(path,attempted)
    assert any('unapproved.example' in u for u in page.evaluate('violations'))
    print('PASS',path,': official loader and Bunny stylesheet '+('allowed' if allowed else 'blocked')+'; unapproved origins blocked. External requests intercepted, not completed.')
    page.close()
   b.close()
 finally:s.terminate();s.wait(timeout=5)
