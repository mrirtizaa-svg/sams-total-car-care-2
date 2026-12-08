// Public widget identity only. This value selects the supplied SAM widget, not a secret.
export const TEXT_WIDGET_ID = '6b13108cdf6f590bd0c9ddab';
export const TEXT_LOADER = 'https://widgets.leadconnectorhq.com/loader.js';
export const TEXT_RESOURCES = 'https://widgets.leadconnectorhq.com/chat-widget/loader.js';
export const TEXT_AGENT_NAME = 'SAM Text Assistant Demo';
export function textPreviewEnabled(env = process.env) {
  return env.GHL_TEXT_PREVIEW_ENABLED !== 'false';
}
// Use exact existing provider-family restrictions from Voice, not scheme-wide HTTPS/WSS.
// The external widget runtime cannot be fetched here: verify any additional endpoints
// from a connected private browser before adding them to this policy.
const vendor = ['https://*.leadconnectorhq.com','https://*.gohighlevel.com','https://*.msgsndr.com','https://msgsndr.com'];
const captcha = ['https://www.google.com','https://www.gstatic.com','https://www.recaptcha.net','https://recaptcha.google.com'];
const sockets = ['wss://*.leadconnectorhq.com','wss://*.gohighlevel.com','wss://*.msgsndr.com','wss://msgsndr.com'];
export function textCsp(base) {
  const policy = new Map(base.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{const [k,...v]=s.split(/\s+/);return [k,v]}));
  const add=(key,...values)=>policy.set(key,[...new Set([...(policy.get(key)||[]),...values])]);
  add('script-src','https://widgets.leadconnectorhq.com',...captcha);
  add('style-src','https://widgets.leadconnectorhq.com','https://fonts.googleapis.com','https://fonts.bunny.net');
  add('font-src',"'self'",'data:','https://fonts.gstatic.com','https://fonts.bunny.net');
  add('img-src',...vendor,...captcha);
  add('connect-src',...vendor,...sockets,...captcha);
  add('frame-src',...vendor,...captcha);
  add('worker-src',"'self'",'blob:');
  return [...policy].map(([key,values])=>[key,...values].join(' ')).join('; ');
}
