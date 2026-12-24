const LOCALES = { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' };

export function locale(lang) {
  return LOCALES[lang] || LOCALES.en;
}

export function formatPrice(amount, lang) {
  return new Intl.NumberFormat(locale(lang), {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n, lang) {
  return new Intl.NumberFormat(locale(lang)).format(n);
}

/** Formats a YYYY-MM-DD string as a readable local date, e.g. "Mon, 21 Dec". */
export function formatDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(y, m - 1, d));
}
