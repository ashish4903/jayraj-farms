import { toISODate } from './delivery.js';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function isISODate(value) {
  return typeof value === 'string' && ISO.test(value);
}

export function addDays(now, days) {
  return toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

/**
 * Festivals open for pre-booking: dated, not yet past, still before their
 * book-by date and within the horizon. Entries without a date are ignored.
 */
export function upcomingFestivals(festivals, now, horizonDays = 90) {
  const today = toISODate(now);
  const last = addDays(now, horizonDays);
  return festivals
    .filter((f) => isISODate(f.date) && f.date >= today && f.date <= last)
    .filter((f) => !f.bookBy || f.bookBy >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Notices whose from/to window includes today (an empty bound is open-ended). */
export function activeNotices(notices, now) {
  const today = toISODate(now);
  return notices.filter((n) => (!n.from || n.from <= today) && (!n.to || n.to >= today));
}

/** Localised weekday name; `day` follows Date#getDay (0 = Sunday). */
export function weekdayName(day, locale) {
  const base = new Date(2026, 0, 4 + day); // 4 Jan 2026 is a Sunday
  return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(base);
}
