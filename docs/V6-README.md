> **V7 update:** The native SmartHub247 Krown test-calendar preview supersedes V6 local booking in the default run mode. This material documents the previous V6 demo and/or future integration plans, not live-calendar verification. See `docs/HIGHLEVEL-BOOKING-PREVIEW.md` (from the project root).

# SAM’S — Self-service Booking V6

This is a refinement of the existing Signature V5 Node.js 22+ project. It preserves the 23 routes, approved white studio hero and exact uploaded supercar, full-width glass header, assistant modes, Krown calculator, shared reference catalogue, local owner workspace and prior safety controls. No provider is connected.

## Run locally

1. Extract the ZIP and open `sams-booking-review` in a terminal. Install Node.js 22+ if needed.
2. Run `npm start`. No npm dependencies or paid credentials are required.
3. Open http://127.0.0.1:3000. Choose **Book an appointment**, or go to `/booking`. Select a vehicle and Krown, pick an available sample date/time, review the prefilled fictional contact and vehicle information, check local-data consent and confirm. No account, payment or promotional consent is required.
4. The confirmation contains the reference, local calendar-event download, directions, self-service reschedule and cancellation. `/booking?manage=1` reopens the most recent booking from the same browser session; no actual appointment, message or external calendar write occurs.
5. Open http://127.0.0.1:3000/demo/owner (local password `sams-review-demo`). Confirmed sample bookings and notifications appear in the owner schedule automatically. No approval is needed for new eligible bookings. The dashboard refreshes periodically when not editing. Load synthetic sample records for additional demonstrations.
6. SAM AI can complete the same eligible booking locally by conversation. It remains deterministic, not a connected generative model. Its chat confirmation creates a local reservation; its manage link reopens the saved demo appointment.

## Booking and capacity model

- Krown is the only instant-bookable **demo** service: the supplied reference includes a 90-minute duration. All actual prices, durations, scope, vehicle eligibility and policies require owner confirmation; no service is approved for production instant booking. Unconfirmed service packages, ceramic projects, tires, specialty equipment and the unconfirmed Salt Eliminator extra use custom quotation paths.
- Shared local capacity = one sample workshop resource, reference 90 minutes plus a simulated 15-minute buffer. All eligible vehicle categories compete for the same resource. There are 20 upcoming sample weekdays, sample times only, no actual holiday/staff sync. Business time zone `America/Moncton`. The backend synchronously revalidates availability before persistence, including overlapping intervals, and idempotently accepts repeat booking keys. A competing local submission receives an error and refreshed availability.
- The store is an isolated JSON file with atomic replacement and **one local Node process only**. Do not deploy this as a real multi-instance booking database. In production, HighLevel Services is the scheduling authority; never duplicate its reservations with this store.
- Confirmations and owner notifications are recorded automatically as simulated and `sent:false`. Due day-before reminders are simulated on owner refresh or workflow-date preview (not by a live scheduler). Rescheduling and cancellation update capacity, supersede obsolete reminders, and add simulated transactional events. Review/annual/seasonal and other marketing drafts still require consent and approval as applicable.

## Safety and deployment

Use synthetic data only: names starting `Demo`, `@example.test` email, reserved North American fictional telephone number `+1xxx55501xx` (e.g. `+15065550124`). Synthetic photo attachments remain available for fleet enquiries and chat only with explicit consent; do not upload actual customer images. No actual messages, phone calls, appointments, campaigns or external writes are triggered. Customer management uses a random token in the same browser session; the demo does not implement live SMS management links or identity verification. Clear the browser session to remove locally saved context; stop the server and remove `.local/` to reset stored synthetic records.

Default binding is loopback; remote review requires unique preview credentials, separate non-default owner password, TLS and an approved protected hosting architecture. The existing Netlify source and SmartHub previews remain inaccessible. This is an updated local source package, not a deployed Netlify site. Connected mode is intentionally blocked at startup; no credentials or URLs are bundled. See `docs/HIGHLEVEL-SERVICES.md` for the native-first configuration plan and approval matrix. `.env.example` and `config/highlevel-services.example.json` are future configuration contracts; `node --env-file=.env server.mjs` loads `.env`. The approved native link adapter is unit-tested with mock values only, not live routing.

## Tests and evidence

`npm test` runs isolated HTTP, configuration and calculation tests. `python tests/rendered_review.py` renders the actual pages/client code through a local HTTP/API bridge in Chromium and runs interactive acceptance tests; Python Playwright and Chromium are required for that optional harness. No hosted Safari/device or live-provider test is claimed. See `docs/qa-results.txt`, `docs/rendered-test-log.txt`, `docs/rendered-results.json`, `FEATURE-AUDIT.md` and `previews/`.

## Key files

- `public/catalog.mjs`: reference prices, inactive promotions and centralized booking eligibility; `src/business.mjs`: business information.
- `src/scheduling.mjs`: single-resource local sample availability and overlap checks.
- `src/workflows.mjs`: lifecycle, transactional simulation and marketing approval.
- `server.mjs`: authenticated local owner and isolated appointment/enquiry endpoints.
- `src/integration.mjs`: gated HighLevel enquiry/native booking-link adapter; `src/assistant.mjs`: local dialogue/provider boundary.
- `src/pages.mjs`, `public/app.js`, `public/booking.css`: three-stage checkout, pricing comparison, persistent mobile booking, footer and shared controls.
- `docs/ASSETS.md`: photo provenance and approved photo import process.

## Outstanding dependencies

Original approved business/brand/service/product/shop photography, matched before/after photographs and verified customer reviews are unavailable; the design uses the exact supplied vehicle images, labelled detailing reference and restrained icons rather than fictional workmanship. The footer's location panel is an explicitly labelled illustration, not a photo of Sam's shop. No protected hosted review link is provisioned. Real HighLevel Services account access, confirmed operating policies, booking links, pricing, durations, staff/resource settings, notifications, Conversation AI/Voice AI, and an explicit launch approval are required. This is not production-ready.
