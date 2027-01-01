import { expect, test, type Page } from '@playwright/test';
import { LIMITS } from '../../src/lib/validate';
import { WIDTHS, db, resize, watch } from './helpers';

test.use({ storageState: { cookies: [], origins: [] } });

const SERVICES = ['graphic-design', 'social-media-management', 'ppc-advertising', 'branding', 'seo', 'website-development'];
const ROUTES = ['/', '/about', '/services', ...SERVICES.map((s) => `/services/${s}`), '/portfolio', '/insights', '/contact'];

test('every page has its own title, description and address, one main heading and no errors', async ({ page }) => {
  const errors = watch(page);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of ROUTES) {
    const response = await page.goto(route);
    expect(response!.status(), route).toBe(200);
    await expect(page.getByRole('heading', { level: 1 }), route).toHaveCount(1);
    titles.add(await page.title());
    descriptions.add((await page.locator('meta[name="description"]').getAttribute('content')) ?? '');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://gra-phix.in${route === '/' ? '' : route}`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://gra-phix.in${route === '/' ? '' : route}`);
    expect(await page.locator('meta[name="robots"][content*="noindex"]').count(), route).toBe(0);
    expect(response!.headers()).toMatchObject({ 'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff' });
    // Headings never skip a level.
    const levels = await page.locator('h1, h2, h3, h4').evaluateAll((all) => all.filter((h) => h.checkVisibility()).map((h) => Number(h.tagName[1])));
    levels.forEach((level, i) => expect(level - (levels[i - 1] ?? level), `${route} heading ${i}`).toBeLessThanOrEqual(1));
  }
  expect(titles.size).toBe(ROUTES.length);
  expect(descriptions.size).toBe(ROUTES.length);
  expect(errors).toEqual([]);
});

// Words of a headline that do not fit into their line and break in the middle.
const broken = (page: Page) => page.evaluate(() => [...document.querySelectorAll('main :is(h1, h2, h3), footer p')].filter((el) => el.checkVisibility()).flatMap((el) => {
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
    for (const word of text.data.matchAll(/[^\s\u00ad\u2013\u2014/-]+/g)) {
      const range = document.createRange();
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      if (new Set([...range.getClientRects()].filter((r) => r.width).map((r) => Math.round(r.top))).size > 1) found.push(word[0]);
    }
  }
  return found;
}));

// Texts, pictures and controls that reach past the left or right edge. Sections with a picture behind them cut
// off what is too wide, so the page does not scroll sideways and the visitor just misses something. Of a picture
// that is larger than its frame, the frame counts. The gallery that passes by sideways has a test of its own.
const cutOff = (page: Page) => page.evaluate(() => {
  const found: string[] = [];
  const shown = (el: Element) => el.checkVisibility({ visibilityProperty: true }) && !el.closest('.sr-only, .loader, [aria-hidden="true"], dialog:not([open])') && !(window.innerWidth >= 1024 && el.closest('.gallery-row'));
  const check = (name: string, box: DOMRect) => { if (box.width > 1 && (box.left < -1 || box.right > document.documentElement.clientWidth + 1)) found.push(`${name} ${Math.round(box.left)} to ${Math.round(box.right)}`); };
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
    if (!text.data.trim() || !shown(text.parentElement!)) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    for (const box of range.getClientRects()) check(text.data.trim().slice(0, 40), box);
  }
  for (const el of document.querySelectorAll('img, video, svg, a, button, input, textarea, select')) if (shown(el)) check(el.outerHTML.slice(0, 80), (el.closest('.expand > li') ?? el).getBoundingClientRect());
  return found;
});

for (const [i, routes] of [ROUTES.slice(0, 6), ROUTES.slice(6)].entries()) {
  test(`nothing is wider than the screen and no headline breaks a word, from 320 to 1920 pixels (${i + 1})`, async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      for (const width of WIDTHS) {
        await resize(page, width, 900);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${route} at ${width}`).toBeLessThanOrEqual(0);
        expect(await cutOff(page), `${route} at ${width}`).toEqual([]);
        expect(await broken(page), `${route} at ${width}`).toEqual([]);
      }
    }
  });
}

test('every link on every page leads somewhere', async ({ page, request }) => {
  const links = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!))) links.add(href);
  }
  for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
});

test('unknown and unpublished addresses answer with the 404 page', async ({ page }) => {
  for (const path of ['/nope', '/not-found', '/services/nope', '/insights/nope', '/a/b/c', '/terms-and-conditions']) {
    const response = await page.goto(path);
    expect(response!.status(), path).toBe(404);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.getByRole('navigation', { name: 'Main' }).first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(await page.title(), path).toBe('Page not found | GRAPHIX_'); // also once the page is interactive
  }
});

test('the sitemap lists published pages only', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const route of ROUTES) expect(sitemap).toContain(`<loc>https://gra-phix.in${route === '/' ? '' : route}</loc>`);
  for (const hidden of ['privacy-policy', 'terms-and-conditions', 'not-found', 'admin']) expect(sitemap).not.toContain(hidden);
});

test('an enquiry is checked and recorded', async ({ page }) => {
  const errors = watch(page);
  const email = `form-${Date.now()}@example.com`;
  const send = await openForm(page);
  await send.click();
  await expect(page.getByText('Please correct the highlighted fields.')).toBeVisible();
  await expect(page.getByLabel(/^Full name/)).toBeFocused();
  await page.getByLabel(/^Full name/).fill('Form Tester');
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel(/^Phone/).fill('+91 00000 00003');
  await page.getByRole('textbox', { name: /^Website/ }).fill('example.org');
  await page.getByRole('radio', { name: 'Branding' }).check();
  await page.getByLabel(/^Message/).fill('A message from the test.');
  await send.click();
  await expect(page.getByLabel(/^Full name/)).toHaveValue('');
  const { data } = await db.from('enquiries').select('name, website, service, status').eq('email', email);
  expect(data).toEqual([{ name: 'Form Tester', website: 'example.org', service: 'Branding', status: 'new' }]);
  expect(errors.filter((e) => !e.includes('422'))).toEqual([]); // the browser logs the refused first attempt
});

// The form ignores robots, which answer at once. Its clock starts when the page has come alive.
async function openForm(page: Page) {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': `203.0.113.${Math.floor(Math.random() * 250)}` }); // a new sender each time, because of the limit per sender
  await page.goto('/contact');
  await page.waitForFunction(() => Object.keys(document.querySelector('main form')!).some((key) => key.startsWith('__react')));
  await page.waitForTimeout(2500);
  return page.getByRole('main').locator('button[type="submit"]');
}

test('the form leads to what is missing, and lets go of it once it is corrected', async ({ page }) => {
  const send = await openForm(page);
  const marked = page.locator('main form [aria-invalid="true"]');
  const message = page.getByText('Please correct the highlighted fields.');
  await send.click();
  await expect(message).toBeVisible();
  await expect(marked).toHaveCount(5);
  await page.getByLabel(/^Full name/).fill('Form Tester');
  await expect(marked).toHaveCount(4);
  await page.getByLabel(/^Email/).fill('not an address');
  await page.getByLabel(/^Phone/).fill('+91 00000 00003');
  await page.getByLabel(/^Message/).fill('A message from the test.');
  await expect(marked).toHaveCount(1);
  // With the keyboard: into the group, then to the choice next to it.
  const services = page.getByRole('radiogroup', { name: /^Required service/ });
  await expect(services).toHaveAttribute('aria-invalid', 'true');
  await services.getByRole('radio').first().focus();
  await page.keyboard.press('Space');
  await expect(services.getByRole('radio').first()).toBeChecked();
  await page.keyboard.press('ArrowRight');
  await expect(services.getByRole('radio').nth(1)).toBeChecked();
  await expect(marked).toHaveCount(0);
  await expect(message).toBeHidden();
  await send.click();
  await expect(page.getByLabel(/^Email/)).toBeFocused();
  await expect(page.getByLabel(/^Email/)).toHaveAccessibleDescription('Please enter a valid email address.');
  await expect(marked).toHaveCount(1);
  await expect(services.getByRole('radio').nth(1)).toBeChecked(); // nothing that was entered is lost
});

test('the form offers every service and budget, chooses nothing itself and stops at the longest text that is kept', async ({ page }) => {
  await page.goto('/contact');
  const { data } = await db.from('services').select('title').eq('published', true);
  const services = page.getByRole('radiogroup', { name: /^Required service/ });
  for (const { title } of data!.filter((s) => SERVICES.includes(s.title.toLowerCase().replaceAll(' ', '-')))) await expect(services.getByRole('radio', { name: title, exact: true })).toHaveCount(1);
  await expect(page.getByRole('radiogroup', { name: 'Project budget' }).getByRole('radio')).toHaveCount(5);
  await expect(page.locator('main form :checked')).toHaveCount(0);
  await expect(page.locator('main form')).toHaveAttribute('method', 'post'); // answers never end up in the address
  for (const [name, limit] of Object.entries(LIMITS)) {
    const field = page.locator(`main form :is(input:not([type="radio"]), textarea)[name="${name}"]`);
    if (await field.count()) await expect(field, name).toHaveAttribute('maxlength', String(limit));
  }
  await expect(page.locator('main .section').last().locator('.backdrop img')).toHaveCount(0); // the page ends plainly
});

test('robots that fill in the hidden field are not recorded', async ({ request }) => {
  const body = { name: 'Robot', email: 'robot@example.com', phone: '+91 00000 00004', service: 'SEO', message: 'Buy now, buy now', elapsed: 9000, subject: 'x' };
  const response = await request.post('/api/contact', { data: body, headers: { 'x-forwarded-for': '203.0.113.8' } });
  expect(response.status()).toBe(200);
  const { count } = await db.from('enquiries').select('*', { count: 'exact', head: true }).eq('email', 'robot@example.com');
  expect(count).toBe(0);
});
