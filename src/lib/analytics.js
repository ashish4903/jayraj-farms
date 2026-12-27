/**
 * Visitor counts with Vercel Web Analytics (no cookies, no personal data).
 * Runs only in production builds on the live site address, so local previews and tests send nothing.
 */
import { parseHash } from './router.js';

export function shouldTrack({ prod, hostname, siteUrl }) {
  if (!prod || !siteUrl) return false;
  try {
    return new URL(siteUrl).hostname === hostname;
  } catch {
    return false;
  }
}

/** The page address to record: the hash route without any query (e.g. https://site/recipes). */
export function pageUrl(origin, hash) {
  const { path } = parseHash(hash);
  return `${origin}${path === '/' ? '/' : path}`;
}

export async function startAnalytics(win = window) {
  const { inject, pageview } = await import('@vercel/analytics');
  const current = () => pageUrl(win.location.origin, win.location.hash);
  // The site uses #/ routes, so page views are sent by hand on every route change.
  inject({
    mode: 'production',
    disableAutoTrack: true,
    beforeSend: (event) => ({ ...event, url: current() }),
  });
  const send = () => pageview({ path: parseHash(win.location.hash).path });
  send();
  win.addEventListener('hashchange', send);
}
