import { describe, expect, it } from 'vitest';
import { cartReducer, loadCart, saveCart, MAX_QTY } from './cart.js';
import { resolveLines, summarize } from './pricing.js';
import { bookableDates, eventDateRange, openSlotsToday, slotsFor, toISODate } from './delivery.js';
import { buildEnquiryMessage, buildOrderMessage, makeOrderId, whatsappUrl } from './whatsapp.js';
import { isMobile, normalisePhone, validateCustomer, validateEnquiry } from './validate.js';
import { formatDate, formatNumber, formatPrice } from './format.js';
import { parseHash, href } from './router.js';
import { translate } from './i18n.js';
import { checkContent, business, products, categories, areas, faq, services } from './content.js';
import { readJSON, writeJSON, remove } from './storage.js';

const catalogue = [
  {
    id: 'hen',
    stock: 'available',
    name: { mr: 'कोंबडी', en: 'Hen' },
    variants: [
      { id: 'a', label: { mr: '१ किलो', en: '1 kg' }, price: 500 },
      { id: 'b', label: { mr: '२ किलो', en: '2 kg' }, price: 800 },
    ],
  },
  {
    id: 'egg',
    stock: 'soldout',
    name: { mr: 'अंडी', en: 'Eggs' },
    variants: [{ id: '12', label: { mr: '१२', en: '12' }, price: 150 }],
  },
];

describe('cart reducer', () => {
  const add = (productId, variantId, qty = 1) => ({ type: 'add', productId, variantId, qty });

  it('adds new lines and merges repeats', () => {
    let s = cartReducer([], add('hen', 'a'));
    s = cartReducer(s, add('hen', 'a', 2));
    s = cartReducer(s, add('hen', 'b'));
    expect(s).toEqual([
      { productId: 'hen', variantId: 'a', qty: 3 },
      { productId: 'hen', variantId: 'b', qty: 1 },
    ]);
  });

  it('caps quantity and removes lines set to zero', () => {
    let s = cartReducer([], add('hen', 'a', 99));
    expect(s[0].qty).toBe(MAX_QTY);
    s = cartReducer(s, { type: 'set', productId: 'hen', variantId: 'a', qty: 4 });
    expect(s[0].qty).toBe(4);
    s = cartReducer(s, { type: 'set', productId: 'hen', variantId: 'a', qty: 0 });
    expect(s).toEqual([]);
  });

  it('removes, clears and ignores unknown actions', () => {
    const s = cartReducer([], add('hen', 'a'));
    expect(cartReducer(s, { type: 'remove', productId: 'hen', variantId: 'a' })).toEqual([]);
    expect(cartReducer(s, { type: 'clear' })).toEqual([]);
    expect(cartReducer(s, { type: 'nope' })).toBe(s);
  });

  it('persists and drops malformed saved items', () => {
    saveCart([{ productId: 'hen', variantId: 'a', qty: 2 }]);
    expect(loadCart()).toHaveLength(1);
    localStorage.setItem(
      'jf-cart',
      JSON.stringify([{ productId: 1 }, null, { productId: 'x', variantId: 'y', qty: 0 }]),
    );
    expect(loadCart()).toEqual([]);
    localStorage.setItem('jf-cart', '{"not":"array"}');
    expect(loadCart()).toEqual([]);
    localStorage.setItem('jf-cart', 'broken{');
    expect(loadCart()).toEqual([]);
  });
});

describe('pricing', () => {
  const items = [
    { productId: 'hen', variantId: 'b', qty: 2 },
    { productId: 'egg', variantId: '12', qty: 1 },
    { productId: 'ghost', variantId: 'a', qty: 1 },
    { productId: 'hen', variantId: 'zzz', qty: 1 },
  ];

  it('resolves lines and drops unknown entries', () => {
    const lines = resolveLines(items, catalogue);
    expect(lines.map((l) => l.key)).toEqual(['hen:b', 'egg:12']);
    expect(lines[0].total).toBe(1600);
    expect(lines[1].soldOut).toBe(true);
  });

  it('summarises totals, fees and minimum order', () => {
    const lines = resolveLines(items, catalogue);
    expect(summarize(lines, null)).toMatchObject({
      subtotal: 1750,
      fee: 0,
      total: 1750,
      belowMin: false,
      count: 3,
    });
    const s = summarize(lines, { fee: 80, minOrder: 2000 });
    expect(s).toMatchObject({ fee: 80, total: 1830, shortBy: 250, belowMin: true });
  });
});

describe('delivery dates', () => {
  const slots = [
    { id: 'morning', start: 7, end: 11 },
    { id: 'midday', start: 11, end: 15 },
    { id: 'night', start: 19, end: 23.5 },
  ];

  it('opens today only for slots that start after the lead time', () => {
    expect(openSlotsToday(new Date(2026, 11, 20, 9, 30), slots, 2).map((s) => s.id)).toEqual([
      'night',
    ]);
    expect(openSlotsToday(new Date(2026, 11, 20, 6, 0), slots, 2).map((s) => s.id)).toEqual([
      'midday',
      'night',
    ]);
    expect(openSlotsToday(new Date(2026, 11, 20, 18, 0), slots, 2)).toEqual([]);
  });

  it('includes today only while a slot is still open', () => {
    const early = new Date(2026, 11, 20, 8, 0);
    const late = new Date(2026, 11, 20, 21, 0);
    expect(bookableDates(early, slots, 2, 3)).toEqual(['2026-12-20', '2026-12-21', '2026-12-22']);
    expect(bookableDates(late, slots, 2, 2)).toEqual(['2026-12-21', '2026-12-22']);
  });

  it('rolls over month and year ends', () => {
    expect(bookableDates(new Date(2026, 11, 31, 22), slots, 2, 2)).toEqual([
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(toISODate(new Date(2027, 0, 5))).toBe('2027-01-05');
  });

  it('limits today to open slots and offers all slots on later days', () => {
    const now = new Date(2026, 11, 20, 8);
    expect(slotsFor('2026-12-20', now, slots, 2).map((s) => s.id)).toEqual(['midday', 'night']);
    expect(slotsFor('2026-12-21', now, slots, 2)).toHaveLength(3);
  });

  it('gives an event date range from tomorrow up to six months', () => {
    expect(eventDateRange(new Date(2026, 11, 20, 9))).toEqual({
      min: '2026-12-21',
      max: '2027-06-20',
    });
  });
});

describe('whatsapp message', () => {
  const lines = resolveLines([{ productId: 'hen', variantId: 'a', qty: 2 }], catalogue);
  const area = { name: { mr: 'गाव', en: 'Village' }, fee: 0, minOrder: 0 };
  const slot = { label: { mr: 'संध्याकाळी', en: 'Evening' } };
  const customer = {
    name: ' Asha ',
    phone: '98765 43210',
    address: 'House 4, Main road',
    landmark: 'Near temple',
    date: '2026-12-21',
    payment: 'upi',
    notes: 'Ring the bell',
  };

  it('builds an English order message with every detail', () => {
    const text = buildOrderMessage({
      lang: 'en',
      orderId: 'JF-261221-AB12',
      lines,
      summary: summarize(lines, area),
      customer,
      area,
      slot,
    });
    expect(text).toContain('*Order no. JF-261221-AB12*');
    expect(text).toContain('• Hen (1 kg) × 2 = ₹1,000');
    expect(text).toContain('Delivery fee: Free');
    expect(text).toContain('Name: Asha');
    expect(text).toContain('Landmark: Near temple');
    expect(text).toContain('Payment: UPI on delivery');
    expect(text).toContain('Notes: Ring the bell');
    expect(text).toMatch(/Delivery: .*21.*Evening/);
  });

  it('builds a Marathi message and skips empty optional fields', () => {
    const paid = { ...area, fee: 40 };
    const text = buildOrderMessage({
      lang: 'mr',
      orderId: 'JF-1',
      lines,
      summary: summarize(lines, paid),
      customer: { ...customer, landmark: '', notes: '', payment: 'cash' },
      area: paid,
      slot,
    });
    expect(text).toContain('नमस्कार');
    expect(text).toContain('कोंबडी (१ किलो) × 2');
    expect(text).toContain('डिलिव्हरीवेळी रोख');
    expect(text).not.toContain('खूण');
    expect(text).not.toContain('टीप');
  });

  it('builds a Hindi order message', () => {
    const hiLines = resolveLines(
      [{ productId: 'hen', variantId: 'a', qty: 1 }],
      [
        {
          ...catalogue[0],
          name: { ...catalogue[0].name, hi: 'मुर्गी' },
          variants: [
            { ...catalogue[0].variants[0], label: { mr: '१ किलो', en: '1 kg', hi: '1 किलो' } },
          ],
        },
      ],
    );
    const hiArea = { name: { hi: 'गाँव' }, fee: 0, minOrder: 0 };
    const text = buildOrderMessage({
      lang: 'hi',
      orderId: 'JF-1',
      lines: hiLines,
      summary: summarize(hiLines, hiArea),
      customer: { ...customer, payment: 'cash' },
      area: hiArea,
      slot: { label: { hi: 'शाम' } },
    });
    expect(text).toContain('नमस्ते! मुझे यह ऑर्डर देना है:');
    expect(text).toContain('मुर्गी (1 किलो) × 1');
    expect(text).toContain('डिलीवरी शुल्क: मुफ़्त');
    expect(text).toContain('भुगतान: डिलीवरी पर नकद');
  });

  it('makes order ids and wa.me links', () => {
    expect(makeOrderId(new Date(2026, 0, 5), () => 0)).toBe('JF-260105-0000');
    expect(makeOrderId(new Date(2026, 0, 5))).toMatch(/^JF-260105-[0-9A-Z]{4}$/);
    expect(whatsappUrl('+91 90000-00000')).toBe('https://wa.me/919000000000');
    expect(whatsappUrl('919000000000', 'a b&c')).toBe('https://wa.me/919000000000?text=a%20b%26c');
  });
});

describe('event enquiries', () => {
  const enquiry = {
    name: 'Asha Patil',
    phone: '9876543210',
    eventType: 'wedding',
    date: '2027-01-10',
    time: '12:30',
    guests: '150',
    services: ['cooking', 'bulk-live'],
    bird: 'gavran',
    venue: 'Hall near bus stand, Ghatanji',
    notes: 'Medium spicy',
  };
  const ctx = {
    serviceIds: services.map((s) => s.id),
    minDate: '2026-12-21',
    maxDate: '2027-06-20',
  };

  it('validates the enquiry form', () => {
    expect(validateEnquiry(enquiry, ctx)).toEqual({});
    const bad = {
      ...enquiry,
      name: '',
      phone: '1',
      eventType: 'party',
      date: '2026-12-20',
      guests: '0',
      services: ['x'],
      bird: 'duck',
      venue: 'abc',
    };
    expect(Object.keys(validateEnquiry(bad, ctx)).sort()).toEqual([
      'bird',
      'date',
      'eventType',
      'guests',
      'name',
      'phone',
      'services',
      'venue',
    ]);
    expect(validateEnquiry({ ...enquiry, date: '2027-07-01' }, ctx)).toHaveProperty('date');
    expect(validateEnquiry({ ...enquiry, guests: '2.5' }, ctx)).toHaveProperty('guests');
  });

  it('builds the enquiry message in English and Marathi', () => {
    const en = buildEnquiryMessage({
      lang: 'en',
      refId: 'JF-EV-261220-AB12',
      enquiry,
      services,
      labels: { eventType: 'Wedding', bird: 'Gavran desi' },
    });
    expect(en).toContain('*Ref. no. JF-EV-261220-AB12*');
    expect(en).toContain('Event: Wedding');
    expect(en).toMatch(/Date: .*10.*Jan.*, Time 12:30/);
    expect(en).toContain('Guests: 150');
    expect(en).toContain('Services: Live birds in bulk, Cooking service (ready curry)');
    expect(en).toContain('Notes: Medium spicy');
    const mr = buildEnquiryMessage({
      lang: 'mr',
      refId: 'R',
      enquiry: { ...enquiry, time: '', notes: '' },
      services,
      labels: { eventType: 'लग्न', bird: 'गावरान' },
    });
    expect(mr).toContain('कार्यक्रम: लग्न');
    expect(mr).toContain('स्वयंपाक सेवा');
    expect(mr).not.toContain('वेळ');
    expect(mr).not.toContain('टीप');
    expect(makeOrderId(new Date(2026, 0, 5), () => 0, 'JF-EV')).toBe('JF-EV-260105-0000');
  });
});

describe('validation', () => {
  it('normalises and checks Indian mobile numbers', () => {
    expect(normalisePhone('+91 98765-43210')).toBe('9876543210');
    expect(normalisePhone('09876543210')).toBe('9876543210');
    expect(isMobile('98765 43210')).toBe(true);
    expect(isMobile('12345 67890')).toBe(false);
    expect(isMobile('')).toBe(false);
  });

  it('reports each invalid field', () => {
    const ctx = { areaIds: ['a1'], dates: ['2026-12-21'], slotIds: ['evening'] };
    const good = {
      name: 'Asha',
      phone: '9876543210',
      address: 'House 4, Main road',
      area: 'a1',
      date: '2026-12-21',
      slot: 'evening',
      payment: 'cash',
    };
    expect(validateCustomer(good, ctx)).toEqual({});
    const bad = {
      name: ' ',
      phone: '123',
      address: 'short',
      area: '',
      date: 'x',
      slot: '',
      payment: 'card',
    };
    expect(Object.keys(validateCustomer(bad, ctx)).sort()).toEqual([
      'address',
      'area',
      'date',
      'name',
      'payment',
      'phone',
      'slot',
    ]);
  });
});

describe('format, router, i18n, storage', () => {
  it('formats prices, numbers and dates per language', () => {
    expect(formatPrice(1250, 'en')).toBe('₹1,250');
    expect(formatPrice(1250, 'mr')).toContain('₹');
    expect(formatNumber(30, 'xx')).toBe('30');
    expect(formatDate('2026-12-21', 'en')).toMatch(/Mon.*21.*Dec/);
  });

  it('parses and builds hash routes', () => {
    expect(parseHash('')).toEqual({ path: '/', params: {} });
    expect(parseHash('#/shop/?cat=eggs')).toEqual({ path: '/shop', params: { cat: 'eggs' } });
    expect(href('/shop', { cat: 'live' })).toBe('#/shop?cat=live');
    expect(href('/about')).toBe('#/about');
  });

  it('translates with variables and falls back to the key', () => {
    expect(translate('en', 'minOrder', { amount: '₹300' })).toBe('Minimum order ₹300');
    expect(translate('en', 'minOrder')).toBe('Minimum order {amount}');
    expect(translate('en', 'minOrder', {})).toBe('Minimum order {amount}');
    expect(translate('mr', 'no-such-key')).toBe('no-such-key');
  });

  it('has every UI string in all three languages with matching placeholders', async () => {
    const mr = (await import('../i18n/mr.json')).default;
    const hi = (await import('../i18n/hi.json')).default;
    const en = (await import('../i18n/en.json')).default;
    const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    for (const other of [mr, hi]) {
      expect(Object.keys(other).sort()).toEqual(Object.keys(en).sort());
      for (const [k, v] of Object.entries(other)) {
        expect(v.trim(), k).not.toBe('');
        expect(vars(v), k).toBe(vars(en[k]));
      }
    }
  });

  it('reads and writes storage safely', () => {
    writeJSON('k', { a: 1 });
    expect(readJSON('k', null)).toEqual({ a: 1 });
    remove('k');
    expect(readJSON('k', 'none')).toBe('none');
  });
});

describe('content files', () => {
  it('pass validation', () => {
    expect(checkContent()).toEqual([]);
  });

  it('catch common editing mistakes', () => {
    const broken = {
      business: {
        ...business,
        whatsapp: '12345',
        social: { facebook: 'fb.com/x', instagram: 'https://www.instagram.com/example' },
        leadHours: 30,
        slots: [{ id: 'x', start: 12, end: 9, label: { mr: 'x', en: 'x' } }],
        name: { mr: '', en: 'X' },
      },
      services: [...services, { ...services[0], name: { mr: '', en: 'x' } }],
      categories,
      products: [
        ...products,
        {
          ...products[0],
          category: 'fish',
          stock: 'maybe',
          variants: [
            { id: 'v', label: { mr: 'x', en: '' }, price: 0 },
            { id: 'v', label: { mr: 'x', en: 'x' }, price: 10 },
          ],
        },
        { ...products[1], id: products[1].id, variants: [] },
      ],
      areas: [...areas, { ...areas[0], fee: -1, minOrder: -5 }],
      faq: [...faq, { id: 'empty', q: { mr: 'प्र', en: '' }, a: { mr: '', en: 'A' } }],
    };
    const problems = checkContent(broken).join('\n');
    for (const expected of [
      'business.whatsapp',
      'business.social.facebook',
      'business.leadHours',
      'start and end must be hours',
      'service bulk-live: duplicate id',
      'service bulk-live.name: missing "mr"',
      'business.name: missing "mr"',
      'unknown category "fish"',
      'stock must be one of',
      'duplicate variant "v"',
      'price must be above 0',
      'duplicate id',
      'needs at least one variant',
      'fee must be 0 or more',
      'minOrder must be 0 or more',
      'faq empty.q',
    ]) {
      expect(problems).toContain(expected);
    }
  });
});
