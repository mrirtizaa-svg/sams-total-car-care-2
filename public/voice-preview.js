/* Native widget readiness and opt-in local microphone diagnostics.
 * No provider internals, audio routing, call state or persisted device IDs.
 */
(() => {
  'use strict';
  const status = document.getElementById('voice-widget-status');
  const mic = document.getElementById('voice-mic-status');
  if (!status || !mic || status.dataset.diagnosticsInitialized === 'true') return;
  status.dataset.diagnosticsInitialized = 'true';
  let ready = false;
  let timer;
  function setStatus(message, state) {
    status.textContent = message;
    status.dataset.state = state;
  }
  // Documented HighLevel readiness event, NOT a successful voice session.
  window.addEventListener('LC_chatWidgetLoaded', () => {
    ready = true;
    clearTimeout(timer);
    setStatus('HighLevel widget loaded. Use its native call controls below.', 'loaded');
  }, {once:true});
  document.addEventListener('load', e => {
    if (e.target?.id === 'sam-voice-provider' && !ready) {
      setStatus('Voice loader received. Waiting for the HighLevel interface…', 'loading');
    }
  }, true);
  document.addEventListener('error', e => {
    if (e.target?.id === 'sam-voice-provider' && !ready) {
      clearTimeout(timer);
      setStatus('Unable to load the HighLevel voice widget. Check your network or reload this view. No call has started.', 'error');
    }
  }, true);
  timer = setTimeout(() => {
    if (!ready) setStatus('The voice interface has not reported readiness. If the native controls appear, follow their status; otherwise check Connection help. No connection has been verified.', 'unverified');
  }, 18000);

  // The helper is intentionally parsed before the deferred native loader.
  // The diagnostics markup appears after that loader, so wait for parsing.
  function initDiagnostics() {
    const rtc = document.getElementById('voice-rtc-status');
    const check = document.getElementById('voice-check-mic');
    const result = document.getElementById('voice-mic-test');
    const media = navigator.mediaDevices;
    const webrtc = typeof window.RTCPeerConnection === 'function';
    let permission = 'unknown';
    let busy = false;
    let scanVersion = 0;
    let deviceRevision = 0;
    let checked = false;
    let policyBlocked = false;
    try {
      const policy = document.permissionsPolicy || document.featurePolicy;
      if (typeof policy?.allowsFeature === 'function') policyBlocked = !policy.allowsFeature('microphone');
    } catch { /* Permissions Policy introspection is not available everywhere. */ }
    const secure = window.isSecureContext;
    const supported = !!(secure && typeof media?.getUserMedia === 'function' && !policyBlocked);
    function setMic(message, state) {
      mic.textContent = message;
      mic.dataset.state = state;
    }
    function setResult(message, state) {
      if (!result) return;
      result.textContent = message;
      result.dataset.state = state;
    }
    function updateButton() {
      if (check) check.disabled = !supported || busy || permission === 'denied';
    }
    if (rtc) rtc.textContent = webrtc
      ? 'Browser WebRTC support detected. Provider signaling and call connectivity have not been tested by this check.'
      : 'Browser WebRTC support was not detected. Try a current version of Chrome or Edge on HTTPS or localhost.';
    updateButton();
    if (!secure) {
      setMic('Microphone access needs HTTPS or localhost and a supported browser.', 'unavailable');
      return;
    }
    if (policyBlocked) {
      setMic('This document’s Permissions Policy blocks microphone access. Open the dedicated Voice page directly and check its response headers.', 'blocked');
      return;
    }
    if (!supported) {
      setMic('Microphone capture is not available in this browser. Try a supported browser on HTTPS or localhost.', 'unavailable');
      return;
    }
    function guidance(count) {
      if (permission === 'denied') return ['Microphone permission is blocked. Allow it in your browser site settings before starting a call.', 'blocked'];
      if (count === 0 && permission === 'granted') return ['No microphone is currently available to this page. Connect or enable an input, select it in your system and browser settings, and reload the voice interface if needed.', 'missing'];
      if (count === 0) return ['No microphone is listed yet. Browser permission can hide devices. Connect an input and use Check microphone or the native call controls to grant access.', 'unknown'];
      const available = count === null ? '' : `${count === 1 ? 'An audio input is' : 'Audio inputs are'} listed by the browser. `;
      if (permission === 'granted') return [available + 'Browser microphone permission is allowed. This does not mean a call is active.', 'available'];
      if (permission === 'prompt') return [available + 'Your browser may ask for microphone permission when you start a call or check the input.', 'prompt'];
      return [available + 'Microphone permission has not been determined. Use the native controls or the optional microphone check.', 'unknown'];
    }
    async function refreshDevices() {
      const version = ++scanVersion;
      updateButton();
      if (permission === 'denied') {
        setMic(...guidance(null));
        return;
      }
      let count = null;
      try {
        if (typeof media.enumerateDevices === 'function') {
          const devices = await media.enumerateDevices();
          // Count inputs only. Do not store identifiers, labels or device metadata.
          count = devices.filter(d => d.kind === 'audioinput').length;
        }
      } catch { /* Enumeration can fail or be unavailable before permission. */ }
      if (version === scanVersion) setMic(...guidance(count));
    }
    function deviceChanged() {
      deviceRevision++;
      setResult('Audio devices changed. End any active call, check the current default microphone again, and reload the voice interface if the provider still uses an old device.', 'recheck');
      void refreshDevices();
    }
    media.addEventListener?.('devicechange', deviceChanged);
    window.addEventListener('focus', () => { void refreshDevices(); });
    window.addEventListener('pageshow', () => { void refreshDevices(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void refreshDevices(); });
    if (navigator.permissions?.query) {
      try {
        Promise.resolve(navigator.permissions.query({name:'microphone'})).then(state => {
          const update = () => {
            permission = state.state;
            if (permission === 'denied') {
              deviceRevision++;
              if (checked) setResult('Microphone permission changed. Allow access and check the input again before retrying.', 'recheck');
            }
            void refreshDevices();
          };
          update();
          state.addEventListener?.('change', update);
        }).catch(() => { void refreshDevices(); });
      } catch { void refreshDevices(); }
    }
    void refreshDevices();
    function mediaError(error) {
      switch (error?.name) {
        case 'NotFoundError':
        case 'DevicesNotFoundError': return 'NotFoundError: No matching microphone was found. Reconnect or enable an input, choose a working default microphone in Chrome and your operating system, then reload the voice page.';
        case 'OverconstrainedError':
        case 'ConstraintNotSatisfiedError': return 'The requested audio device or constraints are unavailable. Select a working default input and reload the Voice page to discard the provider’s in-memory selection.';
        case 'NotAllowedError':
        case 'PermissionDeniedError':
        case 'SecurityError': return 'Microphone access was denied or blocked. Allow microphone access in Chrome site settings and your operating system, then try again.';
        case 'NotReadableError':
        case 'TrackStartError': return 'The browser found a microphone but could not open it. Check OS privacy settings, reconnect the device, and close applications holding it exclusively.';
        case 'AbortError': return 'The microphone check was interrupted. Reconnect the input if necessary and try again.';
        default: return 'The microphone check could not complete. Check your audio settings and retry. Native HighLevel call errors are shown by the widget.';
      }
    }
    // Only this explicit user action opens a local stream. It neither starts a
    // call nor uses a deviceId that could become stale. Do not monkey-patch the
    // provider's getUserMedia, WebRTC objects, storage or native error handlers.
    check?.addEventListener('click', async () => {
      if (busy || !supported || permission === 'denied') return;
      busy = true;
      checked = true;
      const revision = deviceRevision;
      updateButton();
      setResult('Checking the current default microphone. Respond to the browser permission prompt if shown…', 'checking');
      let stream;
      try {
        stream = await media.getUserMedia({audio:true, video:false});
        const live = stream.getAudioTracks().some(track => track.readyState === 'live');
        if (revision !== deviceRevision) {
          setResult('Audio devices changed during the check. Please check the current input again.', 'recheck');
        } else if (live) {
          setResult('Default microphone opened successfully and was released. This is a local input check only; no voice call has been verified.', 'passed');
        } else {
          setResult('No active audio input track was returned. Reconnect the microphone and check again.', 'error');
        }
      } catch (error) {
        setResult(mediaError(error), 'error');
      } finally {
        // Release every track even if inspecting the stream fails.
        if (stream) for (const track of stream.getTracks()) track.stop();
        busy = false;
        updateButton();
        void refreshDevices();
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDiagnostics, {once:true});
  } else {
    initDiagnostics();
  }
})();
