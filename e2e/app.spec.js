import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A fixed date keeps the seasonal notice and New Year pre-booking on screen in every run.
const TODAY = new Date(2026, 11, 24, 10, 0);

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(TODAY);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('jf-lang', '"en"');
      sessionStorage.setItem('seeded', '1');
    }
  });
});

/** Scrolls a control to the middle of the screen (clear of the sticky basket bar) and checks it. */
async function pick(locator) {
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await locator.check();
}

async function expectAccessible(page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
  ).toEqual([]);
}

const PAGES = [
  '#/',
  '#/shop',
  '#/egg-plan',
  '#/events',
  '#/farmers',
  '#/recipes',
  '#/recipes/varhadi-rassa',
  '#/breeds',
  '#/gallery',
  '#/about',
  '#/help',
  '#/contact',
  '#/credits',
  '#/nope',
];

for (const hash of PAGES) {
  test(`page ${hash} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(hash);
    await expect(page.locator('h1')).toBeVisible();
    await expectAccessible(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('Marathi is the default language', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('jf-lang'));
  await page.goto('#/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'mr');
  await expect(page.locator('h1')).toHaveText('शेतातून थेट तुमच्या दारी');
  await expectAccessible(page);
});

test('customer can order from shop to WhatsApp preview', async ({ page, isMobile }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'Order now' }).first().click();
  await expect(page).toHaveURL(/#\/shop/);

  const hen = page.locator('article', {
    has: page.getByRole('heading', { name: 'Gavran desi hen (live)' }),
  });
  await pick(hen.getByRole('radio', { name: '1.5 to 2 kg' }));
  await hen.getByRole('button', { name: 'Add to basket' }).click();
  await expect(hen.getByText('1 in basket')).toBeVisible();

  const eggs = page.locator('article', {
    has: page.getByRole('heading', { name: 'Gavran desi eggs' }),
  });
  await pick(eggs.getByRole('radio', { name: '1 tray (30 eggs)' }));
  await eggs.getByRole('button', { name: 'Increase' }).click();
  await eggs.getByRole('button', { name: 'Add to basket' }).click();

  if (isMobile) {
    await page.getByRole('button', { name: /View basket/ }).click();
  } else {
    await page.getByRole('button', { name: 'Basket, 3 items' }).click();
  }
  const drawer = page.getByRole('dialog', { name: 'Your basket' });
  await expect(drawer.getByText('₹1,470')).toBeVisible();
  await expectAccessible(page);
  await drawer.getByRole('button', { name: 'Checkout' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Order details' })).toBeVisible();
  await page.getByRole('button', { name: 'Preview order' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
  await expectAccessible(page);

  await page.getByLabel('Name', { exact: true }).fill('Asha Patil');
  await page.getByLabel('Mobile number').fill('98765 43210');
  await page.getByLabel('Full address').fill('House 4, Main road, Village');
  await page.getByLabel('Area').selectOption('ghatanji');
  await page.getByLabel('Time slot').selectOption({ index: 1 });
  await expect(page.locator('.totals__grand')).toContainText('₹1,510');
  await page.getByRole('button', { name: 'Preview order' }).click();

  await expect(page).toHaveURL(/#\/order/);
  const message = page.locator('.message-preview pre');
  await expect(message).toContainText('Gavran desi hen (live) (1.5 to 2 kg) × 1 = ₹750');
  await expect(message).toContainText('Gavran desi eggs (1 tray (30 eggs)) × 2 = ₹720');
  await expect(message).toContainText('Delivery fee: ₹40');
  await expect(message).toContainText('Total to pay: ₹1,510');
  await expect(page.getByText('UPI details coming soon.', { exact: false })).toBeVisible();
  await expectAccessible(page);
});

test('language switch updates the shop', async ({ page }) => {
  await page.goto('#/shop');
  await page.getByRole('combobox', { name: 'Language' }).selectOption('mr');
  await expect(page.locator('h1')).toHaveText('दुकान');
  await expect(page.locator('html')).toHaveAttribute('lang', 'mr');
  await expectAccessible(page);
});

test('customer can send an event enquiry preview', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'Enquire for your event' }).click();
  await expect(page.locator('h1')).toContainText('cooked and delivered');
  await page.getByLabel('Name', { exact: true }).fill('Asha Patil');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByLabel('Type of event').selectOption('birthday');
  await page.getByLabel('Number of guests').fill('80');
  const min = await page.getByLabel('Event date').getAttribute('min');
  await page.getByLabel('Event date').fill(min);
  await page.getByRole('checkbox', { name: 'Cooking service (ready curry)' }).check();
  await page.getByRole('checkbox', { name: 'Cleaned chicken in bulk' }).check();
  await page.getByLabel('Venue address').fill('Community hall, Ghatanji');
  await page.getByRole('button', { name: 'Preview enquiry' }).click();
  await expect(page).toHaveURL(/#\/order/);
  const message = page.locator('.message-preview pre');
  await expect(message).toContainText('Event: Birthday');
  await expect(message).toContainText('Guests: 80');
  await expect(message).toContainText('Cleaned chicken in bulk, Cooking service (ready curry)');
  await expectAccessible(page);
});

for (const lang of ['mr', 'hi', 'en']) {
  test(`key pages are accessible and fit the screen in ${lang}`, async ({ page }) => {
    await page.addInitScript((l) => localStorage.setItem('jf-lang', JSON.stringify(l)), lang);
    for (const hash of [
      '#/',
      '#/shop',
      '#/egg-plan',
      '#/events',
      '#/farmers',
      '#/recipes/kadaknath-curry',
      '#/breeds',
      '#/checkout',
    ]) {
      await page.goto(hash);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expectAccessible(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, hash).toBeLessThanOrEqual(0);
    }
  });
}

test('header fits a 320px screen in every language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('#/');
  for (const lang of ['mr', 'hi', 'en']) {
    await page.evaluate((l) => localStorage.setItem('jf-lang', JSON.stringify(l)), lang);
    await page.reload();
    for (const hash of [
      '#/',
      '#/shop',
      '#/egg-plan',
      '#/events',
      '#/farmers',
      '#/recipes',
      '#/breeds',
      '#/contact',
    ]) {
      await page.goto(hash);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${lang} ${hash}`).toBeLessThanOrEqual(0);
    }
  }
});

test("customer can pre-book New Year's Eve and order the same basket again", async ({ page }) => {
  await page.goto('#/');
  await expect(page.getByRole('heading', { name: /Pre-book for New Year/ })).toBeVisible();
  await page.getByRole('link', { name: 'Pre-book now' }).click();
  const hen = page.locator('article', {
    has: page.getByRole('heading', { name: 'Gavran desi hen (live)' }),
  });
  await hen.getByRole('button', { name: 'Add to basket' }).click();
  await page.goto('#/checkout');
  await page.getByLabel('Name', { exact: true }).fill('Asha Patil');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByLabel('Full address').fill('House 4, Main road, Village');
  await page.getByLabel('Area').selectOption('kurli');
  await expect(page.getByRole('option', { name: /pre-booking/ })).toHaveCount(1);
  await page.getByLabel('Day').selectOption('2026-12-31');
  await page.getByLabel('Time slot').selectOption('evening');
  await page.getByRole('button', { name: 'Preview order' }).click();
  await expect(page.locator('.message-preview pre')).toContainText("Pre-booking: New Year's Eve");

  await page.goto('#/shop');
  const again = page.getByRole('complementary', { name: 'Order again?' });
  await expect(again).toContainText('Gavran desi hen (live)');
  await expectAccessible(page);
  await again.getByRole('button', { name: 'Add to basket' }).click();
  await expect(page.getByRole('dialog', { name: 'Your basket' })).toBeVisible();
});

test('customer can preview a weekly egg plan', async ({ page }) => {
  await page.goto('#/shop');
  const eggs = page.locator('article', {
    has: page.getByRole('heading', { name: 'Gavran desi eggs' }),
  });
  await eggs.getByRole('link', { name: 'Start an egg plan' }).click();
  await expect(page.locator('h1')).toContainText('Fresh desi eggs');
  await page.getByLabel('Which eggs').selectOption('desi-eggs');
  await page.getByLabel('Pack', { exact: true }).selectOption('30');
  await pick(page.getByRole('radio', { name: 'Every week' }));
  await page.getByLabel('Delivery day').selectOption({ label: 'Sunday' });
  await page.getByLabel('Time slot').selectOption('morning');
  const min = await page.getByLabel('Start from').getAttribute('min');
  await page.getByLabel('Start from').fill(min);
  await page.getByLabel('Area').selectOption('kurli');
  await page.getByLabel('Name', { exact: true }).fill('Asha Patil');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByLabel('Full address').fill('House 4, Main road, Kurli');
  await expect(page.locator('.plan-estimate strong')).toHaveText('₹360');
  await page.getByRole('button', { name: 'Preview plan' }).click();
  await expect(page).toHaveURL(/#\/order/);
  const message = page.locator('.message-preview pre');
  await expect(message).toContainText('How often: Every week');
  await expect(message).toContainText('Per delivery (estimate): ₹360');
  await expectAccessible(page);
});

test('farmer can preview a chicks enquiry', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'See chicks and eggs' }).click();
  await expect(page.locator('h1')).toHaveText('Start your own poultry flock');
  await page.getByLabel('Name', { exact: true }).fill('Ravi');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByLabel('What you need').selectOption('gavran-chicks');
  await page.getByLabel('Quantity').fill('25');
  const min = await page.getByLabel('Needed by').getAttribute('min');
  await page.getByLabel('Needed by').fill(min);
  await page.getByLabel('Village and taluka').fill('Kurli, Ghatanji');
  await page.getByRole('button', { name: 'Preview enquiry' }).click();
  const message = page.locator('.message-preview pre');
  await expect(message).toContainText('Item: Gavran chicks (day-old)');
  await expect(message).toContainText('JF-FM-');
});

test('site keeps working offline after the first visit', async ({ page, context }) => {
  await page.goto('#/');
  await expect(page.locator('h1')).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker?.controller !== null);

  const manifest = await page.evaluate(() => fetch('/manifest.webmanifest').then((r) => r.json()));
  expect(manifest.icons.map((i) => i.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await page.goto('#/shop');
  await expect(page.getByRole('heading', { name: 'Gavran desi hen (live)' })).toBeVisible();
  // Pages that load on demand were stored during the first visit too.
  await page.goto('#/about');
  await expect(page.locator('h1')).toBeVisible();
  await context.setOffline(false);
});

test('customer can read a recipe and buy what it needs', async ({ page }) => {
  await page.goto('#/shop');
  await page.getByRole('link', { name: /See the breed guide/ }).click();
  await expect(page.locator('h1')).toHaveText('Gavran, Kadaknath or broiler?');
  await page.goto('#/recipes');
  await page.getByRole('link', { name: /Gavran egg curry/ }).click();
  await expect(page.locator('h1')).toHaveText('Gavran egg curry');
  await page.getByRole('button', { name: 'Buy for this recipe' }).click();
  const drawer = page.getByRole('dialog', { name: 'Your basket' });
  await expect(drawer).toContainText('Gavran desi eggs');
  await expectAccessible(page);
});

test('header fits between the mobile menu and wide screens', async ({ page }) => {
  await page.goto('#/');
  for (const width of [1000, 1081, 1180]) {
    await page.setViewportSize({ width, height: 800 });
    for (const lang of ['mr', 'hi', 'en']) {
      await page.evaluate((l) => localStorage.setItem('jf-lang', JSON.stringify(l)), lang);
      await page.goto('#/');
      await page.reload();
      const overflow = await page.evaluate(() => {
        const header = document.querySelector('.site-header__inner');
        return Math.max(
          document.documentElement.scrollWidth - window.innerWidth,
          header.scrollWidth - header.clientWidth,
        );
      });
      expect(overflow, `${lang} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('customer can check a village in Marathi and checkout picks the area', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jf-lang', '"mr"'));
  await page.goto('#/');
  const checker = page.locator('.village').first();
  await checker.getByLabel('गावाचे नाव किंवा पिन कोड').fill('कुर्ली');
  await checker.getByRole('button', { name: 'तपासा' }).click();
  await expect(checker).toContainText('हो, आम्ही कुर्ली येथे डिलिव्हरी करतो');
  await expectAccessible(page);

  await checker.getByLabel('गावाचे नाव किंवा पिन कोड').fill('Wardha');
  await checker.getByLabel('गावाचे नाव किंवा पिन कोड').press('Enter');
  await expect(checker).toContainText('Wardha अजून आमच्या यादीत नाही');

  await page.goto('#/shop');
  const eggs = page.locator('article', {
    has: page.getByRole('heading', { name: 'गावरान अंडी' }),
  });
  await eggs.getByRole('button', { name: 'बास्केटमध्ये टाका' }).click();
  await page.goto('#/checkout');
  await page.getByLabel('गावाचे नाव किंवा पिन कोड').fill('४४५३०६');
  await page.getByLabel('गावाचे नाव किंवा पिन कोड').press('Enter');
  await expect(page.getByLabel('परिसर', { exact: true })).toHaveValue('kurli');
  await expectAccessible(page);
});
