"""Offline browser enforcement fixture using the actual HTTP CSP.
No provider requests complete. Meta-CSP cannot enforce frame-ancestors;
response header checks for that directive are covered by node tests.
"""
from pathlib import Path
import html, os, subprocess, tempfile, urllib.request
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:3099'
with tempfile.TemporaryDirectory() as store:
    server = subprocess.Popen(['node','server.mjs'], cwd=ROOT, env={**os.environ,'MODE':'demo','BOOKING_PROVIDER':'google','HOST':'127.0.0.1','PORT':'3099','DEMO_STORE_DIR':store,'GHL_VOICE_PREVIEW_ENABLED':'true','PREVIEW_USER':'','PREVIEW_PASSWORD':''}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    try:
        assert b'review running' in server.stdout.readline()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
            for path, voice in [('/sam-ai?mode=voice',True),('/',False)]:
                with urllib.request.urlopen(BASE+path,timeout=5) as response:
                    policy = response.headers['Content-Security-Policy']
                page = browser.new_page()
                attempted = []
                def block(route):
                    attempted.append(route.request.url)
                    route.abort()
                page.route('**/*', block)
                page.set_content('<meta http-equiv="Content-Security-Policy" content="'+html.escape(policy,quote=True)+'"><p>Offline CSP fixture</p>')
                page.evaluate('''() => {
                  window.violations=[];
                  document.addEventListener('securitypolicyviolation',e=>window.violations.push({directive:e.effectiveDirective,uri:e.blockedURI}));
                  for (const url of ['https://fonts.bunny.net/css?family=inter:400','https://unapproved.example/font.css']) {
                    const link=document.createElement('link');link.rel='stylesheet';link.href=url;document.head.append(link);
                  }
                  const style=document.createElement('style');
                  style.textContent='@font-face{font-family:BunnyFixture;src:url(https://fonts.bunny.net/test-fixture.woff2)} @font-face{font-family:GoogleFixture;src:url(https://fonts.gstatic.com/test-fixture.woff2)} @font-face{font-family:BlockedFixture;src:url(https://unapproved.example/test-fixture.woff2)}';
                  document.head.append(style);
                  for(const family of ['BunnyFixture','GoogleFixture','BlockedFixture']) document.fonts.load('16px '+family).catch(()=>{});
                }''')
                page.wait_for_timeout(600)
                violations=page.evaluate('window.violations')
                def denied(host, directive):
                    return any(v['uri'].startswith('https://'+host+'/') and v['directive'].startswith(directive) for v in violations)
                assert denied('unapproved.example','style-src') and denied('unapproved.example','font-src'),violations
                for host,directive in [('fonts.bunny.net','style-src'),('fonts.bunny.net','font-src'),('fonts.gstatic.com','font-src')]:
                    assert denied(host,directive) == (not voice), (path,host,directive,violations)
                if voice:
                    assert any(x.startswith('https://fonts.bunny.net/css') for x in attempted),attempted
                    assert any(x.startswith('https://fonts.bunny.net/test-fixture.woff2') for x in attempted),attempted
                    assert any(x.startswith('https://fonts.gstatic.com/test-fixture.woff2') for x in attempted),attempted
                print('PASS',path,': approved stylesheet/font origins', 'permitted' if voice else 'blocked', '; unapproved origin blocked; external fetches aborted',flush=True)
                page.close()
            browser.close()
        print('CSP fixture tests only policy enforcement, not live font download, provider stylesheet implementation or call connectivity.')
    finally:
        server.terminate();server.wait(timeout=5)
