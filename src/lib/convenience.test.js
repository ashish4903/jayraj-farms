import { describe, expect, it, vi } from 'vitest';
import { findPlace, placeKey, toLatinDigits } from './places.js';
import { upiLink, upiReady, UPI_ID } from './upi.js';
import { pageUrl, shouldTrack, startAnalytics } from './analytics.js';
import * as content from './content.js';

const { areas, business, checkContent } = content;

vi.mock('@vercel/analytics', () => ({ inject: vi.fn(), pageview: vi.fn() }));

const data = (over = {}) => ({
  business: content.business,
  products: content.products,
  categories: content.categories,
  areas: content.areas,
  faq: content.faq,
  services: content.services,
  ...over,
});

describe('village lookup', () => {
  it('matches spelling variants in Latin and Devanagari', () => {
    expect(toLatinDigits('४४५३०६')).toBe('445306');
    expect(placeKey('Kurlee')).toBe(placeKey('kurli'));
    expect(placeKey('कुर्ली')).toBe(placeKey('कुर्लि'));
    expect(placeKey('Ghatanji ')).toBe(placeKey('ghatanji'));
    expect(findPlace('kurli', areas)).toMatchObject({ status: 'found', place: 'Kurli' });
    expect(findPlace('कुर्ली', areas).area.id).toBe('kurli');
    expect(findPlace('घाटंजी', areas).area.id).toBe('ghatanji');
    expect(findPlace('Ghat', areas).area.id).toBe('ghatanji');
  });

  it('handles PIN codes, short and unknown input', () => {
    expect(findPlace('445 306', areas)).toMatchObject({ status: 'found', place: '445306' });
    expect(findPlace('445', areas).status).toBe('pin');
    expect(findPlace('400001', areas).status).toBe('notfound');
    expect(findPlace('  ', areas).status).toBe('empty');
    expect(findPlace('k', areas).status).toBe('short');
    expect(findPlace('ku', areas).status).toBe('notfound');
    expect(findPlace('Pune', areas).status).toBe('notfound');
  });

  it('checks places and PIN codes in areas.json', () => {
    const bad = [
      { ...areas[0], places: ['Kurli', ''], pins: ['445306', '4453'] },
      { ...areas[1], places: ['kurlee'], pins: ['445306'] },
    ];
    const problems = checkContent(data({ areas: bad })).join('\n');
    expect(problems).toContain('places must be village names');
    expect(problems).toContain('PIN "4453" must be 6 digits');
    expect(problems).toContain('"kurlee" is listed twice');
    expect(problems).toContain('PIN 445306 is listed twice');
  });
});

describe('UPI', () => {
  it('accepts real-looking UPI IDs only', () => {
    expect(UPI_ID.test('jayraj.farms@okaxis')).toBe(true);
    expect(UPI_ID.test('9876543210@ybl')).toBe(true);
    expect(UPI_ID.test('no-at-sign')).toBe(false);
    expect(UPI_ID.test('a b@upi')).toBe(false);
    expect(upiReady({ id: '', payeeName: '' })).toBe(false);
    expect(upiReady({ id: 'farm@upi', payeeName: ' ' })).toBe(false);
    expect(upiReady({ id: 'farm@upi', payeeName: 'Farm' })).toBe(true);
  });

  it('builds a payment link with amount and order number', () => {
    expect(upiLink({ id: 'farm@upi', payeeName: 'Jayraj Farms ', amount: 750, note: 'JF-1' })).toBe(
      'upi://pay?pa=farm%40upi&pn=Jayraj%20Farms&am=750.00&cu=INR&tn=JF-1',
    );
    expect(upiLink({ id: 'farm@upi', payeeName: 'Farm', amount: 0 })).toBe(
      'upi://pay?pa=farm%40upi&pn=Farm&cu=INR',
    );
  });

  it('validates the UPI settings in business.json', () => {
    const problems = (upi) => checkContent(data({ business: { ...business, upi } })).join('\n');
    expect(problems({ id: '', payeeName: '' })).not.toContain('upi');
    expect(problems({ id: 'not a upi', payeeName: 'Farm' })).toContain('business.upi.id');
    expect(problems({ id: 'farm@upi', payeeName: '' })).toContain('business.upi.payeeName');
  });
});

describe('visitor stats', () => {
  it('runs only in production on the live address', () => {
    const siteUrl = 'https://jayraj-farms.vercel.app';
    expect(shouldTrack({ prod: true, hostname: 'jayraj-farms.vercel.app', siteUrl })).toBe(true);
    expect(shouldTrack({ prod: false, hostname: 'jayraj-farms.vercel.app', siteUrl })).toBe(false);
    expect(shouldTrack({ prod: true, hostname: 'localhost', siteUrl })).toBe(false);
    expect(shouldTrack({ prod: true, hostname: 'x', siteUrl: '' })).toBe(false);
    expect(shouldTrack({ prod: true, hostname: 'x', siteUrl: 'not a url' })).toBe(false);
  });

  it('records the page route without query details', () => {
    expect(pageUrl('https://site', '')).toBe('https://site/');
    expect(pageUrl('https://site', '#/shop?cat=eggs')).toBe('https://site/shop');
    expect(pageUrl('https://site', '#/recipes/anda-curry/')).toBe(
      'https://site/recipes/anda-curry',
    );
  });

  it('sends a page view on load and on every route change', async () => {
    const { inject, pageview } = await import('@vercel/analytics');
    const win = new EventTarget();
    win.location = { origin: 'https://site', hash: '#/shop?cat=eggs' };
    await startAnalytics(win);
    const options = inject.mock.calls[0][0];
    expect(options).toMatchObject({ mode: 'production', disableAutoTrack: true });
    expect(options.beforeSend({ type: 'pageview', url: 'https://site/#/shop?cat=eggs' })).toEqual({
      type: 'pageview',
      url: 'https://site/shop',
    });
    expect(pageview).toHaveBeenLastCalledWith({ path: '/shop' });
    win.location.hash = '#/help';
    win.dispatchEvent(new Event('hashchange'));
    expect(pageview).toHaveBeenCalledTimes(2);
    expect(pageview).toHaveBeenLastCalledWith({ path: '/help' });
  });
});
