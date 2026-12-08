# V10 Voice AI website fix — current audit

| Item | Status |
|---|---|
| Bunny Fonts CSP | Passed HTTP and offline browser policy tests |
| Other V9 security policies | Exact non-font policy comparison passed; normal routes remain restricted |
| Microphone diagnostic | Local branch/cleanup/race tests passed; real device unverified |
| WebRTC | Capability check added; native provider negotiation unverified |
| @import | No first-party rule; vendor source/stack unverified |
| Official loader | Single on Voice; excluded elsewhere |
| Talk to SAM native button | Supported account setting documented; remote change pending |
| Historic failure note | Updated with reported successful builder test; website verification still required |
| Google booking and all 23 routes | Preserved, regression checks passed |
| Test counts | 37/37 node tests; 9/9 responsive host checks; 2/2 navigation targets; 2/2 CSP enforcement fixtures |
| Production publication | None |

See [current guide](docs/VOICE-AI-PREVIEW.md). V9 and earlier evidence below is historical.

> **V9 audit update — native SAM Voice AI:** The supplied official widget is emitted once on `/sam-ai?mode=voice` only. The old simulated voice controls/transcript are removed. Default Chat and all other routes preserve local-only microphone/script restrictions; Google booking and the rest of the site remain intact. 30/30 server/host-logic tests and nine offline responsive host checks passed; two rendered route-target checks passed. Live widget placement, agent assignment, microphone prompt, start/end, audio states and connection are pending authorized connected-browser QA; previous Web Call Failed remains unresolved. See [docs/VOICE-AI-PREVIEW.md](docs/VOICE-AI-PREVIEW.md). No live call, appointment, provider action, workflow change or deployment performed. The older audit below is historical where it describes Voice AI as disconnected or simulated.

# V8 update — Google Calendar native booking

This section supersedes V7 booking-provider conclusions below. Prior feature counts and evidence remain historical.

| Requirement | V8 status |
|---|---|
| Inline Google booking on /booking | Exact supplied iframe rendered in HTTP response; no popup or redirect |
| Removed previous HighLevel booking embed | Old booking-only script/CSS deleted; no old calendar URL in runtime source; old asset URLs return 404 |
| Responsive white booking section | 1200px max width; 850/1000/1200px responsive iframe; nine host layout tests passed |
| Navigation, footer, SAM AI | Preserved; booking page keeps minimized launcher clear of frame |
| Central URL replacement | GOOGLE_BOOKING_URL server setting; validated |
| Real scheduling authority | Google; local customer booking endpoints blocked by default |
| Quote routing and other site features | Preserved; 23 routes and four booking handoffs tested |
| AI/Voice integrations | Existing source unchanged; no new connection or synchronization |
| Live Google calendar and confirmation | Pending connected-browser inspection; no booking submitted |
| Production hosting | Not deployed; original Netlify repository unavailable |

24/24 server test groups passed (18 legacy isolated, 6 Google). Nine responsive host checks and four handoffs passed via offline Chromium. Provider contents were not rendered; screenshot iframe is blank by design. See docs/GOOGLE-BOOKING-PREVIEW.md.

---

> **V7 update:** The native SmartHub247 Krown test-calendar preview supersedes V6 local booking in the default run mode. This material documents the previous V6 demo and/or future integration plans, not live-calendar verification. See `docs/HIGHLEVEL-BOOKING-PREVIEW.md` (from the project root).

# Self-service Booking V6 — feature audit

Baseline: V5 contained 23 routes, shared reference pricing and Krown calculator, the supplied silver supercar hero, floating assistant, local requests and owner approval workflows. V6 retains the visual identity and changes the eligible appointment path from manual requests to instant local demonstration reservations. The two SmartHub previews and original Netlify URL could not be retrieved again in this environment; comparison is against the user-supplied combined requirements, not a verified independent inspection of either remote concept.

## 44-feature inventory

Statuses: **Demo** = functioning locally or visually inspected as applicable; **Partial** = a demonstration or preparation exists, but a material requested capability is missing or not independently exercised; **Blocked** = requires authentic assets or deployment authorization. This is not a 100% completion claim. Reference requirements come from the supplied combined descriptions, since neither individual reference preview was accessible.

| # | Requested feature | Status | Evidence and limitations |
|---:|---|---|---|
| 1 | Premium white photographic hero | Demo | Exact supplied WebP; browser-rendered at desktop/tablet/mobile. Full car fits tested desktop viewport. |
| 2 | Large SAM AI hero chat | Demo | Superseded by floating assistant. Three modes and preserved draft/history tested; no embedded chat. |
| 3 | Centered Ask SAM AI navigation | Demo | Rendered navigation and dedicated `/sam-ai` route; accessible on mobile. |
| 4 | Thin moving glass ribbon | Demo | Right-to-left CSS animation, pause, hover/focus, reduced-motion; browser pause/reduced-motion checks. |
| 5 | Responsive mobile design | Demo | 207 checks across 23 routes and nine widths; mobile journeys exercised. |
| 6 | Premium pricing page | Demo | Vehicle selectors, aligned rows, comparison and filters; rendered and tested. |
| 7 | Premium footer | Demo | Glass booking invitation, location panel, distinct contact links and compact navigation; rendered on mobile and desktop. |
| 8 | Complete service catalogue | Demo | All supplied core/reference categories retained; unconfirmed services visibly flagged. Owner approval still required. |
| 9 | Dynamic Krown calculator | Demo | Shared scoring, 3,456 age/parking/driving/vehicle combinations in unit tests, live UI change. |
| 10 | Vehicle-specific pricing | Demo | Shared central catalogue; all three sample Krown prices and unusual clay-bar price preserved. |
| 11 | Compare all vehicle prices | Demo | All-size pricing toggle, selected pricing and filters. Browser test exercised compare mode. |
| 12 | Multi-step booking | Demo | Three-stage checkout creates an automatically confirmed local reservation for Krown; other unconfirmed services route to quotes. |
| 13 | Fleet/specialty enquiries | Demo | Custom quotation form and photo consent; local record verified. |
| 14 | Vehicle photo attachments | Demo | Browser preview and opt-in synthetic upload to local store; no external analysis. Fleet upload exercised. |
| 15 | Authentic before/after slider | Blocked | No matching approved photographs supplied; no false comparison. |
| 16 | Real-work gallery | Blocked | Import manifest, filters/lightbox code; no authentic approved photo files, so populated gallery is not demonstrated. |
| 17 | Reviews | Partial | Actual profile links and labelled reference figures only; original review excerpts/current statistics not verified. |
| 18 | Gift certificates | Demo | Dedicated gift enquiry form tested; availability/amount/terms unconfirmed, no purchase. |
| 19 | Krown products | Partial | Reference categories and enquiry links; original product photos, SKUs and inventory unavailable. |
| 20 | FAQ and contact | Demo | FAQ accordions, address, reported hours, directions and synthetic contact form. No actual call/email action. |
| 21 | Natural SAM AI conversations | Partial | Deterministic multi-turn examples (greeting, vehicle inference, context, quote, date, contact) tested. No real LLM; arbitrary paraphrases and multi-intent understanding not guaranteed. |
| 22 | Service recommendations | Demo | Service-finder goals and grounded catalogue response; local rule-based guidance. |
| 23 | Accurate sample quotations | Demo | Pickup $179.95 before HST, shared catalogue; tested in API/browser. |
| 24 | Conversational appointment requests | Demo | Chat collects synthetic contact, vehicle and available time, reviews consent, and confirms an eligible local reservation; repeated confirmation is idempotent. |
| 25 | Preserved conversation context | Demo | Draft/history survive mode changes and dedicated page navigation in same test session. |
| 26 | Dedicated Voice AI interface | Demo | Separate disconnected Voice tab and clearly labelled illustrative transcript; native calls not connected. |
| 27 | GoHighLevel Voice AI preparation | Partial | Native widget slot, config and instructions; actual agent and widget need account approval/test. |
| 28 | Human assistance escalation | Demo | Local response links to actual contact details; live transfer not available. |
| 29 | Restricted owner dashboard | Demo | Password/session authentication, unauthorized API denied; local owner workflow tested. |
| 30 | Booking records update automatically | Partial | Local confirmed reservation appears without approval; owner polling and reload verified; separate simultaneous-tab refresh not independently tested. |
| 31 | Customer and enquiry records | Demo | Synthetic booking, fleet, gift, contact records; search/status filters, owner detail. |
| 32 | Sample calendar | Partial | Month/day/slot picker uses shared local reservations, capacity checks and reschedule/cancel; actual HighLevel availability not connected. |
| 33 | AI conversation history | Partial | Shared browser session transcript and owner saved booking outcome summary, not complete server-side conversation logs. |
| 34 | Voice call demonstration logs | Partial | Labelled illustrative inbound example, not live call records or recordings. |
| 35 | Business analytics | Partial | Metrics derived from local synthetic records (enquiry count, after-hours, sample value, workflow counts). Full reporting/time-saved analytics and real AI volume are not implemented. |
| 36 | Appointment confirmation workflow | Demo | Eligible sample appointment automatically confirmed; simulated transactional confirmation and owner notification recorded, sent:false. |
| 37 | Day-before reminder workflow | Demo | Automatic simulated transactional reminder when due on dashboard read or workflow date preview; stale reminders superseded on changes. No live scheduler. |
| 38 | Vehicle-ready notification | Demo | Owner marks sample ready; draft created, no communication. |
| 39 | Review request workflow | Demo | Completion creates neutral review request; no selective review gating or messages. |
| 40 | Annual Krown Club reminders | Demo | Separate annual opt-in, sample completed date + 11 months, due draft deduplication; seeded test record. |
| 41 | One-tap rebooking | Demo | Draft has prefilled relative booking URL; vehicle/year/make/model/service context; not a confirmed booking. |
| 42 | Marketing draft approval | Demo | Editable, rejectable, approval-gated simulated delivery; API verifies explicit approval. |
| 43 | GoHighLevel integration configuration | Partial | Native Services booking-link adapter, env/config templates, approval gate, resource and notification setup guide; mock tested only. No live API/agent/calendar/webhook validation. |
| 44 | Protected review deployment | Blocked | Local-only review, owner login and remote-preview credential gate. No hosted link; Netlify hosting/storage/auth need authorized infrastructure. |

## 18 acceptance scenarios

The following combines server API/unit tests and rendered browser tests. These results apply to the local demonstration, not live HighLevel.

| Test | Scenario | Result and scope |
|---:|---|---|
| 1 | Change calculator vehicle price | Pass, browser. |
| 2 | Age/parking/winter exposure | Pass, exhaustive unit scoring plus direct year UI. |
| 3 | Calculator to booking | Pass, browser with actual query and saved reservation. |
| 4 | Change pricing vehicle/all sizes | Pass, browser. |
| 5 | Ask pickup Krown quotation | Pass, browser/API. |
| 6 | Complete conversation booking | Pass, browser/API, idempotent local record and owner display. |
| 7 | Standard booking | Pass, browser/API. |
| 8 | Fleet photo quotation | Pass, browser/API, explicit consent required. |
| 9 | Day-before reminder | Pass, API, automatic simulated-only status for eligible bookings. |
| 10 | Mark vehicle ready | Pass, API/browser, draft created. |
| 11 | Complete appointment/review draft | Pass, API/browser. |
| 12 | Annual reminder/rebook | Pass, API/browser link; actual booking prefill verified for calculator and shared query handling. |
| 13 | Disconnected Voice tab | Pass, browser. |
| 14 | Gift certificate enquiry | Pass, dedicated form/browser and local API. |
| 15 | Direct routes and refresh | Pass for 23 local HTTP routes and reconstructed browser page loads. Native browser navigation/refresh transport is blocked here. |
| 16 | Core mobile journeys | Pass, rendered Chromium tests at 390px; not a physical-device/Safari test. |
| 17 | Unapproved promotions inactive | Pass, catalogue unit/API test; no active offer published. |
| 18 | No actual SMS/email/calendar/call actions | Pass, demo CSP and permissions policy, blocked webhooks/connected startup, mock adapter, local lifecycle endpoints. No external requests used. |

## V6 acceptance checklist (latest 14 scenarios)

| Test | Scenario | Result and scope |
|---:|---|---|
| 1 | Primary booking CTA on homepage | Pass: rendered homepage and route. |
| 2 | Pickup Krown to appointment selection | Pass: three-stage checkout in browser. |
| 3 | Calculator prefill | Pass: vehicle, year and service passed to checkout on mobile. |
| 4 | Pricing prefill | Pass: correct vehicle/service link and checkout context. |
| 5 | Automatic owner schedule entry | Pass: persisted confirmed demo record, no approval. |
| 6 | Automatic confirmation | Pass: local simulated confirmation and owner event, sent:false. |
| 7 | Reschedule updates reservation | Pass: token-protected change and slot revalidation. |
| 8 | Cancel releases capacity | Pass: reservation removed from shared availability. |
| 9 | Conflicting real HighLevel bookings | Blocked: no authorized account or configured shared resources. Local concurrent overlapping booking test passed; this is not proof of HighLevel capacity. |
| 10 | Unapproved/complex services quote-only | Pass: centralized eligibility and backend rejection. |
| 11 | Mobile booking bar and assistant | Pass: modes and coordination at 390, 768 and 1440 px. |
| 12 | Dynamic pricing | Pass: centralized matrix, selection, comparison, filters and action links. |
| 13 | Responsive footer and contact links | Pass: rendered mobile/desktop, tel/mailto/directions href checks. No real communication was initiated. |
| 14 | No live actions or paid integration | Pass: local records only, connected mode blocked; no live messages, calls or provider reservations triggered. Contact links are intentional user-initiated handoffs. |

## Final evidence

- `docs/qa-results.txt`: 18 passing server test groups, including 3,456 calculator combinations and local overlap/idempotency/management-token tests.
- `docs/rendered-test-log.txt` and `docs/rendered-results.json`: 207 route/viewport checks, no detected page JavaScript errors, core customer and owner scenarios passed.
- `previews/`: actual rendered application screenshots. Chromium uses a test-only HTTP/API bridge because direct localhost browser navigation is blocked in this environment. Hosted browser, Safari, screen-reader, physical-device and real-provider tests remain outstanding.
- `docs/HIGHLEVEL-SERVICES.md`: production configuration and approval checklist, supported native booking-link approach and conflict-safe resource plan.

No new authentic photo/review verification or protected hosted deployment is claimed. The review remains local and synthetic. Krown is the sole instant-bookable demo service; no service is approved for production instant booking.

## V11 superseding Conversation AI integration audit
- Default website now uses official native Text widget `6b13108cdf6f590bd0c9ddab` on explicit interaction; local simulated chat and its composer removed. Historical rule-based backend only available to explicitly enabled isolated regression mode. Google scheduling and existing Voice widget are unchanged. Owner dashboard receives no text integration.
- 41 automated test groups pass. 18 offline host layout checks (homepage and Text at nine widths), two public API contract fixture checks (390/1440), six Voice/booking host checks (390/768/1440), and two offline browser CSP checks pass. These are NOT successful HighLevel conversations. Live widget rendering, actual agent routing, response accuracy and native mobile interaction remain pending connected verification. See `docs/TEXT-AI-PREVIEW.md` and `docs/v11-*.txt` for current evidence.
- Branded launcher hands off to native sticky launcher; no custom message rendering or unsupported provider DOM manipulation. Native widget builder placement/style and bot routing require account verification. Prior audit statements about rule-based assistant apply only to archived versions, not V11's normal preview.
