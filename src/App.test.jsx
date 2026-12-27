import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { business, gallery } from './lib/content.js';
import { isActive } from './components/Header.jsx';

function go(hash) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

function setup(hash = '') {
  window.location.hash = hash;
  const user = userEvent.setup();
  render(<App />);
  return user;
}

async function addFirstHen(user) {
  go('#/shop');
  const card = screen.getByRole('heading', { name: 'Gavran desi hen (live)' }).closest('article');
  await user.click(within(card).getByRole('radio', { name: '1.5 to 2 kg' }));
  await user.click(within(card).getByRole('button', { name: 'Increase' }));
  await user.click(within(card).getByRole('button', { name: 'Add to basket' }));
  return card;
}

async function fillCheckout(user, overrides = {}) {
  const v = {
    name: 'Asha Patil',
    phone: '98765 43210',
    address: 'House 4, Main road, Village',
    ...overrides,
  };
  await user.type(screen.getByLabelText('Name'), v.name);
  await user.type(screen.getByLabelText('Mobile number'), v.phone);
  await user.type(screen.getByLabelText('Full address'), v.address);
  await user.selectOptions(screen.getByLabelText('Area'), 'kurli');
  await user.selectOptions(screen.getByLabelText('Time slot'), 'evening');
}

// Pages other than Home and Shop load on demand. Open each once so the tests below
// see them straight away, and check the loading state while they download.
beforeAll(async () => {
  for (const hash of [
    '#/checkout',
    '#/order',
    '#/events',
    '#/egg-plan',
    '#/farmers',
    '#/about',
    '#/help',
    '#/contact',
    '#/credits',
    '#/gallery',
    '#/breeds',
    '#/recipes',
    '#/recipes/anda-curry',
    '#/nope',
  ]) {
    window.location.hash = hash;
    render(<App />);
    await waitFor(() => expect(document.querySelector('[data-loading]')).toBeNull());
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    cleanup();
  }
  window.location.hash = '';
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 20, 8, 0));
  localStorage.setItem('jf-lang', '"en"');
});

afterEach(() => {
  vi.useRealTimers();
  business.placeholder = true;
  business.upi = { id: '', payeeName: '' };
});

describe('App', () => {
  it('defaults to Marathi and switches language', async () => {
    localStorage.clear();
    const user = setup();
    expect(document.documentElement.lang).toBe('mr');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('शेतातून थेट तुमच्या दारी');
    await user.selectOptions(screen.getByRole('combobox', { name: 'भाषा' }), 'en');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'From our farm straight to your door',
    );
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('jf-lang')).toBe('"en"');
    expect(document.title).toContain('JayrajFarms');
  });

  it('switches to Hindi across interface and content', async () => {
    const user = setup('#/shop');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('दुकान');
    expect(screen.getByRole('heading', { name: 'देसी मुर्गी (ज़िंदा)' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /टोकरी में डालें/ }).length).toBeGreaterThan(0);
    expect(localStorage.getItem('jf-lang')).toBe('"hi"');
  });

  it('falls back to Marathi for an unknown saved language', () => {
    localStorage.setItem('jf-lang', '"fr"');
    setup();
    expect(document.documentElement.lang).toBe('mr');
  });

  it('shows the preview banner while business details are placeholders', () => {
    setup();
    expect(screen.getByRole('note')).toHaveTextContent('This is a preview');
    expect(screen.queryByRole('link', { name: 'Chat on WhatsApp' })).not.toBeInTheDocument();
  });

  it('filters the shop by category', () => {
    setup('#/shop?cat=eggs');
    expect(screen.getByRole('heading', { name: 'Gavran desi eggs' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Kadaknath (live)' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Desi eggs' })).toHaveAttribute('aria-current', 'true');
    go('#/shop?cat=unknown');
    expect(screen.getByRole('heading', { name: 'Kadaknath (live)' })).toBeInTheDocument();
  });

  it('adds products to the basket and edits it in the drawer', async () => {
    const user = setup();
    const card = await addFirstHen(user);
    expect(within(card).getByText('2 in basket')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Basket, 2 items' }));
    const drawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(within(drawer).getAllByText('₹1,500')).toHaveLength(2);
    await user.click(within(drawer).getByRole('button', { name: 'Increase' }));
    expect(within(drawer).getAllByText('₹2,250')).not.toHaveLength(0);
    await user.click(within(drawer).getByRole('button', { name: 'Remove Gavran desi hen (live)' }));
    expect(within(drawer).getByText('Your basket is empty.')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the basket across reloads', async () => {
    const user = setup();
    await addFirstHen(user);
    expect(JSON.parse(localStorage.getItem('jf-cart'))).toEqual([
      { productId: 'desi-hen', variantId: '1.5-2kg', qty: 2 },
    ]);
  });

  it('asks for an empty basket to be filled before checkout', () => {
    setup('#/checkout');
    expect(
      screen.getByText('Add something to your basket before checking out.'),
    ).toBeInTheDocument();
  });

  it('validates the checkout form', async () => {
    const user = setup();
    await addFirstHen(user);
    go('#/checkout');
    await user.click(screen.getByRole('button', { name: 'Preview order' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please check the highlighted fields.');
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid 10-digit mobile number.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    await user.type(screen.getByLabelText('Name'), 'A');
    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument();
  });

  it('offers only same-day slots for today and all slots for later days', async () => {
    const user = setup();
    await addFirstHen(user);
    go('#/checkout');
    const slot = screen.getByLabelText('Time slot');
    expect(within(slot).queryByRole('option', { name: '7 to 11 am' })).not.toBeInTheDocument();
    expect(within(slot).getByRole('option', { name: '11 am to 3 pm' })).toBeInTheDocument();
    const day = screen.getByLabelText('Day');
    expect(within(day).getAllByRole('option')[0]).toHaveTextContent('Today');
    await user.selectOptions(slot, 'evening');
    await user.selectOptions(day, within(day).getAllByRole('option')[1]);
    expect(within(slot).getByRole('option', { name: '7 to 11 am' })).toBeInTheDocument();
    expect(slot).toHaveValue('evening');
  });

  it('warns when the order is below the area minimum', async () => {
    const user = setup();
    go('#/shop?cat=eggs');
    const card = screen.getByRole('heading', { name: 'Gavran desi eggs' }).closest('article');
    await user.click(within(card).getByRole('button', { name: 'Add to basket' }));
    go('#/checkout');
    await user.selectOptions(screen.getByLabelText('Area'), 'ghatanji');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Minimum order for this area is ₹500. Add ₹350 more.',
    );
    expect(screen.getByRole('button', { name: 'Preview order' })).toBeDisabled();
  });

  it('builds the order preview without contacting WhatsApp in preview mode', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup();
    await addFirstHen(user);
    go('#/checkout');
    await fillCheckout(user);
    await user.click(screen.getByRole('checkbox', { name: 'Remember my details on this device' }));
    await user.click(screen.getByRole('button', { name: 'Preview order' }));
    expect(open).not.toHaveBeenCalled();
    expect(window.location.hash).toBe('#/order');
    expect(screen.getByText(/This is a preview, so the order was not sent/)).toBeInTheDocument();
    const message = screen.getByText(/Hello! I would like to place this order/);
    expect(message).toHaveTextContent('Gavran desi hen (live) (1.5 to 2 kg) × 2 = ₹1,500');
    expect(message).toHaveTextContent('Name: Asha Patil');
    expect(localStorage.getItem('jf-customer')).toBeNull();
    expect(JSON.parse(localStorage.getItem('jf-cart'))).toEqual([]);
    open.mockRestore();
  });

  it('opens WhatsApp with the order and remembers the customer when live', async () => {
    business.placeholder = false;
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup();
    await addFirstHen(user);
    go('#/checkout');
    await fillCheckout(user);
    await user.click(screen.getByRole('radio', { name: 'UPI on delivery' }));
    await user.click(screen.getByRole('button', { name: 'Send order on WhatsApp' }));
    expect(open).toHaveBeenCalledTimes(1);
    const url = open.mock.calls[0][0];
    expect(url).toMatch(/^https:\/\/wa\.me\/919689961968\?text=/);
    expect(decodeURIComponent(url)).toContain('Payment: UPI on delivery');
    expect(screen.getByRole('link', { name: 'Send again on WhatsApp' })).toHaveAttribute(
      'href',
      url,
    );
    expect(JSON.parse(localStorage.getItem('jf-customer'))).toMatchObject({
      name: 'Asha Patil',
      area: 'kurli',
    });
    expect(screen.getByRole('link', { name: 'Chat on WhatsApp' })).toBeInTheDocument();
    open.mockRestore();
  });

  it('prefills saved customer details', async () => {
    localStorage.setItem(
      'jf-customer',
      JSON.stringify({
        name: 'Asha',
        phone: '9876543210',
        address: 'House 4, Main road',
        area: 'ghatanji',
      }),
    );
    const user = setup();
    await addFirstHen(user);
    go('#/checkout');
    expect(screen.getByLabelText('Name')).toHaveValue('Asha');
    expect(screen.getByLabelText('Area')).toHaveValue('ghatanji');
  });

  it('renders info pages, empty order page and 404', () => {
    setup('#/about');
    expect(screen.getByRole('heading', { level: 1, name: 'Our story' })).toBeInTheDocument();
    expect(screen.getByText('A family farm run by Shubham Khode')).toBeInTheDocument();
    go('#/help');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Help and policies' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/at least 2 hours before your slot/)).toBeInTheDocument();
    go('#/contact');
    expect(screen.getByRole('heading', { level: 1, name: 'Contact us' })).toBeInTheDocument();
    go('#/credits');
    expect(screen.getByRole('link', { name: 'Lucide icons' })).toBeInTheDocument();
    go('#/order');
    expect(screen.getByText('No recent order found.')).toBeInTheDocument();
    go('#/nowhere');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('toggles the mobile menu and marks the current page', async () => {
    const user = setup('#/shop');
    const toggle = screen.getByRole('button', { name: 'Menu' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'Shop' }),
    ).toHaveAttribute('aria-current', 'page');
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('/shop', '/')).toBe(false);
  });

  it('shows the event services and validates the enquiry', async () => {
    const user = setup('#/events');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('cooked and delivered');
    expect(
      screen.getByRole('heading', { name: 'Cooking service (ready curry)' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Preview enquiry' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Please choose at least one service.')).toBeInTheDocument();
    expect(screen.getByText('Please enter the number of guests.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    await user.click(screen.getByRole('checkbox', { name: 'Live birds in bulk' }));
    expect(screen.queryByText('Please choose at least one service.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Live birds in bulk' }));
    await user.click(screen.getByRole('link', { name: 'Enquire for your event' }));
  });

  async function fillEnquiry(user) {
    await user.type(screen.getByLabelText('Name'), 'Asha Patil');
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.selectOptions(screen.getByLabelText('Type of event'), 'wedding');
    await user.type(screen.getByLabelText('Number of guests'), '120');
    await user.type(screen.getByLabelText('Event date'), '2027-01-10');
    await user.click(screen.getByRole('checkbox', { name: 'Cooking service (ready curry)' }));
    await user.click(screen.getByRole('radio', { name: 'Kadaknath' }));
    await user.type(screen.getByLabelText('Venue address'), 'Community hall, Ghatanji');
  }

  it('previews an event enquiry without contacting WhatsApp', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup('#/events');
    await fillEnquiry(user);
    await user.click(screen.getByRole('button', { name: 'Preview enquiry' }));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your enquiry is ready');
    expect(screen.getByText(/so the enquiry was not sent/)).toBeInTheDocument();
    expect(screen.getByText(/Reference JF-EV-/)).toBeInTheDocument();
    const message = screen.getByText(/I would like a quote for an event/);
    expect(message).toHaveTextContent('Guests: 120');
    expect(message).toHaveTextContent('Bird: Kadaknath');
    open.mockRestore();
  });

  it('sends an event enquiry to the farm WhatsApp when live', async () => {
    business.placeholder = false;
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup('#/events');
    await fillEnquiry(user);
    await user.click(screen.getByRole('button', { name: 'Send enquiry on WhatsApp' }));
    const url = open.mock.calls[0][0];
    expect(url).toMatch(/^https:\/\/wa\.me\/919689961968\?text=/);
    expect(decodeURIComponent(url)).toContain('Services: Cooking service (ready curry)');
    expect(screen.getByText(/We will get back to you with a quote soon/)).toBeInTheDocument();
    open.mockRestore();
  });

  it('shows social placeholders until links are added', () => {
    setup('#/contact');
    expect(screen.getAllByText('Facebook · coming soon')).toHaveLength(2);
    expect(screen.getAllByText('Instagram · coming soon')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /on Facebook/ })).not.toBeInTheDocument();
  });

  it('turns social placeholders into links once a URL is set', () => {
    business.social.facebook = 'https://www.facebook.com/example';
    setup('#/contact');
    const links = screen.getAllByRole('link', { name: 'JayrajFarms on Facebook' });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', 'https://www.facebook.com/example');
    expect(links[0]).toHaveAttribute('target', '_blank');
    expect(screen.getAllByText('Instagram · coming soon')).toHaveLength(2);
    business.social.facebook = '';
  });

  it('shows the FSSAI number once it is set', () => {
    business.fssai = '12345678901234';
    setup('#/help');
    expect(screen.getAllByText(/12345678901234/)).toHaveLength(2);
    business.fssai = '';
  });

  it('shows the seasonal notice until it is dismissed', async () => {
    const user = setup();
    const notice = screen.getByRole('region', { name: 'Notice' });
    expect(notice).toHaveTextContent("New Year's Eve booking is open!");
    await user.click(within(notice).getByRole('button', { name: 'Dismiss notice' }));
    expect(screen.queryByRole('region', { name: 'Notice' })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('jf-notices-dismissed'))).toEqual(['new-year-2026']);
  });

  it('offers festival pre-booking on Home and at checkout', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup();
    expect(
      screen.getByRole('heading', { name: /Pre-book for New Year's Eve/ }),
    ).toBeInTheDocument();
    await addFirstHen(user);
    go('#/checkout');
    await fillCheckout(user);
    const option = screen.getByRole('option', { name: /New Year's Eve .*\(pre-booking\)/ });
    await user.selectOptions(screen.getByLabelText('Day'), option);
    await user.selectOptions(screen.getByLabelText('Time slot'), 'morning');
    await user.click(screen.getByRole('button', { name: 'Preview order' }));
    expect(screen.getByText(/Hello! I would like to place this order/)).toHaveTextContent(
      "Pre-booking: New Year's Eve",
    );
    open.mockRestore();
  });

  it('refills the basket from the last order', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup();
    expect(screen.queryByRole('heading', { name: 'Order again?' })).not.toBeInTheDocument();
    await addFirstHen(user);
    go('#/checkout');
    await fillCheckout(user);
    await user.click(screen.getByRole('button', { name: 'Preview order' }));
    go('#/');
    const card = screen.getByRole('heading', { name: 'Order again?' }).closest('aside');
    expect(card).toHaveTextContent('Gavran desi hen (live) (1.5 to 2 kg) × 2');
    await user.click(within(card).getByRole('button', { name: 'Add to basket' }));
    expect(screen.getByRole('button', { name: 'Basket, 2 items' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Order again?' })).not.toBeInTheDocument();
    open.mockRestore();
  });

  it('validates and previews a weekly egg plan', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup('#/egg-plan');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fresh desi eggs');
    await user.click(screen.getByRole('button', { name: 'Preview plan' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByLabelText('Delivery day')).toHaveFocus();
    await user.selectOptions(screen.getByLabelText('Which eggs'), 'desi-eggs');
    await user.selectOptions(screen.getByLabelText('Pack'), '30');
    await user.clear(screen.getByLabelText('Packs per delivery'));
    await user.type(screen.getByLabelText('Packs per delivery'), '2');
    await user.click(screen.getByRole('radio', { name: 'Every two weeks' }));
    await user.selectOptions(screen.getByLabelText('Delivery day'), 'Sunday');
    await user.selectOptions(screen.getByLabelText('Time slot'), 'morning');
    await user.type(screen.getByLabelText('Start from'), '2026-12-27');
    await user.selectOptions(screen.getByLabelText('Area'), 'ghatanji');
    await user.type(screen.getByLabelText('Name'), 'Asha Patil');
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.type(screen.getByLabelText('Full address'), 'House 4, Main road, Ghatanji');
    await user.click(screen.getByRole('button', { name: 'Preview plan' }));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your egg plan is ready');
    expect(screen.getByText(/Reference JF-EP-/)).toBeInTheDocument();
    const message = screen.getByText(/I would like to start an egg plan/);
    expect(message).toHaveTextContent('How often: Every two weeks');
    expect(message).toHaveTextContent('Day: Sunday');
    expect(message).toHaveTextContent('To be confirmed by the farm');
    open.mockRestore();
  });

  it('sends a farmers enquiry for chicks when live', async () => {
    business.placeholder = false;
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup('#/farmers');
    expect(screen.getAllByText('Price on enquiry').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Send enquiry on WhatsApp' }));
    expect(screen.getByLabelText('Name')).toHaveFocus();
    await user.type(screen.getByLabelText('Name'), 'Ravi');
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.selectOptions(screen.getByLabelText('What you need'), 'kadaknath-chicks');
    await user.type(screen.getByLabelText('Quantity'), '50');
    await user.type(screen.getByLabelText('Needed by'), '2027-01-15');
    await user.type(screen.getByLabelText('Village and taluka'), 'Kurli, Ghatanji');
    await user.click(screen.getByRole('button', { name: 'Send enquiry on WhatsApp' }));
    const url = decodeURIComponent(open.mock.calls[0][0]);
    expect(url).toContain('Item: Kadaknath chicks (day-old)');
    expect(url).toContain('Quantity: 50');
    expect(url).toMatch(/JF-FM-/);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your enquiry is ready');
    open.mockRestore();
  });

  it('asks for a bigger egg plan when it is below the area minimum', async () => {
    const user = setup('#/egg-plan');
    await user.selectOptions(screen.getByLabelText('Which eggs'), 'kadaknath-eggs');
    await user.selectOptions(screen.getByLabelText('Area'), 'ghatanji');
    expect(screen.getByRole('status')).toHaveTextContent('Minimum order for this area is ₹500');
    expect(screen.getByRole('button', { name: 'Preview plan' })).toBeDisabled();
    await user.clear(screen.getByLabelText('Packs per delivery'));
    await user.type(screen.getByLabelText('Packs per delivery'), '4');
    expect(screen.queryByText(/Minimum order for this area/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Preview plan' })).toBeEnabled();
  });

  it('preselects the festival date after Pre-book now', async () => {
    const user = setup();
    await user.click(screen.getByRole('link', { name: 'Pre-book now' }));
    await addFirstHen(user);
    go('#/checkout');
    expect(screen.getByLabelText('Day')).toHaveValue('2026-12-31');
  });

  it('lists recipes and adds the linked product from a recipe', async () => {
    const user = setup('#/recipes');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Recipes from our kitchen');
    await user.click(screen.getByRole('link', { name: /Varhadi gavran chicken rassa/ }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Varhadi gavran chicken rassa',
    );
    expect(screen.getByRole('heading', { name: 'Ingredients' })).toBeInTheDocument();
    expect(screen.getByText(/Cook for 5-6 whistles/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Buy for this recipe' }));
    expect(screen.getByRole('dialog', { name: 'Your basket' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('jf-cart'))).toEqual([
      { productId: 'desi-chicken-cut', variantId: 'curry-1kg', qty: 1 },
    ]);
    go('#/recipes/unknown');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('could not find');
  });

  it('compares breeds and marks broiler as not sold', () => {
    setup('#/breeds');
    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: /Kadaknath/ })).toBeInTheDocument();
    expect(within(table).getByRole('rowheader', { name: 'Cooking time' })).toBeInTheDocument();
    expect(
      within(table).getByText('We do not sell this; shown for comparison'),
    ).toBeInTheDocument();
    expect(within(table).getByRole('link', { name: 'Shop Kadaknath' })).toHaveAttribute(
      'href',
      '#/shop?cat=kadaknath',
    );
  });

  it('shows photo placeholders, then opens photos in a lightbox', async () => {
    setup('#/gallery');
    expect(screen.getAllByText('Photos coming soon')).toHaveLength(3);
    cleanup();
    gallery.push(
      { file: 'photos/yard.jpg', alt: { mr: 'अंगण', hi: 'आँगन', en: 'The yard' } },
      { file: 'photos/eggs.jpg', alt: { mr: 'अंडी', hi: 'अंडे', en: 'Fresh eggs' } },
    );
    const user = setup('#/gallery');
    await user.click(screen.getByRole('button', { name: 'View larger: The yard' }));
    const dialog = screen.getByRole('dialog', { name: 'The yard' });
    expect(within(dialog).getByText('1 of 2')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('dialog', { name: 'Fresh eggs' })).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('dialog', { name: 'The yard' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close photo' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    gallery.length = 0;
  });

  it('shows Google review links once they are set', () => {
    setup('#/contact');
    expect(screen.getByText('Google reviews coming soon')).toBeInTheDocument();
    cleanup();
    business.google.reviewUrl = 'https://g.page/r/example/review';
    setup('#/contact');
    expect(screen.getByRole('link', { name: /Review us on Google/ })).toHaveAttribute(
      'href',
      'https://g.page/r/example/review',
    );
    expect(screen.queryByRole('link', { name: /See our reviews/ })).not.toBeInTheDocument();
    business.google.reviewUrl = '';
  });

  it('checks a village on Home and picks the area at checkout', async () => {
    const user = setup();
    const home = screen.getByLabelText('Village name or PIN code');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText('Type your village name or PIN code.')).toBeInTheDocument();
    await user.type(home, 'Kurlee{Enter}');
    expect(
      screen.getByText(/Yes, we deliver to Kurli: Kurli and nearby villages\. Delivery: Free/),
    ).toBeInTheDocument();
    await user.clear(home);
    await user.type(home, 'Wardha{Enter}');
    expect(screen.getByText(/Wardha is not on our list yet/)).toBeInTheDocument();
    expect(
      within(home.closest('.village')).getByRole('link', { name: '+91 96899 61968' }),
    ).toHaveAttribute('href', 'tel:+919689961968');

    await addFirstHen(user);
    go('#/checkout');
    expect(screen.getByLabelText('Area')).toHaveValue('');
    await user.type(screen.getByLabelText('Village name or PIN code'), '४४५३०६');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText(/We have chosen this area for you\./)).toBeInTheDocument();
    expect(screen.getByLabelText('Area')).toHaveValue('kurli');
  });

  it('shows UPI details on the order page once they are set', async () => {
    const user = setup();
    await addFirstHen(user);
    go('#/checkout');
    await fillCheckout(user);
    await user.click(screen.getByRole('button', { name: 'Preview order' }));
    expect(
      screen.getByText(
        'UPI details coming soon. You can pay by cash or UPI when your order arrives.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /UPI QR code/ })).not.toBeInTheDocument();
    cleanup();

    business.upi = { id: 'farm.test@upi', payeeName: 'Test Farm' };
    const user2 = setup('#/order');
    const { id } = JSON.parse(localStorage.getItem('jf-last-order'));
    expect(
      screen.getByRole('img', { name: `UPI QR code to pay ₹1,500 for order ${id}` }),
    ).toBeInTheDocument();
    expect(screen.getByText('farm.test@upi')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pay with UPI app' })).toHaveAttribute(
      'href',
      `upi://pay?pa=farm.test%40upi&pn=Test%20Farm&am=1500.00&cu=INR&tn=${id}`,
    );
    await user2.click(screen.getByRole('button', { name: 'Copy UPI ID' }));
    await expect(navigator.clipboard.readText()).resolves.toBe('farm.test@upi');
    expect(screen.getByRole('button', { name: 'UPI ID copied' })).toBeInTheDocument();
    business.upi = { id: '', payeeName: '' };
  });

  it('leaves UPI off enquiry confirmations', () => {
    localStorage.setItem(
      'jf-last-order',
      JSON.stringify({ id: 'JF-EV-1', kind: 'enquiry', message: 'Hello', url: '' }),
    );
    setup('#/order');
    expect(screen.queryByRole('heading', { name: 'Pay by UPI' })).not.toBeInTheDocument();
  });

  it('explains privacy and visitor counts on Help', () => {
    setup('#/help');
    expect(screen.getByRole('heading', { name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByText(/Vercel Web Analytics/)).toBeInTheDocument();
  });
});
