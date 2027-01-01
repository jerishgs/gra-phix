import { expect, test, type Page } from '@playwright/test';
import { html, openEditor, publish, refreshed, watch } from './helpers';

test.use({ storageState: { cookies: [], origins: [] } });

const SERVICES = ['Graphic Design', 'Social Media Management', 'PPC Advertising', 'Branding', 'SEO', 'Website Development'];
const header = (page: Page) => page.getByRole('banner');
const toggle = (page: Page) => header(page).getByRole('button', { name: 'Services menu' });
const panel = (page: Page) => header(page).getByRole('region', { name: 'Services menu' });
const colours = (page: Page) => header(page).evaluate((h) => ({ text: getComputedStyle(h).color, solid: Number(getComputedStyle(h, '::before').opacity), surface: getComputedStyle(h, '::before').backgroundColor }));
const WHITE = 'rgb(255, 255, 255)';
const INK = 'rgb(11, 11, 11)';

// Notes what moves, whether the header is lifted above both pages, and how far the new page is
// scrolled, whenever one page changes to the next.
async function watchChanges(page: Page) {
  await page.addInitScript(() => {
    const changes: unknown[] = [];
    const start = Document.prototype.startViewTransition;
    Document.prototype.startViewTransition = function (...args) {
      const change = start.apply(this, args);
      void change.ready.then(() => {
        const names = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).map((a) => (a as CSSAnimation).animationName);
        changes.push({
          moving: names.filter((name) => name && !name.startsWith('-ua-')),
          headerLifted: getComputedStyle(document.querySelector('header')!).viewTransitionName !== 'none',
          scrolled: window.scrollY,
        });
      });
      return change;
    };
    Object.assign(window, { changes });
  });
  return () => page.evaluate(() => (window as unknown as { changes: unknown[] }).changes);
}

test('the header is clear over the first section, then takes the colour of the section below it', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => colours(page)).toMatchObject({ text: WHITE, solid: 0 });
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
  await expect.poll(() => colours(page)).toEqual({ text: WHITE, solid: 1, surface: INK });
  await page.evaluate(() => document.getElementById('positioning')!.scrollIntoView({ behavior: 'instant' }));
  await expect.poll(() => colours(page)).toEqual({ text: INK, solid: 1, surface: WHITE });
  await page.reload(); // keeps the position
  await expect.poll(() => colours(page)).toEqual({ text: INK, solid: 1, surface: WHITE });
});

test('the header is readable before any script has run', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto('http://localhost:3200/');
  expect(await colours(page)).toMatchObject({ text: WHITE });
  await page.goto('http://localhost:3200/about');
  await expect(header(page).getByRole('link', { name: 'Services', exact: true })).toBeVisible();
});

// The red letter of the logo would vanish in front of red, and the colours of a project's picture are not known.
test('the header is solid over a red opening, also before any script has run', async ({ page, browser }) => {
  const plain = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } })).newPage();
  for (const [path, expected] of [['/services/branding', { text: WHITE, solid: 1, surface: INK }], ['/services/ppc-advertising', { text: INK, solid: 0 }], ['/services/social-media-management', { text: WHITE, solid: 0 }]] as const) {
    await page.goto(path);
    await expect.poll(() => colours(page), path).toMatchObject(expected);
    await plain.goto(`http://localhost:3200${path}`);
    expect(await colours(plain), path).toMatchObject(expected);
  }
});

test('the services menu works with a mouse', async ({ page }) => {
  const errors = watch(page);
  await page.goto('/');
  await expect(panel(page)).toBeHidden();
  await header(page).getByRole('link', { name: 'Services', exact: true }).hover();
  await expect(panel(page)).toBeVisible();
  for (const name of SERVICES) await expect(panel(page).getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
  await expect(panel(page)).toContainText('Identities that are distinctive and easy to apply.');
  await panel(page).getByRole('link', { name: /^SEO/ }).hover(); // moving into it keeps it open
  await page.waitForTimeout(500);
  await expect(panel(page)).toBeVisible();
  await page.mouse.move(700, 880);
  await expect(panel(page)).toBeHidden();
  await toggle(page).click();
  await expect(panel(page)).toBeVisible();
  await panel(page).getByRole('link', { name: /^Branding/ }).click();
  await expect(page).toHaveURL(/\/services\/branding$/);
  await expect(panel(page)).toBeHidden();
  await expect(header(page).getByRole('link', { name: 'Services', exact: true })).toHaveAttribute('aria-current', 'true');
  expect(errors).toEqual([]);
});

test('the services menu stays closed after its link was used, until the pointer comes back', async ({ page }) => {
  const link = header(page).getByRole('link', { name: 'Services', exact: true });
  await page.goto('/about');
  await link.click();
  await expect(page).toHaveURL(/\/services$/);
  await page.waitForTimeout(700); // a browser reports the pointer anew once the page has changed
  await link.hover({ position: { x: 5, y: 5 } });
  await page.waitForTimeout(300);
  await expect(panel(page)).toBeHidden();
  await page.mouse.move(700, 880);
  await link.hover();
  await expect(panel(page)).toBeVisible();
});

test('the services menu works with a keyboard', async ({ page }) => {
  await page.goto('/about');
  await header(page).getByRole('link', { name: 'Services', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(toggle(page)).toBeFocused();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(panel(page).getByRole('link', { name: 'All services' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(toggle(page)).toBeFocused();
  // Moving on past the menu closes it.
  await page.keyboard.press('Enter');
  const links = await panel(page).getByRole('link').count();
  for (let i = 0; i < links + 1; i++) await page.keyboard.press('Tab');
  await expect(header(page).getByRole('link', { name: 'Portfolio', exact: true })).toBeFocused();
  await expect(panel(page)).toBeHidden();
});

test('the next page opens over the one before it, from its top, while the header stays in place', async ({ browser }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const page = await (await browser.newContext({ reducedMotion })).newPage();
    const changes = await watchChanges(page);
    await page.goto('http://localhost:3200/about');
    await expect(page.locator('.loader')).toBeHidden();
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await header(page).getByRole('link', { name: 'Services', exact: true }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect.poll(changes).toEqual([{ moving: reducedMotion === 'reduce' ? [] : ['open-page'], headerLifted: true, scrolled: 0 }]);
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await page.getByRole('main').getByRole('link', { name: 'Explore service' }).first().click(); // answers straight away
    await expect(page).toHaveURL(/\/services\/.+/);
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const menu = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
  const button = (page: Page) => header(page).getByRole('button', { name: 'Menu', exact: true });

  test('the menu fills the screen, keeps the focus inside and closes again', async ({ page }) => {
    const errors = watch(page);
    await page.goto('/');
    await expect(menu(page)).toBeHidden();
    await button(page).click();
    await expect(menu(page)).toBeVisible();
    await expect.poll(async () => menu(page).boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
    for (const name of ['Home', 'About', 'Services', 'Portfolio', 'Insights', 'Contact', 'Start a Project']) await expect(menu(page).getByRole('link', { name, exact: true })).toBeVisible();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement!.closest('dialog')))).toBe(true);
    }
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
    await button(page).click();
    await menu(page).getByRole('button', { name: 'Close menu' }).click();
    await expect(menu(page)).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('services open inside the menu, and a link leads to its page', async ({ page }) => {
    await page.goto('/');
    await button(page).click();
    const services = menu(page).getByRole('button', { name: 'Services menu' });
    const service = (name: string) => menu(page).locator('#phone-services').getByRole('link', { name });
    await expect(service('Branding')).toBeHidden();
    await services.click();
    await expect(services).toHaveAttribute('aria-expanded', 'true');
    for (const name of SERVICES) await expect(service(name)).toBeVisible();
    await service('Branding').click();
    await expect(page).toHaveURL(/\/services\/branding$/);
    await expect(menu(page)).toBeHidden();
    // The link of the page itself closes the menu too.
    await page.goto('/about');
    await button(page).click();
    await expect(menu(page).getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page');
    await menu(page).getByRole('link', { name: 'About', exact: true }).click();
    await expect(menu(page)).toBeHidden();
  });

  test('the menu uncovers the next page as it closes', async ({ page }) => {
    const changes = await watchChanges(page);
    await page.goto('/about');
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' })); // the header is white there
    await button(page).click();
    await menu(page).getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect.poll(changes).toEqual([{ moving: [], headerLifted: false, scrolled: 0 }]); // or it would lie on top of the menu
    await expect(menu(page)).toBeHidden();
  });

  test('everything in the menu can be reached on a small phone and after turning it', async ({ page }) => {
    for (const size of [{ width: 320, height: 568 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(size);
      await page.goto('/');
      await button(page).click();
      await menu(page).getByRole('button', { name: 'Services menu' }).click();
      const last = menu(page).getByRole('link').last();
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport({ ratio: 1 });
      expect(await menu(page).evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
    }
    // A window made wide enough for the normal navigation has no use for the menu.
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(menu(page)).toBeHidden();
    await expect(header(page).getByRole('link', { name: 'About', exact: true })).toBeVisible();
  });
});

test.describe('settings', () => {
  test.use({ storageState: 'test-results/admin.json' });

  test('the services menu has its own text and can be switched off', async ({ page }) => {
    const headline = `Services menu ${Date.now()}`;
    await openEditor(page, 'global/header');
    const group = page.getByRole('group', { name: 'Services menu' });
    await group.getByLabel('Headline').fill(headline);
    await publish(page);
    await refreshed(page, '/about', headline);
    await page.goto('/about');
    await toggle(page).click();
    await expect(panel(page)).toContainText(headline);
    await openEditor(page, 'global/header');
    await group.getByLabel('Open a menu with the services').uncheck();
    await publish(page);
    await expect.poll(() => html(page, '/about')).not.toContain(headline);
    await expect.poll(async () => (await html(page, '/about')).split('</header>')[0]).toContain('href="/services"');
    await page.goto('/about');
    await expect(toggle(page)).toHaveCount(0);
    await openEditor(page, 'global/header');
    await group.getByLabel('Open a menu with the services').check();
    await publish(page);
  });
});
