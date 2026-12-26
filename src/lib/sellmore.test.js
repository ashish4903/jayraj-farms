import { describe, expect, it } from 'vitest';
import { activeNotices, addDays, isISODate, upcomingFestivals, weekdayName } from './calendar.js';
import { loadReorder, REORDER_KEY, restoreItems, saveReorder } from './reorder.js';
import { buildRequestMessage, validateEggPlan, validateFarmerEnquiry } from './requests.js';
import { buildOrderMessage } from './whatsapp.js';
import * as content from './content.js';

const { checkContent, festivals, notices, chicks } = content;

const now = new Date(2026, 11, 24, 10, 0); // 24 Dec 2026

describe('calendar', () => {
  it('checks ISO dates and adds days across month ends', () => {
    expect(isISODate('2026-12-31')).toBe(true);
    expect(isISODate('31-12-2026')).toBe(false);
    expect(isISODate('')).toBe(false);
    expect(addDays(now, 8)).toBe('2027-01-01');
  });

  it('lists dated, upcoming festivals still open for booking', () => {
    const list = [
      { id: 'later', date: '2027-02-10', bookBy: '' },
      { id: 'soon', date: '2026-12-31', bookBy: '2026-12-30' },
      { id: 'closed', date: '2026-12-26', bookBy: '2026-12-23' },
      { id: 'past', date: '2026-12-01', bookBy: '' },
      { id: 'undated', date: '', bookBy: '' },
      { id: 'far', date: '2027-08-01', bookBy: '' },
    ];
    expect(upcomingFestivals(list, now).map((f) => f.id)).toEqual(['soon', 'later']);
    expect(upcomingFestivals(list, now, 400).map((f) => f.id)).toContain('far');
  });

  it('shows notices only inside their date window', () => {
    const list = [
      { id: 'on', from: '2026-12-20', to: '2026-12-30' },
      { id: 'open', from: '', to: '' },
      { id: 'over', from: '2026-12-01', to: '2026-12-10' },
      { id: 'future', from: '2027-01-05', to: '' },
    ];
    expect(activeNotices(list, now).map((n) => n.id)).toEqual(['on', 'open']);
  });

  it('names weekdays in each language', () => {
    expect(weekdayName(0, 'en-IN')).toBe('Sunday');
    expect(weekdayName(1, 'en-IN')).toBe('Monday');
    expect(weekdayName(6, 'hi-IN')).toBe('शनिवार');
  });
});

describe('order again', () => {
  const catalogue = [
    { id: 'hen', stock: 'available', variants: [{ id: 'a' }, { id: 'b' }] },
    { id: 'egg', stock: 'soldout', variants: [{ id: '12' }] },
  ];

  it('saves and loads the last basket', () => {
    saveReorder([{ product: { id: 'hen' }, variant: { id: 'a' }, qty: 2 }]);
    expect(loadReorder()).toEqual([{ productId: 'hen', variantId: 'a', qty: 2 }]);
    localStorage.setItem(REORDER_KEY, '{"bad":true}');
    expect(loadReorder()).toEqual([]);
  });

  it('restores available items and reports sold-out ones', () => {
    const { items, skipped } = restoreItems(
      [
        { productId: 'hen', variantId: 'b', qty: 1 },
        { productId: 'egg', variantId: '12', qty: 3 },
        { productId: 'gone', variantId: 'x', qty: 1 },
        { productId: 'hen', variantId: 'zz', qty: 1 },
        null,
      ],
      catalogue,
    );
    expect(items).toEqual([{ productId: 'hen', variantId: 'b', qty: 1 }]);
    expect(skipped.map((p) => p.id)).toEqual(['egg', 'hen']);
  });
});

describe('requests', () => {
  it('builds a request message and skips empty rows', () => {
    const text = buildRequestMessage({
      lang: 'en',
      greetingKey: 'msgEggGreeting',
      refId: 'JF-EP-261224-AB12',
      rows: [
        ['msgName', ' Asha '],
        ['msgLandmark', ''],
        ['msgNotes', null],
      ],
      footerKey: 'msgEggFooter',
    });
    expect(text).toBe(
      [
        'Hello! I would like to start an egg plan:',
        '',
        '*Ref. no. JF-EP-261224-AB12*',
        '',
        'Name: Asha',
        '',
        '_To be confirmed by the farm. Payment at each delivery._',
      ].join('\n'),
    );
    const mr = buildRequestMessage({
      lang: 'mr',
      greetingKey: 'msgFarmerGreeting',
      refId: 'JF-FM-1',
      rows: [['msgVillage', 'कुर्ली']],
    });
    expect(mr).toContain('गाव: कुर्ली');
    expect(mr).not.toContain('_');
  });

  const eggOptions = {
    productIds: ['desi-eggs'],
    variantIds: ['6', '12'],
    slotIds: ['morning'],
    areaIds: ['kurli'],
    minDate: '2026-12-25',
    maxDate: '2027-02-22',
  };
  const goodPlan = {
    product: 'desi-eggs',
    variant: '12',
    qty: '2',
    frequency: 'weekly',
    day: '0',
    slot: 'morning',
    start: '2026-12-27',
    area: 'kurli',
    name: 'Asha',
    phone: '9876543210',
    address: 'House 4, Main road',
  };

  it('accepts a complete egg plan and flags each bad field', () => {
    expect(validateEggPlan(goodPlan, eggOptions)).toEqual({});
    const errors = validateEggPlan(
      {
        product: 'x',
        variant: '',
        qty: '0',
        frequency: 'daily',
        day: '',
        slot: '',
        start: '2026-12-24',
        area: '',
        name: ' ',
        phone: '123',
        address: 'short',
      },
      eggOptions,
    );
    expect(errors).toEqual({
      product: 'errEggProduct',
      variant: 'errEggVariant',
      qty: 'errQty',
      frequency: 'errFrequency',
      day: 'errWeekday',
      slot: 'errSlot',
      start: 'errStart',
      area: 'errArea',
      name: 'errName',
      phone: 'errPhone',
      address: 'errAddress',
    });
    expect(validateEggPlan({ ...goodPlan, start: '2027-03-01' }, eggOptions).start).toBe(
      'errStart',
    );
  });

  it('validates the farmer enquiry', () => {
    const opts = { itemIds: ['gavran-chicks'], minDate: '2026-12-25', maxDate: '2027-06-24' };
    const good = {
      name: 'Ravi',
      phone: '+91 98765 43210',
      item: 'gavran-chicks',
      qty: '50',
      date: '2027-01-10',
      village: 'Kurli',
    };
    expect(validateFarmerEnquiry(good, opts)).toEqual({});
    expect(
      validateFarmerEnquiry(
        { name: '', phone: '1', item: '', qty: '1.5', date: '', village: '' },
        opts,
      ),
    ).toEqual({
      name: 'errName',
      phone: 'errPhone',
      item: 'errChickItem',
      qty: 'errQty',
      date: 'errNeededBy',
      village: 'errVillage',
    });
  });
});

describe('festival pre-booking in orders', () => {
  it('adds a pre-booking line when a festival date is chosen', () => {
    const product = { name: { en: 'Hen' } };
    const variant = { label: { en: '1 kg' } };
    const text = buildOrderMessage({
      lang: 'en',
      orderId: 'JF-1',
      lines: [{ product, variant, qty: 1, total: 500 }],
      summary: { subtotal: 500, fee: 0, total: 500 },
      customer: {
        name: 'A',
        phone: '9876543210',
        address: 'Somewhere 123',
        date: '2026-12-31',
        payment: 'cash',
      },
      area: { name: { en: 'Kurli' } },
      slot: { label: { en: 'Evening' } },
      festival: { name: { en: "New Year's Eve" } },
    });
    expect(text).toContain("Pre-booking: New Year's Eve");
  });
});

describe('sell-more content', () => {
  it('ships valid festivals, notices and chick items', () => {
    expect(festivals.length).toBeGreaterThan(0);
    expect(notices.length).toBeGreaterThan(0);
    expect(chicks.length).toBeGreaterThan(0);
    expect(checkContent()).toEqual([]);
  });

  it('catches bad dates and duplicate chick items', () => {
    const problems = checkContent({
      business: content.business,
      products: content.products,
      categories: content.categories,
      areas: content.areas,
      faq: content.faq,
      services: content.services,
      festivals: [
        { id: 'f', date: '31/12/2026', bookBy: '', name: { mr: 'x', hi: 'x', en: 'x' } },
        { id: 'g', date: '2026-12-01', bookBy: '2026-12-05', name: { mr: 'x', hi: 'x', en: '' } },
      ],
      notices: [{ id: 'n', from: 'soon', to: '', text: { mr: 'x', hi: 'x', en: 'x' } }],
      chicks: [chicks[0], chicks[0]],
    }).join('\n');
    for (const expected of [
      'festival f: dates must look like',
      'festival g: bookBy must be on or before',
      'festival g.name: missing "en"',
      'notice n: from/to must look like',
      `chick item ${chicks[0].id}: duplicate id`,
    ]) {
      expect(problems).toContain(expected);
    }
  });
});

describe('trust content', () => {
  it('catches broken recipes, breeds, gallery items and Google links', () => {
    const recipe = content.recipes[0];
    const problems = checkContent({
      business: { ...content.business, google: { reviewUrl: 'g.page/x', profileUrl: '' } },
      products: content.products,
      categories: content.categories,
      areas: content.areas,
      faq: content.faq,
      services: content.services,
      breeds: [{ ...content.breeds[0], texture: { mr: 'x', hi: '', en: 'x' } }],
      recipes: [
        recipe,
        {
          ...recipe,
          variant: 'whole-5kg',
          minutes: 0,
          steps: { ...recipe.steps, hi: recipe.steps.hi.slice(1) },
        },
        { ...recipe, id: 'Bad Id' },
      ],
      gallery: [{ file: 'yard.gif', alt: { mr: 'x', hi: 'x', en: 'x' } }],
    }).join('\n');
    for (const expected of [
      'business.google.reviewUrl',
      'breed gavran.texture: missing "hi"',
      'recipe varhadi-rassa: duplicate id',
      'minutes and serves must be above 0',
      'with size "whole-5kg" not found',
      'varhadi-rassa.steps: needs the same number of lines',
      'recipe Bad Id: id may only use',
      'gallery yard.gif: file must look like',
    ]) {
      expect(problems).toContain(expected);
    }
  });
});
