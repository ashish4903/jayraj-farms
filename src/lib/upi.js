/** UPI payment details: ID check and the upi://pay link used by the QR code and the app button. */

// A UPI ID (VPA) looks like name@bank: letters, digits, dot, dash or underscore before the @.
export const UPI_ID = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,64}$/;

export function upiReady(upi) {
  return Boolean(upi?.id && UPI_ID.test(upi.id) && upi.payeeName?.trim());
}

/** Builds a upi://pay link. The amount is in rupees and is left out when it is not above 0. */
export function upiLink({ id, payeeName, amount, note }) {
  const parts = [
    ['pa', id],
    ['pn', payeeName.trim()],
  ];
  if (Number.isFinite(amount) && amount > 0) parts.push(['am', amount.toFixed(2)]);
  parts.push(['cu', 'INR']);
  if (note) parts.push(['tn', note]);
  return `upi://pay?${parts.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
}
