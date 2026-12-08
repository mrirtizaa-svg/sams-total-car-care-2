/* Native SAM text widget bridge. Only documented public HighLevel APIs are used.
   This does not send messages, inspect provider DOM, or modify provider storage. */
(() => {
  const mount = document.getElementById('sam-text-runtime');
  if (!mount || mount.dataset.initialized === 'true') return;
  // A voice document must never initialize text, even if markup changes later.
  if (document.getElementById('sam-voice-provider')) return;
  mount.dataset.initialized = 'true';
  const {widgetId,loader,resources} = mount.dataset;
  if (!/^[a-f0-9]{24}$/.test(widgetId) || loader !== 'https://widgets.leadconnectorhq.com/loader.js' || resources !== 'https://widgets.leadconnectorhq.com/chat-widget/loader.js') return;
  const feedback = document.getElementById('sam-text-feedback');
  const message = feedback?.querySelector('[data-sam-text-feedback]');
  const statuses = [...document.querySelectorAll('[data-sam-text-status]')];
  const openButtons = [...document.querySelectorAll('[data-sam-text-open]')];
  const closeButtons = [...document.querySelectorAll('[data-sam-text-close]')];
  const dock = document.querySelector('[data-sam-text-dock]');
  const api = () => window.leadConnector?.chatWidget;
  let phase = 'idle', requested = false, loaded = false, timeout = null;
  const status = (next, text, banner = false) => {
    phase = next;
    document.body.dataset.samTextState = next;
    for (const el of statuses) { el.textContent = text; el.dataset.state = next; }
    if (message) message.textContent = text;
    if (feedback) feedback.hidden = !banner;
    for (const button of openButtons) button.disabled = next === 'loading' || next === 'error' || next === 'timeout';
    // No custom launcher once initialization has started, including partial failure.
    // The native widget owns its launcher and its mobile/keyboard behavior.
    if (dock) dock.hidden = next !== 'idle';
    for (const button of closeButtons) button.hidden = !(loaded && typeof api()?.closeWidget === 'function');
  };
  function openNative() {
    if (!loaded) return;
    const widget = api();
    if (typeof widget?.openWidget !== 'function') {
      status('native', 'The widget loaded. Open the official chat using its own control. No conversation has been verified.', true);
      return;
    }
    try {
      if (typeof widget.isActive !== 'function' || !widget.isActive()) widget.openWidget();
      status('ready', 'Official chat interface loaded. Responses and connection are managed by HighLevel.', false);
    } catch {
      status('native', 'The widget loaded, but the public open control is unavailable. Use its native launcher or reload the page.', true);
    }
  }
  // Register before insertion. A loader script load event is not widget readiness.
  window.addEventListener('LC_chatWidgetLoaded', () => {
    if (!requested || loaded) return;
    loaded = true;
    clearTimeout(timeout);
    openNative();
  });
  function start() {
    if (loaded) { openNative(); return; }
    if (requested || document.querySelector('script[data-widget-id]')) return;
    requested = true;
    status('loading', 'Opening official SAM chat…', true);
    const script = document.createElement('script');
    script.id = 'sam-text-provider';
    script.src = loader;
    script.setAttribute('data-resources-url',resources);
    script.setAttribute('data-widget-id',widgetId);
    script.async = true;
    script.addEventListener('error', () => {
      if (loaded) return;
      clearTimeout(timeout);
      status('error', 'Unable to load SAM chat. Check your internet connection and reload the page to retry. No message was sent.', true);
    }, {once:true});
    script.addEventListener('load', () => {
      if (!loaded && phase === 'loading') status('loading','Waiting for the official chat interface…',true);
    }, {once:true});
    timeout = setTimeout(() => {
      if (!loaded) status('timeout','SAM chat has not finished loading. Use the native launcher if it appears, or reload this page. No conversation has been verified.',true);
    }, 20000);
    document.body.append(script);
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-sam-text-open]')) { event.preventDefault(); start(); return; }
    if (target.closest('[data-sam-text-close]')) {
      if (!loaded) return;
      try {
        const widget = api();
        if (typeof widget?.closeWidget === 'function' && (typeof widget.isActive !== 'function' || widget.isActive())) widget.closeWidget();
        status('ready','Use the official launcher or Open SAM chat to continue.',false);
      } catch { status('native','Use the native close control.',true); }
      return;
    }
    if (target.closest('[data-sam-text-dismiss]')) { if(feedback)feedback.hidden=true; return; }
    const link = target.closest('a[href]');
    if (!link || link.closest('.nav-shell, #sam-text-feedback') || link.hasAttribute('target') || link.hasAttribute('download')) return;
    // Contextual links keep their /sam-ai query and display a local copyable summary.
    // Nav remains an explicit route to the dedicated Text/Voice page.
    const url = new URL(link.href,location.href);
    if (url.origin === location.origin && url.pathname === '/sam-ai' && !url.search && !url.hash) {
      if (phase === 'error' || phase === 'timeout') return; // allow navigation to reload a fresh document
      event.preventDefault(); start();
    }
  });
  // Never carry the legacy rule-based transcript into the native chat.
  try { sessionStorage.removeItem('sam-review-chat-v4'); } catch {}
  // Present only nonpersonal, validated estimate context; nothing is automatically transmitted.
  const context = document.getElementById('text-context');
  if (context) {
    const q = new URLSearchParams(location.search), parts=[];
    const v = {Car:'Car / Sedan',SUV:'SUV / Van',Pickup:'Pickup truck'}[q.get('vehicle')];
    if (v) parts.push('Vehicle: '+v);
    const year = q.get('year');
    if (/^\d{4}$/.test(year||'') && +year>=1900 && +year<=new Date().getFullYear()+1) parts.push('Model year: '+year);
    const parking = {heated:'Heated garage',garage:'Unheated garage',outside:'Outside'}[q.get('parking')];
    const driving = {rarely:'Rarely',weekly:'Weekly',daily:'Daily'}[q.get('driving')];
    if (q.get('service')==='krown') parts.push('Service: Krown rust protection');
    if (q.get('topic')==='pricing') parts.push('Topic: Reference pricing');
    if (parking) parts.push('Parking: '+parking);
    if (driving) parts.push('Winter driving: '+driving);
    if (q.get('addon')==='1') parts.push('Unconfirmed sample Salt Eliminator add-on');
    if (parts.length) {
      const summary=parts.join(' · ');
      context.hidden=false;
      document.getElementById('text-context-content').textContent=summary;
      document.getElementById('text-context-copy').addEventListener('click',async()=>{
        const out=document.getElementById('text-context-status');
        try { await navigator.clipboard.writeText(summary); out.textContent='Copied. Paste it into the official chat if you wish.'; }
        catch { out.textContent='Copy the displayed text manually, then paste into chat.'; }
      });
    }
  }
})();
