# SAM'S Total Car Care — V11 native Conversation AI private review

This is a focused update to V10. Existing 23 routes, hero, navigation, calculator, pricing, Google Calendar, contact/enquiry forms, owner demonstration, Voice AI and its microphone diagnostics remain in place. No deployment has been performed. The separate larger redesign brief is not implemented here because the direct request explicitly preserves unrelated sections.

## Run locally

Node.js 22 or newer; no additional npm dependency or API key is needed.

```sh
npm start
```

- Homepage: http://127.0.0.1:3000/
- Text and Voice hub: http://127.0.0.1:3000/sam-ai
- Voice only: http://127.0.0.1:3000/sam-ai?mode=voice
- Google Calendar: http://127.0.0.1:3000/booking
- Synthetic owner workspace: http://127.0.0.1:3000/demo/owner (local-only default password: sams-review-demo)

Open the existing branded Ask SAM AI launcher or the Text tab's Open SAM chat button. The actual native text widget loads on explicit interaction. The custom launcher hands off to the provider and is removed, so the native sticky launcher can own the conversation window, including close/minimize and mobile behavior. The main navigation still opens the dedicated Text/Voice hub; other simple Ask SAM AI links open chat on the current page. Calculator/pricing contextual links remain internal and show a copyable nonpersonal context summary on the hub, not an automatically sent message. Voice is isolated on its own full-page route, so the widgets never share a document. The old local simulated response endpoint returns 410 in the default preview; local booking writes remain disabled.

## Configuration

Public widget ID and official loader URLs: `src/text-embed.mjs`. Voice configuration is unchanged in `src/voice-embed.mjs`. Google calendar URL remains in `src/booking-embed.mjs` (runtime override `GOOGLE_BOOKING_URL`). See `.env.example`. To use a custom `.env`, run `node --env-file=.env server.mjs`.

- `GHL_TEXT_PREVIEW_ENABLED=false` disables text widget loading (no simulated fallback).
- `GHL_VOICE_PREVIEW_ENABLED=false` disables Voice preview.
- Default `BOOKING_PROVIDER=google`. Do not use the archived `legacy-demo` mode for customer review. The old text engine remains in server code solely for historical regression tests, requiring BOTH `BOOKING_PROVIDER=legacy-demo` and `SAM_LEGACY_TEXT_TESTS=true`.
- Server listens on loopback by default. Non-loopback preview requires separate Basic Auth credentials and owner password, and a TLS proxy. Do not publish or make a static deployment using this local server package; preserve existing Netlify production and review its actual source/configuration before deploying an authorized build.

## Private test precautions

The native widgets are real external services. Loading one does not establish a successful AI conversation. Any message sent can create HighLevel records, trigger configured actions or incur usage. Do not enter real customer data, send messages until reviewer confirms test-only workflow routing, submit an appointment, or initiate a call without authorization. No API credentials or other client data are included. No provider account settings were changed. Live chat appearance, bot routing, native mobile panel size and actual responses are controlled by HighLevel and require connected-browser testing.

## Test evidence

`npm test` (41 tests). `python tests/text_rendered.py` (offline Chromium host checks on nine widths; public API contract fixture on desktop/mobile; Voice and booking host checks). `python tests/text_csp_browser.py` (offline CSP enforcement). Python browser checks require Playwright and Chromium, and are not required to run the site. These browser checks use actual local page markup with all external requests intercepted; no HighLevel UI, AI responses, microphone call or Google calendar content is fabricated or claimed verified. Results in `docs/v11-test-results.txt`, `docs/v11-rendered-log.txt`, `docs/v11-csp-log.txt`. Earlier screenshots and documentation are retained as historical reference, not current provider verification.

Read [TEXT-AI-PREVIEW.md](docs/TEXT-AI-PREVIEW.md) for setup, acceptance and troubleshooting. The prior Voice and Google integration guides still apply.
"# sams-total-car-care-2" 
