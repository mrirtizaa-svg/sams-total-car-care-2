# SAM'S Total Car Care — V10 Voice AI website fix

This is a targeted patch to the supplied V9 local project. It retains the exact HighLevel Voice AI widget, its Voice-only placement, the Google appointment iframe, all other routes and existing Liquid Glass design. No account settings, live workflow, customer record, appointment, call or production deployment were changed.

## Start the local preview

With Node.js 22 or newer installed, extract the ZIP, open a terminal in `sams-voice-fix-review` and run:

```sh
npm start
```

- Voice: http://127.0.0.1:3000/sam-ai?mode=voice
- Text assistant: http://127.0.0.1:3000/sam-ai
- Google booking: http://127.0.0.1:3000/booking
- Home: http://127.0.0.1:3000/

If an older version already uses port 3000, stop that server before starting V10. No additional npm dependencies or API credentials are required. Internet access to the provider is required for the native widget. Localhost or HTTPS is required for microphone access; HTTP on a phone's LAN connection is not equivalent to localhost. Preserve authenticated private-preview access and TLS for remote tests. Do not publish yet.

## Website-side changes

- Voice-only CSP permits the exact Bunny stylesheet origin `https://fonts.bunny.net`. Font resources are limited to self, data URLs, Bunny Fonts and Google's `https://fonts.gstatic.com`. This replaces the older broad `font-src https:` allowance. Other CSP directives and permission/security headers retain their V9 values. Other pages do not gain these exceptions.
- The native script is still emitted once per Voice document; the local status helper is idempotent and attaches native loader listeners before loading the provider. Diagnostics initialize after the document is parsed.
- Passive checks inspect secure context, browser microphone permission, policy, audio-input availability and WebRTC API presence. Device changes and returning to the page refresh the status. No device IDs are saved by this website.
- The optional **Microphone & connection help → Check microphone** button opens the current default input only after a deliberate click, with no `deviceId` constraint, recording, network transmission or peer connection. It stops all tracks immediately. Missing, stale, blocked, busy and interrupted input conditions have explicit guidance. End any active native call before running the check. This local diagnostic does not prove a call has connected.
- Native call states, call controls and errors remain controlled by HighLevel. No monkey-patching of provider storage, media APIs, WebRTC, CSSOM or widget DOM is used.
- The previous failure note now acknowledges the reported successful HighLevel builder test after audio settings were corrected. It is not treated as an ongoing proven provider outage. Website call verification is still pending; do not remove the verification notice until a real website call succeeds.

## Remaining account-side action

In the test sub-account, open **Sites → Chat Widgets → existing Voice AI widget → Chat Window → Button Text**, enter **Talk to SAM**, then save. Keep Embedded / Inline placement and the existing agent assignment. The host heading is already updated. The actual native CTA label is a provider setting, not a supported loader attribute. No authenticated account access was available to change it remotely. If saving the widget changes its Get Code snippet, update `src/voice-embed.mjs` with the new official code.

## Tests and outstanding verification

`npm test` passed 37/37 server and isolated logic groups. `python tests/voice_rendered.py` passed nine viewport checks and two route-target checks; `python tests/voice_csp_browser.py` passed the Voice and Home origin enforcement fixtures. Python browser scripts are optional and require Playwright and Chromium. Tests do not initiate provider calls or appointments, or capture physical microphone audio. Browser navigation to localhost and external host resolution are restricted in the implementation environment. The responsive screenshots show the blocked-loader test state, not a real provider UI.

No `@import` rules exist in first-party stylesheets. If the warning persists, inspect the DevTools source/stack; a constructable stylesheet can reject `@import` even when CSP permits the URL. Only the vendor can correct its internal stylesheet construction. Do not weaken CSP or suppress warnings to hide this issue.

See [V10 integration and connected-browser checklist](docs/VOICE-AI-PREVIEW.md) for exact steps, including the remaining WebRTC verification and button-label setting. See [Google booking setup](docs/GOOGLE-BOOKING-PREVIEW.md) for the unchanged appointment provider. Older guides and evidence are historical where they describe the V9 font policy or old failure status.

**Private review only:** Starting a native call can incur HighLevel usage or trigger configured actions. Use authorized synthetic tests, check the agent's actions first, and do not submit real appointments or customer information. No public deployment has been made. The existing Netlify deployment remains untouched; the original hosted repository was not provided.
