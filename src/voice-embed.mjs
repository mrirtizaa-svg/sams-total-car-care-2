// Public widget identifier supplied for private review. No private credentials.
export const VOICE_WIDGET_ID = '6b12fd4845b782e2193241d9';
export const VOICE_LOADER = 'https://widgets.leadconnectorhq.com/loader.js';
export const VOICE_RESOURCES = 'https://widgets.leadconnectorhq.com/chat-widget/loader.js';
export const VOICE_AGENT_NAME = 'SAM — AI Receptionist — DEMO';

export function voicePreviewEnabled(env = process.env) {
  return env.GHL_VOICE_PREVIEW_ENABLED !== 'false';
}
export function voicePreviewActive(path, params, enabled = voicePreviewEnabled()) {
  return enabled && path === '/sam-ai' && params.get('mode') === 'voice' && params.getAll('mode').length === 1;
}
export function voiceScript() {
  // HighLevel's documented inline embed code. Placement is configured in the widget builder.
  return `<script id="sam-voice-provider" src="${VOICE_LOADER}" data-resources-url="${VOICE_RESOURCES}" data-widget-id="${VOICE_WIDGET_ID}" defer></script>`;
}
// Only the dedicated voice document receives these exceptions. The actual vendor
// runtime has not been fetched in this environment. HTTPS/WSS connection access
// allows provider signaling endpoints that may be selected dynamically. No eval
// or arbitrary external script origins; revisit the policy after real browser QA.
const vendor = 'https://*.leadconnectorhq.com https://*.gohighlevel.com https://*.msgsndr.com';
const captcha = 'https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://recaptcha.google.com';
// Bunny serves both CSS and font files from fonts.bunny.net. The existing
// Google stylesheet origin uses fonts.gstatic.com for its font files.
const fontStyles = 'https://fonts.googleapis.com https://fonts.bunny.net';
const fontFiles = 'https://fonts.gstatic.com https://fonts.bunny.net';
export function voiceHeaders(base) {
  return {
    'Content-Security-Policy': base
      .replace("script-src 'self'", `script-src 'self' ${vendor} ${captcha}`)
      .replace("style-src 'self' 'unsafe-inline'", `style-src 'self' 'unsafe-inline' ${vendor} ${fontStyles}`)
      .replace("img-src 'self' blob: data:", "img-src 'self' blob: data: https:")
      .replace("connect-src 'self'", "connect-src 'self' https: wss:")
      .replace("object-src 'none'", `font-src 'self' data: ${fontFiles}; media-src 'self' blob: https:; worker-src 'self' blob:; frame-src ${vendor} ${captcha}; object-src 'none'`),
    'Permissions-Policy': 'microphone=(self "https://widgets.leadconnectorhq.com" "https://*.leadconnectorhq.com" "https://*.gohighlevel.com" "https://*.msgsndr.com"), camera=(), geolocation=()',
  };
}
