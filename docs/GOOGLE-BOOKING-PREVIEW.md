> **V9 update:** The official HighLevel Voice AI loader now runs only on `/sam-ai?mode=voice` in the authorized private preview. The widget is real, but provider initialization and actual calls are unverified. See [VOICE-AI-PREVIEW.md](VOICE-AI-PREVIEW.md). The text assistant remains local, Google remains the booking provider, and production connected mode remains disabled. Historical instructions below referring to a disconnected/simulated Voice view or globally blocked microphone do not describe V9.

# Google Calendar inline appointment scheduling — V8

## Configuration

The source of truth is `src/booking-embed.mjs`. Default: the exact owner-supplied Google schedule URL. Set `GOOGLE_BOOKING_URL` in the server environment to override it without modifying or rebuilding the frontend. The URL must be an HTTPS `calendar.google.com/calendar/appointments/schedules/...` URL with `gv=true`.

The V8 booking page uses the official inline iframe only. There is no Google popup scheduling script, SmartHub247 booking iframe, SmartHub247 embed script, or external booking link in the host page. The iframe has accessible title `Book your vehicle service`, width 100%, border 0, and height attribute 850px. CSS adjusts height at smaller viewports to give Google's interface room. Parent CSP allows `frame-src https://calendar.google.com` only on the booking route; no external script or connect permission has been added to the parent. The iframe remains cross-origin. The host cannot observe form submissions, inspect private field contents, measure the iframe document, or prove provider confirmation. Do not invent messages or use unsupported resize/prefill interfaces.

## Run and inspect (without transactions)

1. Install Node.js >=22, extract this project, run `npm start` and open `http://127.0.0.1:3000/booking` on your machine. Internet connectivity to Google is necessary.
2. Inspect dates/time slots on desktop, tablet and mobile. Check the browser console for blocked-frame or resource errors. Do not enter customer information, select a final confirmation or submit the form.
3. Confirm the calendar displayed is the intended test schedule, and that Book now stays on `/booking`. Check that Google's date/time/form UI fits the width; if needed adjust the heights in `public/google-booking.css`. The host never imposes a fixed-height outer scrolling panel. An inner Google scroll area may still be necessary if Google's own content exceeds the allotted height. Do not hide scrolling at the cost of clipping Google's form.
4. Use an official inline schedule link from Matt's Google Calendar: Booking pages > options > Sharing options > Website embed > Inline booking page. Replace `GOOGLE_BOOKING_URL` in `.env` and start using `node --env-file=.env server.mjs`. Recheck the new schedule.

Official Google documentation: https://support.google.com/calendar/answer/10733297 and https://support.google.com/calendar/answer/11608416 . Google booking pages are public to anyone with the link. Private website hosting does not turn the underlying Google schedule private.

## Owner configuration required before launch

- Confirm Matt owns the intended production schedule, approved service eligibility, duration, capacity, actual hours, time zone and calendars checked for conflicts. Google determines real slots; a separate website schedule must not compete with it.
- Confirm the booking form collects required vehicle details. Configure questions in Google, not in an undocumented iframe query string. Google capabilities and account settings determine which details and notification features are supported.
- Verify confirmation, rescheduling, cancellation and any email/reminder behavior using a separately authorized test, after approval. No settings or workflows have been changed in this revision.
- Existing quote-only service routing is deliberately preserved, because the supplied schedule has not been verified for every service/duration. Confirm a service mapping before broadening eligible booking entry points.
- Existing GoHighLevel SAM AI and Voice AI configuration is unchanged, but remains disconnected in this private build. There is no integration between Google appointments and HighLevel CRM or AI; plan and validate such synchronization separately before production. Old chat booking writes remain blocked in Google preview mode. Do not enable native HighLevel calendar booking in parallel without a shared conflict-safe design.
- Keep Netlify as intended hosting. The archive contains the local Node server, not a verified Netlify deployment configuration or the original Netlify repository. Production deployment needs authorized repository access and a reviewed server/hosting strategy. No publication has occurred.

## Evidence from this revision

- Public URL web lookup returned title `SAM — Vehicle Service Booking (DEMO)`. No readable calendar contents were returned. Runtime curl could not resolve `calendar.google.com`; Chromium local navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR`. The actual provider form was not rendered or submitted in this environment.
- 24/24 automated server tests passed. The six new groups cover URL configuration and validation, exact iframe markup, no popup or external redirect, retained quote safeguards, all 23 routes, scoped CSP and removed booking assets, blocked local booking endpoints, and isolated quotation records. The 18 prior tests run explicitly in the legacy synthetic mode only.
- 9/9 offline Chromium checks passed, measuring the actual host layout with an empty about:blank iframe substituted only in the harness. Four client handoffs (pricing, calculator, Krown service and generic Book now) passed. Navigation, footer, and assistant markup remained present; no horizontal overflow or constrained parent scroll area was detected. See `google-test-results.txt`, `google-rendered-log.txt`, and `google-rendered-results.json`.
- Actual Google responsive UI, booking fields, provider availability and confirmation are still unverified. Screenshots in `previews/` intentionally show the website shell with an empty frame; no artificial calendar or success state was generated.
