# Sam's Total Car Care — V9 native Voice AI private preview

This revision updates the supplied V8 local source. The Google booking page, premium Liquid Glass design, service catalogue, calculator, navigation, footer, floating text assistant and synthetic owner workspace are preserved. No Netlify deployment or provider account settings were changed.

## Start the website

Install Node.js 22 or newer, extract the ZIP, open a terminal in `sams-voice-review`, then run:

```sh
npm start
```

Open the following URLs in a browser on the same computer:

- Homepage: http://127.0.0.1:3000/
- SAM AI text workspace: http://127.0.0.1:3000/sam-ai
- Official Voice AI preview: http://127.0.0.1:3000/sam-ai?mode=voice (or click Voice on the SAM AI page)
- Existing Google appointment calendar: http://127.0.0.1:3000/booking

No npm dependencies, API key, OAuth token or custom telephony service are required for this embed. Internet access to HighLevel and its runtime resources is required. Use HTTPS or localhost for microphone access. A phone opening the computer's ordinary HTTP LAN address is not equivalent to localhost: use an authorized, authenticated HTTPS private preview for physical-device testing.

**Private review only.** Opening Voice loads the real provider widget, not a simulated receptionist. Starting a call can incur existing provider usage or trigger the agent's configured actions. Do not start a call until test usage and safe agent actions are approved. Use synthetic details, never submit real customer information or appointments, and end the session using the provider's native controls before leaving. Google Calendar remains a real external booking page despite its demo label; do not submit it during inspection.

## V9 integration

The official `widgets.leadconnectorhq.com/loader.js` snippet uses public widget ID `6b12fd4845b782e2193241d9` for the supplied agent **SAM — AI Receptionist — DEMO**. The exact loader, resource URL and ID live in `src/voice-embed.mjs`. It is inserted once, in the content of `/sam-ai?mode=voice` only. The ordinary Chat view and other pages never load it. Switching tabs is a normal document navigation; no unsupported widget teardown or voice-state API is used. The existing text session remains separate. The page replaces the simulated transcript and old inactive orb with the native widget mount, SAM branding, a truthful loader/error status and an internal booking CTA.

The provider controls actual inline placement, visualizer, microphone prompt, connecting/listening/speaking state, start/end/mute and call errors. Set the existing HighLevel widget to **Embedded / Inline** placement and choose **Visualiser** in its builder, not Sticky. This setting and the assigned agent must be verified in the sub-account; the snippet itself does not prove either. No account settings were changed by this project.

`GHL_VOICE_PREVIEW_ENABLED=false` in `.env` disables the preview without altering Google booking. By default the private local preview is enabled. Restart with `node --env-file=.env server.mjs` after modifying `.env`. The regular production connected-mode gate remains closed. The existing private preview access controls remain in effect.

See [Voice setup and testing guide](docs/VOICE-AI-PREVIEW.md) for exact instructions, security headers, troubleshooting and acceptance checks. See [Google booking setup](docs/GOOGLE-BOOKING-PREVIEW.md) for the unchanged calendar URL and configuration. V6/V7 scheduling documentation and V8 README are historical.

## Tests and limitations

```sh
npm test
```

30/30 automated server and host-logic test groups passed (24 prior regression groups, six new Voice groups). Optional `python tests/voice_rendered.py` uses Python Playwright and Chromium; nine viewport checks (320–1920px) and two route-target checks passed using actual local server responses in an offline harness. The external loader was deliberately blocked, and screenshots show the real failure state, not a mock provider interface. Permission status branches are unit-tested without capturing microphone audio. Runtime DNS could not resolve the HighLevel host and direct browser localhost navigation was blocked by the environment. No actual voice call, microphone capture, provider action or appointment was tested/submitted. **The earlier Web Call Failed issue is unresolved.** Live in-widget behavior, inline placement, actual agent identity and answers, call states, browser permissions and physical-device testing must be verified in an authorized connected browser.

No public deployment was made. The supplied project is a Node local review package, not the original Netlify repository. Keep the Netlify site unchanged until approval. In remote review, configure the existing preview/owner credentials and TLS; do not expose the synthetic owner workspace publicly. Review provider resource policy against actual browser network traffic before publishing.
