import business from '../content/business.json';
import products from '../content/products.json';
import categories from '../content/categories.json';
import areas from '../content/areas.json';
import faq from '../content/faq.json';

export { business, products, categories, areas, faq };

const LANGS = ['mr', 'en'];
const STOCK = ['available', 'limited', 'soldout'];

function bilingual(value, where, problems) {
  for (const l of LANGS) {
    if (typeof value?.[l] !== 'string' || !value[l].trim()) {
      problems.push(`${where}: missing "${l}" text`);
    }
  }
}

/** Checks the editable content files; returns a list of human-readable problems. */
export function checkContent(data = { business, products, categories, areas, faq }) {
  const problems = [];
  const b = data.business;
  bilingual(b.name, 'business.name', problems);
  bilingual(b.tagline, 'business.tagline', problems);
  bilingual(b.address, 'business.address', problems);
  bilingual(b.hours, 'business.hours', problems);
  if (!/^91[6-9]\d{9}$/.test(String(b.whatsapp))) {
    problems.push('business.whatsapp: must be 91 followed by a 10-digit mobile number');
  }
  if (!Number.isInteger(b.cutoffHour) || b.cutoffHour < 0 || b.cutoffHour > 23) {
    problems.push('business.cutoffHour: must be an hour from 0 to 23');
  }
  if (!Array.isArray(b.slots) || b.slots.length === 0) problems.push('business.slots: add a slot');
  (b.slots || []).forEach((s, i) => bilingual(s.label, `business.slots[${i}].label`, problems));

  const catIds = new Set(data.categories.map((c) => c.id));
  data.categories.forEach((c) => {
    bilingual(c.name, `category ${c.id}.name`, problems);
    bilingual(c.blurb, `category ${c.id}.blurb`, problems);
  });

  const ids = new Set();
  for (const p of data.products) {
    const where = `product ${p.id}`;
    if (ids.has(p.id)) problems.push(`${where}: duplicate id`);
    ids.add(p.id);
    if (!catIds.has(p.category)) problems.push(`${where}: unknown category "${p.category}"`);
    if (!STOCK.includes(p.stock))
      problems.push(`${where}: stock must be one of ${STOCK.join(', ')}`);
    bilingual(p.name, `${where}.name`, problems);
    bilingual(p.desc, `${where}.desc`, problems);
    if (!p.variants?.length) problems.push(`${where}: needs at least one variant`);
    const vids = new Set();
    for (const v of p.variants || []) {
      if (vids.has(v.id)) problems.push(`${where}: duplicate variant "${v.id}"`);
      vids.add(v.id);
      bilingual(v.label, `${where} variant ${v.id}`, problems);
      if (!(Number.isFinite(v.price) && v.price > 0)) {
        problems.push(`${where} variant ${v.id}: price must be above 0`);
      }
    }
  }

  const areaIds = new Set();
  for (const a of data.areas) {
    if (areaIds.has(a.id)) problems.push(`area ${a.id}: duplicate id`);
    areaIds.add(a.id);
    bilingual(a.name, `area ${a.id}.name`, problems);
    if (!(a.fee >= 0)) problems.push(`area ${a.id}: fee must be 0 or more`);
    if (!(a.minOrder >= 0)) problems.push(`area ${a.id}: minOrder must be 0 or more`);
  }
  data.faq.forEach((f) => {
    bilingual(f.q, `faq ${f.id}.q`, problems);
    bilingual(f.a, `faq ${f.id}.a`, problems);
  });
  return problems;
}
