import business from '../content/business.json';
import products from '../content/products.json';
import categories from '../content/categories.json';
import areas from '../content/areas.json';
import faq from '../content/faq.json';
import services from '../content/services.json';
import festivals from '../content/festivals.json';
import notices from '../content/notices.json';
import chicks from '../content/chicks.json';
import breeds from '../content/breeds.json';
import recipes from '../content/recipes.json';
import gallery from '../content/gallery.json';
import { UPI_ID } from './upi.js';
import { placeKey } from './places.js';

export {
  business,
  products,
  categories,
  areas,
  faq,
  services,
  festivals,
  notices,
  chicks,
  breeds,
  recipes,
  gallery,
};

const LANGS = ['mr', 'hi', 'en'];
const STOCK = ['available', 'limited', 'soldout'];

function bilingual(value, where, problems) {
  for (const l of LANGS) {
    if (typeof value?.[l] !== 'string' || !value[l].trim()) {
      problems.push(`${where}: missing "${l}" text`);
    }
  }
}

/** Checks the editable content files; returns a list of human-readable problems. */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const optionalDate = (v) => v === '' || v === undefined || ISO_DATE.test(v);

export function checkContent(
  data = {
    business,
    products,
    categories,
    areas,
    faq,
    services,
    festivals,
    notices,
    chicks,
    breeds,
    recipes,
    gallery,
  },
) {
  const problems = [];
  const b = data.business;
  bilingual(b.name, 'business.name', problems);
  bilingual(b.tagline, 'business.tagline', problems);
  bilingual(b.address, 'business.address', problems);
  bilingual(b.hours, 'business.hours', problems);
  if (!/^91[6-9]\d{9}$/.test(String(b.whatsapp))) {
    problems.push('business.whatsapp: must be 91 followed by a 10-digit mobile number');
  }
  if (!(b.leadHours >= 0 && b.leadHours <= 24)) {
    problems.push('business.leadHours: must be between 0 and 24 hours');
  }
  bilingual(b.owner, 'business.owner', problems);
  if (!/^https:\/\/[^/\s]+\/?$/.test(String(b.siteUrl || ''))) {
    problems.push('business.siteUrl: use the site address, e.g. https://example.com');
  }
  for (const key of ['reviewUrl', 'profileUrl']) {
    const url = b.google?.[key] ?? '';
    if (url && !/^https:\/\/\S+$/.test(url)) {
      problems.push(`business.google.${key}: use a full https:// link or leave it empty`);
    }
  }
  const upi = b.upi || {};
  if (upi.id && !UPI_ID.test(upi.id)) {
    problems.push('business.upi.id: use a UPI ID like name@bank, or leave it empty');
  }
  if (upi.id && !upi.payeeName?.trim()) {
    problems.push('business.upi.payeeName: add the name shown in the UPI app');
  }
  for (const network of ['facebook', 'instagram']) {
    const url = b.social?.[network] ?? '';
    if (url && !/^https:\/\/\S+$/.test(url)) {
      problems.push(`business.social.${network}: use a full https:// link or leave it empty`);
    }
  }
  if (!Array.isArray(b.slots) || b.slots.length === 0) problems.push('business.slots: add a slot');
  (b.slots || []).forEach((s, i) => {
    bilingual(s.label, `business.slots[${i}].label`, problems);
    if (!(s.start >= 0 && s.end <= 24 && s.start < s.end)) {
      problems.push(`business.slots[${i}]: start and end must be hours with start before end`);
    }
  });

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
  const seenPlaces = new Set();
  const seenPins = new Set();
  for (const a of data.areas) {
    if (areaIds.has(a.id)) problems.push(`area ${a.id}: duplicate id`);
    areaIds.add(a.id);
    bilingual(a.name, `area ${a.id}.name`, problems);
    if (!(a.fee >= 0)) problems.push(`area ${a.id}: fee must be 0 or more`);
    if (!(a.minOrder >= 0)) problems.push(`area ${a.id}: minOrder must be 0 or more`);
    for (const place of a.places || []) {
      const key = typeof place === 'string' ? placeKey(place) : '';
      if (!key) problems.push(`area ${a.id}: places must be village names`);
      else if (seenPlaces.has(key)) problems.push(`area ${a.id}: "${place}" is listed twice`);
      seenPlaces.add(key);
    }
    for (const pin of a.pins || []) {
      if (!/^\d{6}$/.test(String(pin)))
        problems.push(`area ${a.id}: PIN "${pin}" must be 6 digits`);
      else if (seenPins.has(pin)) problems.push(`area ${a.id}: PIN ${pin} is listed twice`);
      seenPins.add(pin);
    }
  }
  const serviceIds = new Set();
  for (const sv of data.services || []) {
    if (serviceIds.has(sv.id)) problems.push(`service ${sv.id}: duplicate id`);
    serviceIds.add(sv.id);
    bilingual(sv.name, `service ${sv.id}.name`, problems);
    bilingual(sv.desc, `service ${sv.id}.desc`, problems);
  }
  for (const fe of data.festivals || []) {
    bilingual(fe.name, `festival ${fe.id}.name`, problems);
    bilingual(fe.note, `festival ${fe.id}.note`, problems);
    if (!optionalDate(fe.date) || !optionalDate(fe.bookBy)) {
      problems.push(`festival ${fe.id}: dates must look like 2027-08-01 or be empty`);
    }
    if (fe.date && fe.bookBy && fe.bookBy > fe.date) {
      problems.push(`festival ${fe.id}: bookBy must be on or before the festival date`);
    }
  }
  for (const n of data.notices || []) {
    bilingual(n.text, `notice ${n.id}.text`, problems);
    if (!optionalDate(n.from) || !optionalDate(n.to)) {
      problems.push(`notice ${n.id}: from/to must look like 2027-08-01 or be empty`);
    }
  }
  const chickIds = new Set();
  for (const c of data.chicks || []) {
    if (chickIds.has(c.id)) problems.push(`chick item ${c.id}: duplicate id`);
    chickIds.add(c.id);
    bilingual(c.name, `chick item ${c.id}.name`, problems);
    bilingual(c.desc, `chick item ${c.id}.desc`, problems);
  }
  for (const br of data.breeds || []) {
    for (const field of ['name', 'raising', 'texture', 'cooking', 'flavour', 'price', 'bestFor']) {
      bilingual(br[field], `breed ${br.id}.${field}`, problems);
    }
  }
  const productById = new Map(data.products.map((p) => [p.id, p]));
  const recipeIds = new Set();
  for (const r of data.recipes || []) {
    if (recipeIds.has(r.id)) problems.push(`recipe ${r.id}: duplicate id`);
    recipeIds.add(r.id);
    if (!/^[a-z0-9-]+$/.test(r.id)) problems.push(`recipe ${r.id}: id may only use a-z, 0-9 and -`);
    bilingual(r.name, `recipe ${r.id}.name`, problems);
    bilingual(r.intro, `recipe ${r.id}.intro`, problems);
    if (!(r.minutes > 0) || !(r.serves > 0)) {
      problems.push(`recipe ${r.id}: minutes and serves must be above 0`);
    }
    const product = productById.get(r.product);
    if (!product?.variants.some((v) => v.id === r.variant)) {
      problems.push(`recipe ${r.id}: product "${r.product}" with size "${r.variant}" not found`);
    }
    for (const list of ['ingredients', 'steps']) {
      const lengths = LANGS.map((l) => (Array.isArray(r[list]?.[l]) ? r[list][l].length : 0));
      if (lengths.some((n) => n === 0) || new Set(lengths).size > 1) {
        problems.push(`recipe ${r.id}.${list}: needs the same number of lines in every language`);
      }
    }
  }
  for (const g of data.gallery || []) {
    if (!/^photos\/[\w.-]+\.(jpe?g|png|webp)$/i.test(g.file || '')) {
      problems.push(`gallery ${g.file}: file must look like photos/name.jpg`);
    }
    bilingual(g.alt, `gallery ${g.file}.alt`, problems);
  }
  data.faq.forEach((f) => {
    bilingual(f.q, `faq ${f.id}.q`, problems);
    bilingual(f.a, `faq ${f.id}.a`, problems);
  });
  return problems;
}
