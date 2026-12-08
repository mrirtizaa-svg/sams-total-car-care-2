> **V10 update — Voice website fix:** Bunny CSS is allowed on Voice only; font-src is narrowed to explicit Bunny and Google font hosts. Other V9 security directives are preserved. Passive device/permission checks, optional default-input capture/release, device-change handling and WebRTC capability guidance are added. The real native call remains unverified on the website; the user reports the builder succeeded after audio correction. Native CTA text requires the supported HighLevel Chat Window → Button Text setting; no account setting has been changed. First-party CSS has no @import. No provider calls or deployment. See [VOICE-AI-PREVIEW.md](VOICE-AI-PREVIEW.md) for current guide and test evidence.

> **V9 update:** The official HighLevel Voice AI loader now runs only on `/sam-ai?mode=voice` in the authorized private preview. The widget is real, but provider initialization and actual calls are unverified. See [VOICE-AI-PREVIEW.md](VOICE-AI-PREVIEW.md). The text assistant remains local, Google remains the booking provider, and production connected mode remains disabled. Historical instructions below referring to a disconnected/simulated Voice view or globally blocked microphone do not describe V9.

> **V8 update:** Google Calendar now owns customer booking. All HighLevel/SmartHub247 scheduling directions below describe historical V6/V7 plans, not the current booking provider. Do not activate them in parallel. Existing HighLevel AI/Voice and enquiry architecture is retained, disconnected pending approval. See [GOOGLE-BOOKING-PREVIEW.md](GOOGLE-BOOKING-PREVIEW.md) for the current integration.

> **V7 update:** The native SmartHub247 Krown test-calendar preview supersedes V6 local booking in the default run mode. This material documents the previous V6 demo and/or future integration plans, not live-calendar verification. See `docs/HIGHLEVEL-BOOKING-PREVIEW.md` (from the project root).

> **V6:** Standard eligible sample Krown bookings automatically confirm and reserve isolated capacity. Other services are quotation-only. Routine transaction simulations do not require owner approval; marketing remains approval-gated. See the V6 audit and HIGHLEVEL-SERVICES.md for current scope and tests.

# V4 review and acceptance notes

## What changed

- Clean centered white/silver studio hero using the exact supplied transparent WebP, two CTAs and no embedded assistant.
- Global floating glass assistant (all customer-facing routes except the dedicated assistant, where the same session appears as a full workspace), minimized by default. Portrait/expanded controls, close-to-launcher behavior, multiline composer, three initial chips, shared draft, quote and booking context, and dedicated disconnected Voice mode.
- Moving 44px information ribbon with pause and reduced-motion fallback; no unapproved promotions.
- Selected-vehicle and all-size price modes; preserved calculator and seven-step booking with direct year entry, opt-in for local photo attachments and separate annual reminder preference.
- Dedicated gift enquiry and fleet form; synthetic records persist locally. Owner search/status filter, lifecycle draft preparation, local simulated approval, date-based annual follow-up and rebooking.

## Business information and photo limitations

The supplied business address, contact and source references are in `src/business.mjs`. Reported hours remain subject to confirmation. All prices are CAD before HST and unapproved; unusual clay bar SUV $100 versus car $110 is intentionally retained. Tire swaps, exact detailing packages, specialty vehicles, gift certificates, products/availability, durations, warranty, promotions and service eligibility require owner confirmation. Reviews are reference statistics with links to actual profiles, not verified current figures or fabricated quotes.

The car file is the exact supplied transparent image, labelled illustrative concept. It is not Sam’s actual completed work. Other reference imagery is not represented as customer work. The gallery has the import/filters/lightbox code and pending asset inventory, but no authentic images have been approved/imported. No before/after is published until genuinely matching approved photos exist. The original Netlify site and both SmartHub previews were inaccessible; independent concept-by-concept parity could not be verified. This package is a refinement of the V3 source only.

## Functional and operating limits

Local demo only. No real appointments, CRM writes, call routing, microphone, SMS, email, payment, campaign or subscription actions are available. Conversation is rule-based and cannot answer arbitrary natural-language requests reliably. A future authorized provider must ground requests in the catalog and route tools through validated server-side actions. Chat booking records store an outcome summary, not a complete server-side transcript. Sample times are preferred requests, not real availability; the owner calendar is a sorted appointment agenda, not a live calendar. Local owner activity is derived from synthetic records and simulated events. Voice logs are labelled illustrative, not actual recordings. Automatic reminder scheduling in the demo is evaluated when the dashboard loads or the owner previews a date, not a persistent background scheduler. Owner approval never sends anything. Rebooking is a prefilled relative URL, not a real appointment or customer message.

## Validation

See actual logs and `FEATURE-AUDIT.md`. Direct browser navigation in this environment remains blocked (`net::ERR_BLOCKED_BY_ADMINISTRATOR`), so browser rendering uses actual local HTTP responses, CSS, photos and JavaScript and a test-only API/session storage bridge. No hosted URL or production browser test, Lighthouse, screen-reader, real device, Safari or live integration verification is claimed. The local server has noindex and loopback default and owner authentication. Hosted access protection requires authorized infrastructure, unique credentials, HTTPS, durable storage and a separate security review.

## V11 review status
Real text widget integration code and host checks passed; no actual provider response or routing verified. Keep all use private and use no real customer information. No provider account settings, Netlify deployment, real communications or bookings changed. Current scope and limitations: `TEXT-AI-PREVIEW.md`.
