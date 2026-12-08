# Native HighLevel Voice AI — V9 private preview

## Exact installation

- Agent supplied by project owner: SAM — AI Receptionist — DEMO.
- Public widget ID: `6b12fd4845b782e2193241d9`.
- Loader: `https://widgets.leadconnectorhq.com/loader.js`.
- Resources: `https://widgets.leadconnectorhq.com/chat-widget/loader.js`.
- Host: `/sam-ai?mode=voice`. `/sam-ai` defaults to the existing local text workspace; its Voice tab opens the dedicated document. The legacy `#voice` route is normalized to the Voice tab.
- The official loader is emitted once per Voice document in the content mount, using the exact supplied source, resource URL and widget ID. The `defer` attribute lets the rest of the page parse normally. No extra custom voice script, voice API or iframe is used for call control. A first-party status helper observes script load/failure and the published widget-initialized event; none of these signifies a connected call.
- No private API credentials are needed or exposed. To disable the native preview, set `GHL_VOICE_PREVIEW_ENABLED=false` in `.env` and restart.

## HighLevel account check (manual, not performed)

1. Open the dedicated test sub-account. Go to Sites > Chat Widgets and find the widget whose Get Code snippet has the exact ID above. Confirm it uses Voice AI Chat and is assigned to **SAM — AI Receptionist — DEMO**.
2. Style > Widget Placement: **Embedded / Inline** (not Sticky). For the premium on-page experience, choose **Visualiser** and an appropriate interface size. Adjust theme, colors, display name, button text and compliance notices using the builder, then save only approved settings. Re-copy Get Code if it changes the public ID. The frontend cannot force provider-side placement via an invented attribute.
3. Verify the account has the required Voice AI widget feature enabled, agent active/assigned, any approved usage allowance, and that the test agent's tools/workflows cannot create bookings, send messages, write real customer data or perform unintended actions in this private test. This project does not control provider-side workflows. Do not change inbound phone routing.
4. Confirm the agent's existing knowledge and booking instruction: guide customers to the website's **Book an appointment** action and internal `/booking` page. Do not promise a time or create a HighLevel calendar appointment. Google alone determines availability/confirmation. For a spoken URL in a future authorized hosted preview, use the actual approved site's full booking URL (not localhost spoken to remote visitors). The visible booking link already routes internally. The agent's remote prompt and training were supplied as facts by the user, not independently verified or modified here.
5. Check the builder's own browser call test. The previous reported **Web Call Failed** remains unresolved; embedding the widget is not a fix for an upstream agent/session error.

Official references:
- Inline placement and visualizer: https://help.gohighlevel.com/support/solutions/articles/155000006924-how-to-create-an-embedded-voice-ai-chat-widget
- Voice AI chat widget setup and supported call controls: https://help.gohighlevel.com/support/solutions/articles/155000006648-how-to-set-up-and-use-the-voice-ai-chat-widget
- Widget-loaded event example: https://help.gohighlevel.com/support/solutions/articles/155000002178
- Service health: https://status.gohighlevel.com/

## Authorized connected-browser inspection

Start with `npm start` on Node >=22; visit `http://127.0.0.1:3000/sam-ai?mode=voice` in Chrome/Edge on the same computer. Use an authenticated HTTPS preview for an actual mobile device. Do not deploy publicly to test. Browser access to provider resources is necessary. Start no calls until account usage/actions are approved.

| Check | Expected real behavior | Evidence here |
|---|---|---|
| Open Voice | Official inline UI and provider visualizer render inside the white panel; no sticky duplicate | Host script markup and failure state tested; provider UI blocked |
| Permissions | Native start button requests microphone if needed; denial remains visible; granting access does not mean a call is active | Passive host permission logic unit-tested; real prompt pending |
| Start / connect | Native provider indicates actual connecting, then successful session or its own error | Not exercised |
| Listening / speaking | Native UI reflects actual audio state; no custom simulated waveform | Not exercised |
| End / disconnect | Use native end-call control before leaving; confirm the provider session has ended and mic indicator clears | Not exercised |
| Navigation | Chat tab and other routes contain no provider loader. Booking CTA stays internal and renders the existing Google iframe | HTTP/host layout verified |
| Desktop/mobile | No host horizontal overflow; provider content itself stays usable and unclipped | Nine host widths passed; real widget and devices pending |

Only the provider's actual interface can establish or report call state. Host readiness means the widget loaded, not that it connected. The page never requests microphone capture itself or starts a call on load. It passively reads browser permission status when supported. It never hides native provider errors. The amber note on the preview records the earlier Web Call Failed report, not a new tested call failure.

## If Web Call Failed occurs

- First confirm the correct widget/agent selection and that the account's own browser test works. Record the exact error, date/time and provider call ID if shown. The widget embed cannot fix provider configuration or service outages by itself.
- Check that the browser is in a secure context (localhost or HTTPS), microphone permission is allowed, the OS allows microphone access, a working input device is selected and output is not muted.
- Open the browser developer console and Network panel. Look for blocked script, CSP, frame, WebSocket, DNS/TLS, permission or provider HTTP errors. If the supplied script cannot load, the page says so; if it loads but the provider does not report initialization within 18 seconds, the host marks readiness unverified rather than claiming success. HighLevel may show its own error independently.
- On the approved test network, verify browser extensions, firewall/VPN and WebRTC connectivity. Compare with a different supported browser or network, without bypassing required security controls. Check HighLevel service status and avoid rapid repeated call attempts that may trigger the native anti-abuse challenge.
- If provider resources are blocked by the route-specific policy, record the exact required origin and resource type, validate that it is part of the authorized provider, then revise the policy narrowly and retest. Do not disable CSP globally. Contact HighLevel support with redacted diagnostics if the account's own call test continues failing.

## Scope and security

The default review server denies microphone access and third-party scripts on normal documents. V9 changes **only** the explicitly selected Voice document: its `Permissions-Policy` allows microphone for the host and HighLevel origin families; camera and geolocation remain disabled. Its CSP allows provider and CAPTCHA scripts/frames, hosted fonts/media/images, and HTTPS/WSS connections to accommodate provider-selected signaling endpoints. These route-specific exceptions are a preview policy, not a verified production allowlist; tighten after reviewing live dependencies. No `unsafe-eval` or global external script permission is added. Preserve authenticated preview and the existing production startup guard. If HighLevel uses a cross-origin iframe, it must itself provide any necessary native microphone delegation; do not fabricate or override provider markup.

Google scheduling remains unchanged. Local appointment creation, chat booking and management endpoints are still blocked in Google preview mode. The website does not synchronize Google bookings into HighLevel or change workflows. No calls or appointments were created during implementation.

## Test evidence

- `npm test`: 30/30 groups passed. New checks cover exact snippet, 23 normal routes and other query paths, microphone/CSP scoping, preserved Google booking and blocked local writes, host loader error/timeout/initialized-event semantics, and passive permission branch behavior.
- `python tests/voice_rendered.py`: nine responsive host layouts at 320–1920px and two navigation-target checks passed. The harness uses actual local server responses and intentionally blocks external requests. It captures the genuine loader failure event, not simulated speech or a successful widget. Browser direct navigation to localhost was blocked (`ERR_BLOCKED_BY_ADMINISTRATOR`); runtime DNS lookup of `widgets.leadconnectorhq.com` also failed. This prevents actual provider testing here.
- `previews/voice-host-1440.png`, `voice-host-768.png`, `voice-host-390.png` show the offline host/failure state. They do not show a working native visualizer.
- Existing Netlify hosting remains untouched; original repository and deployment credentials were not supplied. No production publication, provider calls, customer records, appointments or messaging were initiated. V9 is a private local integration for connected-browser verification, not a verified live voice service.
