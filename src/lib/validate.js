/** Normalises Indian mobile numbers: strips spaces, dashes, +91 or a leading 0. */
export function normalisePhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export function isMobile(raw) {
  return /^[6-9]\d{9}$/.test(normalisePhone(raw));
}

/** Returns a map of field -> error key; empty when the form is valid. */
export function validateCustomer(form, { areaIds, dates, slotIds }) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'errName';
  if (!isMobile(form.phone)) errors.phone = 'errPhone';
  if (form.address.trim().length < 10) errors.address = 'errAddress';
  if (!areaIds.includes(form.area)) errors.area = 'errArea';
  if (!dates.includes(form.date)) errors.date = 'errDate';
  if (!slotIds.includes(form.slot)) errors.slot = 'errSlot';
  if (!['cash', 'upi'].includes(form.payment)) errors.payment = 'errPayment';
  return errors;
}

export const EVENT_TYPES = ['wedding', 'birthday', 'family', 'religious', 'other'];
export const BIRD_CHOICES = ['gavran', 'kadaknath', 'any'];

/** Validates the event enquiry form; dates are YYYY-MM-DD strings compared within range. */
export function validateEnquiry(form, { serviceIds, minDate, maxDate }) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'errName';
  if (!isMobile(form.phone)) errors.phone = 'errPhone';
  if (!EVENT_TYPES.includes(form.eventType)) errors.eventType = 'errEventType';
  if (!form.date || form.date < minDate || form.date > maxDate) errors.date = 'errEventDate';
  const guests = Number(form.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 5000) errors.guests = 'errGuests';
  if (!form.services.some((id) => serviceIds.includes(id))) errors.services = 'errServices';
  if (!BIRD_CHOICES.includes(form.bird)) errors.bird = 'errBird';
  if (form.venue.trim().length < 5) errors.venue = 'errVenue';
  return errors;
}
