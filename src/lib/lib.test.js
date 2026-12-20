import { describe, expect, it } from 'vitest';
import { cartReducer, loadCart, saveCart, MAX_QTY } from './cart.js';
import { resolveLines, summarize } from './pricing.js';
import { bookableDates, slotsFor, sameDayOpen, toISODate } from './delivery.js';
import { buildOrderMessage, makeOrderId, whatsappUrl } from './whatsapp.js';
import { isMobile, normalisePhone, validateCustomer } from './validate.js';
import { formatDate, formatNumber, formatPrice } from './format.js';
import { parseHash, href } from './router.js';
import { translate } from './i18n.js';
import { checkContent, business, products, categories, areas, faq } from './content.js';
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
    { id: 'morning', sameDay: false },
    { id: 'evening', sameDay: true },
  ];

  it('offers today only before the cut-off', () => {
    const early = new Date(2026, 11, 20, 8, 0);
    const late = new Date(2026, 11, 20, 14, 0);
    expect(sameDayOpen(early, 10)).toBe(true);
    expect(bookableDates(early, 10, 3)).toEqual(['2026-12-20', '2026-12-21', '2026-12-22']);
    expect(bookableDates(late, 10, 2)).toEqual(['2026-12-21', '2026-12-22']);
  });

  it('rolls over month and year ends', () => {
    expect(bookableDates(new Date(2026, 11, 31, 20), 10, 2)).toEqual(['2027-01-01', '2027-01-02']);
    expect(toISODate(new Date(2027, 0, 5))).toBe('2027-01-05');
  });

  it('limits today to same-day slots', () => {
    const now = new Date(2026, 11, 20, 8);
    expect(slotsFor('2026-12-20', now, slots).map((s) => s.id)).toEqual(['evening']);
    expect(slotsFor('2026-12-21', now, slots)).toHaveLength(2);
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

  it('makes order ids and wa.me links', () => {
    expect(makeOrderId(new Date(2026, 0, 5), () => 0)).toBe('JF-260105-0000');
    expect(makeOrderId(new Date(2026, 0, 5))).toMatch(/^JF-260105-[0-9A-Z]{4}$/);
    expect(whatsappUrl('+91 90000-00000')).toBe('https://wa.me/919000000000');
    expect(whatsappUrl('919000000000', 'a b&c')).toBe('https://wa.me/919000000000?text=a%20b%26c');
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

  it('has every UI string in both languages', async () => {
    const mr = (await import('../i18n/mr.json')).default;
    const en = (await import('../i18n/en.json')).default;
    expect(Object.keys(mr).sort()).toEqual(Object.keys(en).sort());
    for (const v of [...Object.values(mr), ...Object.values(en)]) expect(v.trim()).not.toBe('');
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
        cutoffHour: 30,
        slots: [],
        name: { mr: '', en: 'X' },
      },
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
      'business.cutoffHour',
      'business.slots',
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
