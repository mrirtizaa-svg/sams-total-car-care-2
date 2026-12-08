// Public Google appointment-schedule configuration. No API keys or booking API.
// Update GOOGLE_BOOKING_URL at runtime; no frontend rebuild is needed.
export const DEFAULT_GOOGLE_BOOKING_URL = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ26t2HxeMSsCR0612f0_kYIg8ZSkXMGFyLMxJwANxYQirKp4rXOO6w4RQBjWkkHGwwh2TgnkR7O?gv=true';
export function googleBookingUrl(env = process.env) {
  const value = env.GOOGLE_BOOKING_URL || DEFAULT_GOOGLE_BOOKING_URL;
  let url;
  try { url = new URL(value); } catch { throw Error('Invalid GOOGLE_BOOKING_URL'); }
  if (url.origin !== 'https://calendar.google.com' || url.username || url.password || url.hash ||
      !/^\/calendar\/appointments\/schedules\/[A-Za-z0-9_-]+\/?$/.test(url.pathname) ||
      url.searchParams.get('gv') !== 'true') throw Error('GOOGLE_BOOKING_URL must be an official Google Calendar inline schedule URL with gv=true');
  return url.href;
}
export const bookingWidgets = Object.freeze({
  krown: Object.freeze({ service: 'krown', name: 'Vehicle service booking',
    vehicleTypes: Object.freeze(['Car', 'SUV', 'Pickup']),
    url: DEFAULT_GOOGLE_BOOKING_URL, initialHeight: 850 }),
});
export function bookingPreviewMode(env = process.env) {
  const mode = env.BOOKING_PROVIDER || 'google';
  if (!['google', 'legacy-demo'].includes(mode)) throw Error('Invalid BOOKING_PROVIDER');
  if (mode === 'google') googleBookingUrl(env);
  return mode;
}
export function resolveBooking(params = new URLSearchParams(), env = process.env) {
  if (params.has('manage')) return { kind: 'manage' };
  const service = params.has('service') ? params.get('service') : 'krown';
  const vehicle = params.get('vehicle');
  const entry = Object.hasOwn(bookingWidgets, service) ? bookingWidgets[service] : null;
  if (!entry || params.getAll('service').length > 1 || params.getAll('vehicle').length > 1 ||
      (params.has('vehicle') && !entry.vehicleTypes.includes(vehicle)) ||
      (params.has('addon') && params.get('addon') !== '0')) return {kind:'quote', service};
  return {kind:'widget', widget:{...entry, url:googleBookingUrl(env)}, vehicle,
    year: /^\d{4}$/.test(params.get('year') || '') ? params.get('year') : null};
}
// Only the booking document may frame Google. No external script permission,
// parent-side requests, booking events, undocumented resize API or fake success.
export function bookingCsp(base, widget) {
  return base.replace("object-src 'none'", 'frame-src ' + new URL(widget.url).origin + "; object-src 'none'");
}
