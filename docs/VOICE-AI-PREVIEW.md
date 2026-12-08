# V10 native SAM Voice AI — troubleshooting and verification

## Scope

This patch updates V9 only. Agent: SAM — AI Receptionist — DEMO. Public widget ID `6b12fd4845b782e2193241d9`. Official loader `https://widgets.leadconnectorhq.com/loader.js`, resource loader `https://widgets.leadconnectorhq.com/chat-widget/loader.js`. Only `/sam-ai?mode=voice` emits the script, once per document. The Chat tab and all other routes do not emit it. Google Calendar at `/booking` is unchanged. No API key is used.

## 1. Font CSP

`src/voice-embed.mjs` is the single policy source for the Voice response. Its existing style-src allowlist now includes `https://fonts.bunny.net`, alongside the previously allowed vendor origins and `https://fonts.googleapis.com`. Font resources are now explicit:

```
font-src 'self' data: https://fonts.gstatic.com https://fonts.bunny.net;
```

Bunny supplies its CSS and font files from fonts.bunny.net. Google Fonts CSS uses fonts.gstatic.com for font resources. No arbitrary font host, new wildcard or unsafe-eval was introduced. The existing V9 provider-scoped subdomain patterns and the existing HTTPS/WSS scheme allowances for connections, images and media were preserved exactly as requested; they are not a newly verified production endpoint allowlist. Do not broaden those directives. If a real browser exposes additional required origins, verify each dependency before changing policy. Normal pages still deny microphone and external scripts. Existing frame-ancestors, base-uri, form-action, object-src, X-Frame-Options, referrer, cache and robots protections remain in place. The active Voice view's microphone delegation is unchanged.

## 2. Native CTA label: pending provider setting

HighLevel's official inline widget guide explicitly exposes **Chat Window → Button Text**. In the dedicated test sub-account:

1. Open Sites → Chat Widgets; select the existing Voice AI widget with the ID above.
2. Keep Style → Widget Placement → Embedded / Inline. Keep the assigned demo agent and existing Visualiser settings.
3. Open Chat Window → Button Text. Replace `Call us here` with `Talk to SAM`. Save the widget. This changes the actual native CTA, not the surrounding heading.
4. Refresh the local Voice page. Re-copy Get Code only if the official snippet changes.

The source cannot change the saved provider setting without authenticated account access. The local heading already reads Talk to SAM. No unsupported data attribute or DOM rewriting was used. Do not publish or change provider workflows. If the widget is shared across other sites, confirm changing its saved label is intended there too.

Official guide: https://help.gohighlevel.com/support/solutions/articles/155000006924-how-to-create-an-embedded-voice-ai-chat-widget

## 3. Microphone and stale devices

The user reports the builder call worked after correcting the computer's audio settings. This is useful evidence for that computer and builder session, not evidence that the website's origin, widget or WebRTC session has passed. The historic note now says so.

- Start V10 locally and open http://127.0.0.1:3000/sam-ai?mode=voice using Chrome or Edge. For a phone, use an authorized authenticated HTTPS preview; ordinary HTTP LAN addresses are insecure for media capture.
- Open Chrome Settings → Privacy and security → Site settings → Microphone (`chrome://settings/content/microphone`). Select a working current default input. Check OS privacy permissions and microphone/input level. An unplugged USB or Bluetooth input may no longer match a previously selected device.
- In the Voice page, expand **Microphone & connection help**. End any active native call first. Select **Check microphone** and allow access if prompted. This first-party diagnostic requests `{audio:true, video:false}`, with no deviceId. It immediately stops every returned track. It never records, uploads audio, saves device IDs or creates a peer connection. Its success is a local input check only. The provider still owns call creation.
- `NotFoundError` means no matching device was found, not a font problem. `OverconstrainedError` can indicate an unavailable selected device or constraints. `NotAllowedError` means access was denied or blocked; `NotReadableError` may be a hardware/OS/browser access problem. The local check handles these and AbortError without faking results. Enumeration before permission may omit devices; zero listed inputs without permission is not proof no microphone exists.
- Disconnect/reconnect or change the default input, return to the page, and recheck. Devicechange and focus/visibility refresh the passive status. The project stores no device IDs; its test always opens the current default input. Reload the native Voice page after changing devices to create a fresh widget instance. If a vendor-persisted stale selection remains, inspect the native widget's supported device settings or contact HighLevel support. Do not blindly clear unrelated browser storage, patch provider media APIs or retry a paid call automatically.

Reference: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia

## 4. WebRTC and actual website call test (pending)

The help panel detects whether the browser exposes RTCPeerConnection. It does not create one or verify a vendor session. The local runtime has no reachable provider host or physical microphone. The native HighLevel widget controls WebRTC signaling, input selection, ICE/media transport, call state, recording notice and end/mute controls. No private API or fabricated events are used.

On the approved connected computer:

1. Verify the native widget renders once, inline; DevTools Network filter `loader.js` should show one official root-loader request per Voice document (the official loader may load child resources separately).
2. Open DevTools Console and Network; reload with cache disabled. Verify Bunny stylesheet/font requests are no longer CSP-blocked. Compare actual response headers to the V10 source, including any additional reverse proxy/hosting policy; multiple CSP headers are intersected by the browser.
3. Run the local mic check, then open `chrome://webrtc-internals` in another tab before starting one authorized native call. Check that the actual provider obtains microphone audio, negotiates a connection and has a real two-way spoken exchange. Check native start/end/mute behavior and error messages. Note exact console error and connection state if it fails. Avoid including personal information, device IDs, private network addresses or credentials in shared logs.
4. End the native call; confirm the browser mic indicator clears. Navigate to Chat, Home and the internal `/booking`; the Voice loader must not remain on them, and the booking page must still render the Google iframe. Do not submit an appointment.
5. Repeat permitted checks at mobile/tablet widths; use a real HTTPS private preview for physical device tests. Do not initiate any call until usage and configured agent actions are approved. A passed builder call, script load event, mic check or mocked test does not justify removing the website verification notice. Remove the historical `.voice-known-issue` paragraph in `src/pages.mjs` only after an actual successful website conversation has been verified and documented. Do not remove dynamic error/status reporting.

If live signaling fails, capture the exact vendor error/network origin and redacted call identifier. Compare with builder test and the HighLevel service status page (https://status.gohighlevel.com/). Verify approved usage, agent assignment, provider network/WebSocket connectivity and browser/OS access without bypassing mandatory security controls. Use native provider support if the failure is inside the widget.

## 5. @import warning

First-party CSS contains no `@import` rule; the tests scan it. A CSS `@import` is permitted in certain stylesheet contexts, but not in a constructed stylesheet passed to CSSStyleSheet.replace/replaceSync; the browser ignores those imports and can warn. Allowing the CSS origin in CSP cannot fix that separate warning. Since the provider bundle could not be fetched and the user has not supplied the console stack, its exact source is unconfirmed. Click the warning's source in DevTools; if it comes from a vendor CSSOM or shadow-root stylesheet, submit its URL and redacted stack to HighLevel. A normal stylesheet `<link rel="stylesheet">` with the exact approved font-family URL can be used in first-party code if needed, but it cannot remove a vendor's invalid `@import`. No guessed font family, global CSSOM patch or console suppression is added here.

Reference: https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet/replaceSync
Bunny documentation: https://fonts.bunny.net/about

## 6. Reproducible evidence

- `npm test`: 37/37 pass; actual HTTP headers, exact preservation of non-font CSP and normal route restrictions, source CSS scan, single widget loader, 23 normal routes, Google iframe and blocked local booking writes, permission/device/recovery/track-release cases, duplicate initialization and race handling. Media errors and stream objects in the isolated unit tests are test fixtures, not provider calls or real audio.
- `python tests/voice_rendered.py`: nine responsive widths from 320 to 1920, including open diagnostics, initialization and keyboard access; two route-target checks. All external requests are blocked in the harness, which renders actual local responses. It does not reproduce HighLevel's UI or live call state.
- `python tests/voice_csp_browser.py`: two offline Chromium meta-CSP fixtures using the actual HTTP policy; tests whether stylesheet/font requests to Bunny and fonts.gstatic.com are permitted on Voice and blocked on Home; unapproved host blocked on both. All network requests intercepted and aborted. Meta-CSP fixture does not test frame-ancestors; actual HTTP header tests do. No live font bytes downloaded.
- Test logs: `docs/v10-test-results.txt`, `docs/v10-rendered-log.txt`, `docs/v10-csp-browser-log.txt`.
- Current screenshots: `previews/voice-host-{390,768,1440}.png`, `previews/voice-diagnostics-{390,1440}.png`. Screenshots reflect intentionally blocked external widget/insecure offline harness, not a provider failure seen in the user's connected browser.

## 7. Blockers / deployment

Direct Chromium navigation to localhost and synthetic intercepted HTTPS origins was blocked by the runtime (`ERR_BLOCKED_BY_ADMINISTRATOR`); direct DNS lookup of LeadConnector and Bunny Fonts failed. Actual widget CSS/font loading, native CTA label, physical microphone capture, WebRTC negotiation and real website voice calls are not verified here. No authenticated HighLevel settings were changed; no calls, real appointments, messaging, paid usage or public deployment were initiated. This is a private local source update, not a modification of the original Netlify deployment.
