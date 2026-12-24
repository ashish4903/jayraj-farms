import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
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

const PAGES = ['#/', '#/shop', '#/events', '#/about', '#/help', '#/contact', '#/credits', '#/nope'];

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
  await expect(page.getByLabel('Name')).toBeFocused();
  await expectAccessible(page);

  await page.getByLabel('Name').fill('Asha Patil');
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
  await page.getByLabel('Name').fill('Asha Patil');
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
    for (const hash of ['#/', '#/shop', '#/events', '#/checkout']) {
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
    for (const hash of ['#/', '#/shop', '#/events', '#/contact']) {
      await page.goto(hash);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${lang} ${hash}`).toBeLessThanOrEqual(0);
    }
  }
});
