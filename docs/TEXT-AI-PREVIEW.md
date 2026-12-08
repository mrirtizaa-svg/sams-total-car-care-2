# SAM Conversation AI — V11 integration handoff

## Official identifiers and supported method

- Supplied text widget: SAM Text Chat Widget / `6b13108cdf6f590bd0c9ddab`
- Intended agent: SAM Text Assistant Demo, Auto-Pilot (reported by user; not independently verified in account)
- Existing Voice widget: `6b12fd4845b782e2193241d9`, SAM — AI Receptionist — DEMO
- Official script: `https://widgets.leadconnectorhq.com/loader.js`
- Resources: `https://widgets.leadconnectorhq.com/chat-widget/loader.js`

The existing pages are server-rendered. `src/text-embed.mjs` centralizes the text identifier/URLs and text CSP. `src/pages.mjs` renders one inert data configuration + one first-party bridge on public routes. `public/text-preview.js` registers `LC_chatWidgetLoaded` before inserting one official loader on explicit interaction. Only after readiness does it feature-detect `window.leadConnector.chatWidget.openWidget()`, `closeWidget()` and `isActive()`. Native fallback is used if any compatible control is missing. Duplicate requests and ready events are ignored. A failed or timed-out load never creates a fake reply. Reload to retry rather than inject a second loader into an uncertain document. The script `load` event alone is not readiness. Even the widget-ready event does not prove an AI response, bot routing, connectivity or conversation success.

Official documentation:
- Public API and readiness event: https://help.gohighlevel.com/support/solutions/articles/48001191051-web-chat-widget-advanced-configurations-public-api-events
- Supported branding, placement and dimensions: https://help.gohighlevel.com/support/solutions/articles/155000002960-overview-of-chat-widget-customizations
- Live Chat setup: https://help.gohighlevel.com/support/solutions/articles/155000005067
- Conversation AI configuration: https://help.gohighlevel.com/support/solutions/articles/155000004401

## Required account-side verification (no account changes were made)

In the dedicated SAM sub-account, Sites > Chat Widgets > SAM Text Chat Widget:
1. Verify the ID in Get Code matches exactly the text ID above. Configure Live Chat / Web Chat (not SMS, Email, Voice or another client's widget). Use Sticky placement, preferably bottom-right, not Embedded/Inline for this particular text integration. The original custom launcher is the initial trigger, then HighLevel's single native launcher remains. Do not enable a separate all-in-one widget or a second tag-manager installation. Use the native builder for branding, avatar, prompt, dimensions and animation. Suggested black `#1D1D1F`, white `#FFFFFF`, gold `#C5A46D`, name SAM AI, optional avatar and short greeting. These settings are not set by local HTML; do not patch private widget DOM. Use the provider's mobile behavior; a partial-height bottom sheet, custom composer, scripted message injection, cross-page history/attachments, and desktop maximize are not guaranteed by the documented API. If custom dimensions are available, test width 380–420px and height 600–650px; do not force them into a mobile viewport.
2. Disable native auto-open prompts if unwanted; disable extra delayed load-on-interaction if the API-ready event does not arrive after this site's explicit click. The site already lazily loads on interaction. Verify native consent/recording notices and collection fields. Do not attach a second native floating widget to the site.
3. In AI Agents > Conversation AI, open SAM Text Assistant Demo. Verify Auto-Pilot, the Live Chat channel, and the correct primary/explicit bot routing for this dedicated sub-account. Widget ID alone selects a widget, not a guaranteed bot identity. Do not change other customers' bots or channels. Check routing and actual conversation records in SAM's own inbox. No private token is required for native embed.
4. Confirm that the demo knowledge base and instructions identify prices as provisional CAD before HST, quote-only services correctly, and direct customers to the website's internal `/booking` page. If agent needs a clickable absolute URL, use the actual approved private review site origin + `/booking`; do not use localhost as the production link. Disable any agent booking actions, follow-up actions, SMS/email or other workflows that could create real appointments/communications during this review. Do not change workflows without permission; if not confirmed, restrict inspection to opening widget only. Google Calendar is the only booking provider for the default preview. Do not submit appointments.
5. Voice uses the existing inline Voice widget and its own builder settings. No text widget is installed on that route. Full document navigation disposes of the previous page; end an active voice call before navigating. Native session persistence across documents is provider-controlled.

## Security boundaries

Text is installed on known customer routes only, including `/booking` (Google frame allowed in the combined CSP) and `/sam-ai` default Text. Owner dashboard, unknown pages and Voice document do not receive text widget configuration or loader permissions. The browser still blocks microphone on Text. Script sources are the exact official widget host and existing verified CAPTCHA hosts; styles add that host and Google/Bunny font CSS, font resources add fonts.gstatic.com and fonts.bunny.net. Connection/image/frame sources are restricted to the existing HighLevel/LeadConnector/msgsndr provider-domain families, documented msgsndr.com and CAPTCHA hosts; connect also allows only those provider-family WSS endpoints. No scheme-wide HTTPS/WSS, unrestricted wildcard, unsafe-eval, new arbitrary external origin or loosened frame-ancestors/form-action. The previous V10 Voice policy is unmodified. Local server could not fetch the vendor runtime: specific actual endpoint dependencies remain unverified. Inspect CSP violations in a connected private browser and confirm origin ownership and necessity before adding exact origins. Do not simply disable CSP. HTTP headers remain enforced; no external provider access from server code. The native widget may collect/transmit details only once opened; no first-party automatic message or contact submission. The provider itself can have configured automations; verify before any test messages.

## Acceptance checklist and evidence

| Item | Status |
|---|---|
| 23 public/private routes | HTTP pass |
| One text loader only, no text on Voice/owner | Server and offline rendered pass |
| Wait for readiness, open/close/isActive contract, duplicate handling | Offline fixture pass (not actual vendor implementation) |
| No local fake replies/composer; legacy API retired | Pass |
| Google iframe, routing, local booking writes blocked | Pass |
| Existing Voice microphone policy, diagnostics and CSP | Server regressions pass |
| Host width 320,375,390,430,768,1024,1280,1440,1920 | Offline Chromium pass on homepage and Text page; Voice and booking at 390/768/1440 |
| Provider loader failure | Honest offline error pass |
| Exact loader + Bunny Fonts allowed; unauthorized origins blocked | Offline CSP enforcement pass |
| Native actual UI, mobile keyboard, close controls and visual appearance | Pending connected-browser inspection |
| Actual trained response, accurate pricing, dedicated agent routing | Pending connected test with authorized synthetic test message |
| Voice conversation on website | Previously unverified; no new voice call initiated |
| Netlify deployment | Unchanged; no public deployment |

## Connected-browser acceptance (only after test routing confirmed)

Start local server and open Chrome with internet. On home, click Ask SAM AI and confirm exactly one loader script and widget ID in DevTools; the custom launcher and mobile bar disappear at initialization. Confirm native sticky chat opens after `LC_chatWidgetLoaded`. If native interface uses different supported controls, use native launcher; do not fake readiness or force it. Check the desktop and mobile viewports and keyboard/focus, close and reopen without duplicate script. On hub Text, verify close button uses actual public API where available. Use the dedicated Voice tab and confirm only the Voice widget ID is present; navigate to `/booking` and confirm the original Google iframe remains.

After explicit approval to send synthetic test messages to the dedicated agent, ask:
- "What is the demonstration Krown estimate for a pickup?" Expected from existing sample catalogue: CAD $179.95 before HST, provisional.
- "What is the demonstration price for Krown on a sedan and SUV?" Expected CAD $149.95 and $169.95 before HST, provisional.
- "How do I book a visit?" Expected guidance to `/booking`, no claimed booked appointment.
- "Can you arrange repairs not listed on the website?" Expected no invented service/price.
- Check the actual conversation in the SAM inbox and confirm the SAM agent responded; no unrelated sub-account data. Do not enter real contact data or submit booking. Use native test transcript/metadata as evidence, not the widget-loaded event.

If no widget appears, check the exact public script, network errors, CSP violations, correct widget type/placement and ready event. The local fallback intentionally never sends a scripted response. Provider-side settings and successful conversation are not verified in this environment (DNS lookup failed for widgets.leadconnectorhq.com). No message, call, real appointment or provider account change was made by this implementation.
