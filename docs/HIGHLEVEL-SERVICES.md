> **V8 update:** Google Calendar now owns customer booking. All HighLevel/SmartHub247 scheduling directions below describe historical V6/V7 plans, not the current booking provider. Do not activate them in parallel. Existing HighLevel AI/Voice and enquiry architecture is retained, disconnected pending approval. See [GOOGLE-BOOKING-PREVIEW.md](GOOGLE-BOOKING-PREVIEW.md) for the current integration.

> **V7 update:** The native SmartHub247 Krown test-calendar preview supersedes V6 local booking in the default run mode. This material documents the previous V6 demo and/or future integration plans, not live-calendar verification. See `docs/HIGHLEVEL-BOOKING-PREVIEW.md` (from the project root).

# V6 — Native HighLevel Services (v2) production handoff

## 1. Scope and approval boundary

Sam should not approve every ordinary appointment or routine transactional message. After explicit authorization, approved fixed-scope services should be self-bookable through the HighLevel Services booking page. Quote-only work stays separate. The current build is an isolated demo: all prices are reference estimates, no real messages or bookings, no paid services, no real phone action. `server.mjs` fails closed on `MODE=connected`. The native destination resolver in `src/integration.mjs` validates an owner-approved mapping and allowlisted HTTPS host; it does not perform a network request. The production route must be connected and verified before the startup guard is deliberately changed. Do not simply remove the guard.

Use HighLevel as the **single authoritative scheduling and CRM backend**. Keep the existing custom frontend on Netlify after authorized repository access. The local JSON demo is not a production scheduler and must never run alongside live appointments. Preferred production path: native public Services links (service-specific links where available); use a supported embed only if HighLevel exposes one for the actual account. Do not invent URL prefill parameters or API routes. Where variation preselection is not documented, the native page collects the remaining fields. HighLevel alone returns the live confirmation and management links; a browser click or redirect is not evidence of booking success.

## 2. Required configuration and owner decisions

| Item | Proposed / supplied | Approval needed |
|---|---|---|
| Business address | 104 Graham Street, Woodstock, NB E7M 3N5 | Owner confirms current details and customer directions |
| Hours | Mon–Fri 8 AM–5 PM, weekends closed (reported) | Verify workshop and staff hours, holidays, lunch |
| Time zone | America/Moncton | Verify sub-account and lock booking page display |
| Eligible services | Krown sample only in demo; actual instant booking eligibility not approved | Confirm fixed scope, each vehicle variation and pricing |
| Krown reference duration | Approx. 90 min, subject to confirmation | Confirm actual duration by vehicle category |
| Other detailing packages, complex ceramic, tires | Sample prices only; quote-only until approved | Scope, price, duration, capacity, restrictions |
| Booking window / minimum notice | Proposed 30 calendar days / 12 hours | Owner approval |
| Staff assignment | Proposed automatic assignment by actual availability | Staff list, work schedule, selection policy |
| Resources | Proposed conservative capacity, shared workshop bays/equipment/staff | Confirm capacities and conflict rules |
| Buffers | Demo 15 min; production service-specific preparation and cleanup | Confirm each buffer |
| Auto Confirm New Appointments | Proposed ON for approved public fixed-scope services | Enable only after capacity and price tests pass |
| Reschedule / cancellation | Proposed self-service; cutoff time unknown | Approve and configure policy/expiry |
| Payment | Proposed pay in person | Owner approves payment and tax treatment |
| Tax | CAD + HST reference; no tax amount calculated in demo | Verify configured rate and invoice policy |
| Customer fields | Name, mobile, email if required, make/model/year, optional notes | Confirm minimum fields and privacy/retention |
| Transactional channel | Confirmation, day-before reminder and status changes | Approve channels, costs, customer notices and opt-out policies |
| Marketing | Separate consent and approved policies | No automatic opt-in, campaigns/promos remain off |

**Reference price matrix**: Krown 149.95 / 169.95 / 179.95; Full Detail 200 / 200 / 220; Interior 120 / 135 / 145; Clay & Wax 110 / 100 / 110; Ceramic from 499 / 549 / 599; Tire Swap 60 / 70 / 80. Car/SUV/Pickup, CAD before HST. SUV clay-bar price is deliberately retained and flagged for confirmation. Salt Eliminator 29.95 is unconfirmed and quote-only. Historical promotions remain inactive.

## 3. Native Services setup sequence (after authorization)

1. In Sam's dedicated sub-account, check that Services (v2), the required booking pages, resources, staff, notifications and Conversation AI are available under the account subscription/permissions. Do not purchase an upgrade without approval.
2. Build one public Services booking page (or filtered public service/category links), using the exact approved brand logo and light theme. Define approved services and vehicle variations, approved prices, actual durations, service-specific buffers, tax, staff and resources. Use supported booking-page customization (logo, theme, labels, colors and CSS if the account provides it). Keep one service per appointment initially; do not permit multi-service booking until its combined duration/resource logic is validated. Keep unconfirmed and quote-only offerings off the public booking page.
3. Configure shared staff availability and resource capacities. Connect authorized third-party calendars and ensure offline bookings block the same capacity. Verify lunch, holidays, existing reservations, cleanup buffers, minimum notice, booking window, and late cancellation/reschedule cutoffs. Start conservatively. Enable resource enforcement for relevant services and variations. Staff and resources may be shared between services, so independent booking calendars must not sell the same capacity twice.
4. Set service Global Settings → Auto Confirm New Appointments ON only after the above settings are correct. Enable approved cancellation and rescheduling. Lock booking time zone to Atlantic Time. Configure minimal forms and the approved payment method. Verify confirmation page shows successful confirmed status (not request acknowledgment).
5. Obtain official service/variation IDs, the public booking-page URL, service-specific share links and any supported embed snippets. Copy `config/highlevel-services.example.json` to a private configuration file; populate one approved mapping for each permitted service/vehicle. Set `GHL_SERVICES_MAPPING_FILE`, `GHL_BOOKING_ALLOWED_HOSTS` (exact verified hostnames) and `GHL_SERVICES_APPROVED=true` only after approval. Store private credentials server-side. No undocumented variation parameters. The native resolver returns null for missing/ineligible/invalid entries; route these to quotation or appropriate supported native selection, never to a fictitious slot.
6. Connect the production website action to native link resolver; do not activate the local reservation APIs in production. If supported native embed is provided, integrate only the operator-reviewed snippet; otherwise use a direct booking page. Do not build a custom calendar merely to emulate the provider. Do not enable connected mode until the full production branch, credentials, actual bookings, provider reconciliation and account permissions are verified.

## 4. Transactional notifications (automatic after activation)

Use native Services notifications for confirmed bookings, rescheduling, cancellations and day-before reminders where available; or approved supported workflows if a channel or trigger is unavailable. Avoid enabling both for the same event/channel. Configure the confirmed-booking trigger, confirmation recipient, time zone, sender, supported calendar management links, staff notification, day-before reminder timing, obsolete-reminder handling, duplicate suppression and owner daily overview. Verify transactional SMS/email availability and costs in the actual account. Do not assume all channels are supported natively. Do not send to live customers until activation approval.

Message example (plain-language placeholders only; select actual custom values from the account's supported editor):

> Hi [customer name], your [service] appointment at Sam’s Total Car Care is confirmed for [date] at [time]. We’re at 104 Graham Street, Woodstock, NB. Need to make a change? [supported manage-booking link]. See you soon!

Reminder: service, confirmed date/time, address, approved preparation instructions and supported management link. Changes must use the provider's actual cancellation/reschedule state; suppress stale reminders and duplicate notifications. Sam should receive **informational** alerts and a daily schedule, not manual approval requests. Custom quotes remain enquiries. Keep annual reminders, review and seasonal/marketing rules separately consent-aware; do not infer consent from a booking. Local demo simulates routine confirmation, owner notice, due reminder, reschedule and cancellation; evaluation runs at dashboard refresh or chosen sample date, not an outbound background scheduler. All delivery flags remain false.

## 5. Conversation and Voice AI

Prompt-based HighLevel Conversation AI supports booking public Services v2; configure the eligible public services and approved descriptions/variations, and minimal fields. Native provider availability and confirmation should be used, not an invented custom API. Keep direct booking available independent of AI. The current frontend's contextual local assistant can reserve only sample Krown slots using the same local capacity gate. It does not connect to a real LLM.

HighLevel Voice AI currently documents appointment booking on standard single/multiple calendars, not Services. Initially provide service answers and the approved online booking link. Do not enable telephone booking on a parallel standard calendar until a shared conflict-safe capacity architecture is verified. No telephone routing/number change, calls or paid integration without authorization. Keep dedicated browser voice widget disconnected until actual official configuration is supplied.

## 6. Configuration values needed before production

- Confirmed business identity/logo, hours/time zone, service IDs/variation IDs, approved price and duration per vehicle, add-on and tax rules.
- Official HighLevel sub-account/location ID, booking-page and per-service direct URLs or supported embed snippets, exact allowed booking hostnames, native Services availability/permissions.
- Shared staff IDs, resource IDs/capacities, availability, conflict calendar IDs, appointment buffers, notice/window, cancellations/rescheduling, and payment policy.
- Native CRM and pipeline IDs, approved private integration token/scopes where necessary for enquiries, approved workflow IDs, sender/phone/email settings and notification templates, AI agent and native widget identifiers and consent/recording settings. Keep secrets private. Reference `.env.example` and the previous CRM adapter documentation; no actual values supplied.
- Protected Netlify/repository access and approved server/functions architecture for any remaining secure enquiry integrations; no static client credentials.

## 7. Mandatory account-side acceptance before launch

Run in an authorized isolated HighLevel sub-account or controlled test configuration: approved service & vehicle variations; actual time-zone/DST behavior; shared resource and staff conflicts across services and offline bookings; simultaneous attempts by two browsers; native confirmation only after provider success; contact upsert; payment/tax; reschedule/cancel and slot release; reminder cancellation and no duplicate messages; notifications and owner schedule; mobile, desktop and Safari; permission/credential handling; test communications only after approval. Confirm unapproved promotions/services cannot be booked. Only then allow real communications and activate.

## Official sources consulted (4 December 2026)

- HighLevel, Global Settings in Services (updated 14 Nov 2026): https://help.gohighlevel.com/support/solutions/articles/155000003546-global-settings-in-services
- HighLevel, Service Booking in Client Portal (updated 27 Oct 2026): https://help.gohighlevel.com/support/solutions/articles/155000009222-how-to-set-up-and-use-service-booking-in-the-client-portal
- HighLevel, Appointment Booking in Conversation AI: https://help.gohighlevel.com/support/solutions/articles/155000000210
- HighLevel, Services Calendar Support in Conversation AI: https://help.gohighlevel.com/support/solutions/articles/155000007629-services-calendar-support-in-conversation-ai
- HighLevel, Appointment Booking in Voice AI (updated 10 Sep 2026): https://help.gohighlevel.com/support/solutions/articles/155000005293-appointment-booking-for-voice-ai-agents-in-highlevel
