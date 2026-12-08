# Native Krown calendar — V7 implementation and verification

## Exact public embed supplied by the user

- Calendar: https://links.smarthub247.com/widget/booking/vnSYCj5w5xfpJl1iEMuL
- Iframe ID: `vnSYCj5w5xfpJl1iEMuL_1796385534931`
- Script: https://links.smarthub247.com/js/form_embed.js
- Native script loaded once on the booking page, after the iframe, with the supplied `allow="payment"`, `scrolling="no"`, and full-width styling. Added a descriptive title, initial 880px height (not a fixed CSS height), and `referrerpolicy="no-referrer"`. The official script—not a custom postMessage listener—owns sizing. No API key.
- HighLevel's published integration instructions: https://help.gohighlevel.com/support/solutions/articles/48000982201-embedding-highlevel-calendars-using-html-code

The user reports auto-confirmation is enabled on the test calendar. That account-side setting was not independently verified and no booking was submitted. Actual availability, service configuration, notification settings and confirmation are entirely the provider's responsibility. The native widget can make actual bookings if submitted, even in a local preview; don't enter customer details or submit a booking in review. No communication settings or workflows were modified.

## Routing

| Website entry | Result |
|---|---|
| `/booking` or `/booking?service=krown` | Explicitly labelled Krown calendar |
| Krown price action / calculator / service page | Native Krown page, local website-selected vehicle/year context displayed when available |
| Explicit other service, unknown ID, duplicate service/vehicle parameter, specialty category or unconfirmed add-on | `/contact` quotation route, with recognized service/context retained locally |
| `/booking?manage=1` | Information to use the provider's confirmation management link, if configured; no pretend reservation |
| SAM AI / Voice AI | Existing implementation unchanged; old local booking API is unavailable in native preview, no provider connection |

No customer details, custom query strings or local quote values are passed to the external widget. Provider-supported prefill must be validated before adding it. The registry in `src/booking-embed.mjs` explicitly maps service IDs to calendar links, script URL, ID and allowed vehicle categories. Future calendars must be individually supplied and approved. This is a calendar widget supplied by the user; do not assume it is a HighLevel Services (v2) booking page.

## Preview safety and browser policy

- Node server binds to 127.0.0.1 by default; keep it local. Existing optional remote-preview authentication checks remain. No public deployment was performed.
- CSP permits only the provided script and SmartHub247 frame/connection origin on the booking document; other pages retain existing demo policy, microphone restriction and no-index headers. No broad wildcard or API credentials were added.
- Browser cross-origin frame failures are not reliably observable. A script/iframe resource error triggers a clear fallback; direct link remains visible even when the browser reports a blocked frame as loaded.
- Local booking POST endpoints and local availability/manage endpoints are disabled in default mode, including the old SAM AI appointment write. No separate booking database is created by the widget. Existing owner and enquiry sample data are isolated and remain synthetic; they do not represent HighLevel appointments.
- Native submission cannot be locked from the parent without disabling the official widget. The inspection warning and local access restrictions are intentionally not represented as a provider-side submission lock. Never press the widget's final confirmation button during this review.
- No live calls, SMS, emails, workflows or payment activation. The supplied iframe permission was preserved, not used.

## Read-only verification on a connected local machine

1. Install Node 22+, extract ZIP, run `npm start`. Open `http://127.0.0.1:3000/booking?service=krown`. Verify the native calendar is visible, the correct service name is displayed and the two public resource URLs return successfully in browser DevTools. Inspect date/time selection only; stop before entering customer details or submitting.
2. Compare the direct booking link with the embedded view. Inspect at 1440, 768 and 390px. Confirm provider-managed resizing on each calendar step that can be viewed without submitting. If the provider view is clipped or blocked, use the direct link. Check browser console for CSP or embed errors; do not weaken policies globally. If the official script requires an additional provider origin, verify it and add only that explicit origin on booking route.
3. Follow a Krown pricing row and calculator booking action. Confirm the wrapper shows the selected vehicle, while the provider still controls its own required fields. Select detailing or a specialty quote and verify no Krown embed loads.
4. Verify owner-reported auto-confirm and notification settings in SmartHub247 separately without changing them. Do not make any test booking without separate authorization.

## Netlify handoff (not deployed)

The V6 archive contains a Node local server, not the original Netlify repository or build configuration. No new hosting service, Netlify site or production deployment was created. To merge into the original Netlify project, use its existing build/router and serverless architecture. Reuse the public registry, booking wrapper, CSS and error handler, preserving the exact official embed snippet. Apply equivalent booking-route CSP permissions and protected preview/no-index settings at the actual host; do not replace the existing site's global CSP or migrate hosting. Build and inspect the protected deploy preview, then obtain explicit production approval. The local server's `MODE=connected` guard remains unchanged; the test-calendar embed does not require that mode or an API token.

## Actual results in this environment

- HTTP checks: 24 server groups pass (18 V6 legacy regression groups + 6 new native integration groups).
- Native routing and script/frame CSP checked; all 23 routes return expected local responses; local booking APIs reject native mode.
- Chromium host-layout checks: 9 widths (320 to 1920 px), direct fallback state and unconstrained iframe height; generated pricing, calculator and Krown service CTAs checked. Tests use actual local response HTML/CSS/JS with a synthetic resource-error event and blank frame for parent box sizing only. No provider calendar UI is fabricated.
- Provider host DNS resolution fails from this environment; web retrieval also failed. Live iframe contents, actual official script execution, cross-origin sizing, provider availability and confirmation are **not verified**. Screenshots show the designed fallback, not an actual provider calendar.
- No actual appointments submitted, no customer details sent to the provider, no communications enabled and no account workflows modified. No production deployment.
