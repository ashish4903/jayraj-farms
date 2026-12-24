import { translate } from './i18n.js';
import { isMobile } from './validate.js';

/**
 * Builds a WhatsApp message for a request (egg plan, farmer enquiry, ...).
 * `rows` are [labelKey, value] pairs; empty values are skipped.
 */
export function buildRequestMessage({ lang, greetingKey, refId, rows, footerKey }) {
  const t = (key) => translate(lang, key);
  const out = [t(greetingKey), '', `*${t('msgRef')} ${refId}*`, ''];
  for (const [key, value] of rows) {
    if (value === undefined || value === null || String(value).trim() === '') continue;
    out.push(`${t(key)}: ${String(value).trim()}`);
  }
  if (footerKey) out.push('', `_${t(footerKey)}_`);
  return out.join('\n');
}

export const FREQUENCIES = ['weekly', 'fortnightly'];
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0];

export function validateEggPlan(
  form,
  { productIds, variantIds, slotIds, areaIds, minDate, maxDate },
) {
  const errors = {};
  if (!productIds.includes(form.product)) errors.product = 'errEggProduct';
  if (!variantIds.includes(form.variant)) errors.variant = 'errEggVariant';
  const qty = Number(form.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) errors.qty = 'errQty';
  if (!FREQUENCIES.includes(form.frequency)) errors.frequency = 'errFrequency';
  if (!WEEKDAYS.includes(Number(form.day)) || form.day === '') errors.day = 'errWeekday';
  if (!slotIds.includes(form.slot)) errors.slot = 'errSlot';
  if (!form.start || form.start < minDate || form.start > maxDate) errors.start = 'errStart';
  if (!areaIds.includes(form.area)) errors.area = 'errArea';
  if (form.name.trim().length < 2) errors.name = 'errName';
  if (!isMobile(form.phone)) errors.phone = 'errPhone';
  if (form.address.trim().length < 10) errors.address = 'errAddress';
  return errors;
}

export function validateFarmerEnquiry(form, { itemIds, minDate, maxDate }) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'errName';
  if (!isMobile(form.phone)) errors.phone = 'errPhone';
  if (!itemIds.includes(form.item)) errors.item = 'errChickItem';
  const qty = Number(form.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10000) errors.qty = 'errQty';
  if (!form.date || form.date < minDate || form.date > maxDate) errors.date = 'errNeededBy';
  if (form.village.trim().length < 2) errors.village = 'errVillage';
  return errors;
}
