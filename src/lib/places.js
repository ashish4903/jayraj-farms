/** Village and PIN code lookup for the delivery checker. */

const DEVANAGARI_ZERO = 0x966;

/** Turns Devanagari digits (०-९) into 0-9. */
export function toLatinDigits(text) {
  return String(text ?? '').replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - DEVANAGARI_ZERO));
}

/**
 * Reduces a village name to a loose key so common spelling differences still match:
 * case, spaces and punctuation, nukta, long and short i/u, "w"/"v" and doubled letters.
 */
export function placeKey(text) {
  return toLatinDigits(text)
    .normalize('NFD')
    .toLowerCase()
    .replace(/\u093c/g, '') // nukta
    .replace(/\u0901/g, '\u0902') // chandrabindu -> anusvara
    .replace(/\u0940/g, '\u093f') // ी -> ि
    .replace(/\u0942/g, '\u0941') // ू -> ु
    .replace(/\u0908/g, '\u0907') // ई -> इ
    .replace(/\u090a/g, '\u0909') // ऊ -> उ
    .normalize('NFC')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/w/g, 'v')
    .replace(/[^a-z0-9\p{Script=Devanagari}]/gu, '')
    .replace(/(.)\1+/g, '$1');
}

/**
 * Looks up a village name or 6-digit PIN code in the delivery areas.
 * Returns { status: 'empty' | 'short' | 'pin' | 'notfound' } or { status: 'found', area, place }.
 */
export function findPlace(query, areas) {
  const raw = toLatinDigits(query).trim();
  if (!raw) return { status: 'empty' };
  const digits = raw.replace(/\s/g, '');
  if (/^\d+$/.test(digits)) {
    if (digits.length !== 6) return { status: 'pin' };
    const area = areas.find((a) => (a.pins || []).includes(digits));
    return area ? { status: 'found', area, place: digits } : { status: 'notfound' };
  }
  const key = placeKey(raw);
  if (key.length < 2) return { status: 'short' };
  const entries = areas.flatMap((area) =>
    (area.places || []).map((place) => ({ area, place, key: placeKey(place) })),
  );
  const hit =
    entries.find((e) => e.key === key) ||
    (key.length >= 3 ? entries.find((e) => e.key.startsWith(key)) : undefined);
  return hit ? { status: 'found', area: hit.area, place: hit.place } : { status: 'notfound' };
}
