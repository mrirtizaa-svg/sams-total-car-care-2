# Sam's Total Car Care — V8 Google Calendar booking preview

Private/local review only. This revision updates the previously delivered V7 source package. No original Netlify repository was provided and no deployment has been created. Keep the existing Netlify project unchanged until approval.

## Run the complete website locally

Install Node.js 22 or newer. Extract the ZIP, open a terminal in the `sams-google-calendar-review` folder, and run:

```sh
npm start
```

Open **http://127.0.0.1:3000/booking** in a browser on the same computer. Homepage: http://127.0.0.1:3000/. No npm install, API key, or Google OAuth authorization is required for the public inline embed. The browser must be able to access `calendar.google.com` and Google's normal embedded-page resources.

**Inspection only: do not enter personal data or submit the form.** The supplied public Google schedule is a real booking interface despite its DEMO label. Submitting could create an appointment and trigger already-configured Google messages. The notice is not a technical submission lock. No real appointments, live messages, provider settings, or deployment were created or changed during development.

## What changed in V8

- `/booking` renders the official Google appointment scheduling iframe inline, with the exact supplied default URL. There is no popup button, external booking redirect, HighLevel booking iframe or HighLevel booking embed script.
- Main navigation, footer, mobile Book now, Krown page, pricing and calculator use internal booking links. V7's existing service eligibility and custom-quote safeguards remain: Krown standard-vehicle entry points open the supplied vehicle-service schedule; unconfirmed/complex services, specialty vehicles and unconfirmed extras remain enquiry-only. Do not assume the Google schedule covers other services until its owner confirms that scope.
- Premium white layout, centered requested title/subtitle, maximum 1200px container, subtle border and shadow, and an accessible iframe title. Iframe width 100%, border 0, height attribute 850. CSS uses 850px desktop, 1000px at widths 601–900px, and 1200px at widths up to 600px. No extra constrained parent scroller. Google controls its inner content; the website cannot inspect or resize that cross-origin content automatically. Recheck actual provider UI on real devices, and adjust CSS heights if required.
- The existing SAM AI/Voice AI source, future GoHighLevel adapters, catalogue, calculator, pricing, enquiries, owner workspace and marketing demo remain. The minimized assistant launcher remains out of the iframe's way on the booking page, as in V7; the rest of the site retains its floating assistant. GoHighLevel AI services are not newly activated or connected. No Google/HighLevel synchronization is implied.
- Google alone manages real availability, submission and confirmation. No Google appointment record is copied to the website, no separate live appointment database, API key or fake booking success. The default Google mode blocks prior local customer booking, availability and management endpoints, including old chat booking submissions. The isolated synthetic owner/enquiry demo remains distinct; legacy scheduler is only for offline regression tests and is not the default preview.
- Site-selected vehicle/year is displayed as context above the iframe; Google does not receive it through undocumented URL parameters. Configure vehicle make/model/year questions in Matt's Google appointment schedule if required.

## Replace the demo Google schedule with Matt's schedule

Copy `.env.example` to `.env`, set `BOOKING_PROVIDER=google`, and put Matt's official *Inline booking page* iframe URL (including `?gv=true`) in `GOOGLE_BOOKING_URL`. Run:

```sh
node --env-file=.env server.mjs
```

Restart the local server when changing `.env`. No rebuild or design change is needed. An older V7 `.env` with `BOOKING_PROVIDER=highlevel` must be changed to `google`. Only valid HTTPS Google Calendar appointment schedule URLs are accepted. Never paste tokens or private calendar credentials into client-side code.

See [Google booking setup and verification](docs/GOOGLE-BOOKING-PREVIEW.md). Older HighLevel booking documentation in `docs/history/` is historical, not the current booking configuration.

## Tests

```sh
npm test
```

24 server test groups passed (18 legacy isolated regression groups, 6 Google integration groups). `python tests/google_rendered.py` is the optional offline Chromium host-layout test; requires Python Playwright and Chromium. It passed nine widths (320, 375, 390, 430, 768, 1024, 1280, 1440, 1920) and four booking entry-point checks. Google public page title was available through web lookup, but direct runtime DNS access to Google and direct Chromium localhost navigation were blocked. Host screenshots use a blank iframe only and do not represent Google availability. Live in-frame contents, mobile form scrolling, Google booking questions, confirmation settings, and Safari/physical-device behavior require read-only inspection on a connected machine. No external booking was submitted.

## Deployment status

Not production-ready or deployed. The original Netlify source and access are unavailable. The local server binds to loopback by default; non-loopback private review requires configured preview/owner credentials and a TLS proxy. Integrate the change into the actual Netlify repository after approval. Do not expose the owner demo or turn on connected mode. Google Calendar's public booking page is not made private by protecting the host page; use an approved test schedule while reviewing.
