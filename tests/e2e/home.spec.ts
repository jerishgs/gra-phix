import { expect, test, type Page } from '@playwright/test';
import { db, html, openEditor, publish, refreshed, walk, watch, watchShifts } from './helpers';

const visitor = { storageState: { cookies: [], origins: [] } };
const jump = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
// How visible a text is: 0 while it waits for its entrance.
const opacity = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => Number(getComputedStyle(el).opacity));
const loader = (page: Page) => page.locator('.loader');

test.describe('loading screen', () => {
  test.use(visitor);

  test('it follows the real loading, ends when the first picture is there and is not repeated', async ({ page }) => {
    const errors = watch(page);
    let release = () => {};
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route(/hero\.jpg/, async (route) => { await held; await route.continue(); });
    await page.goto('/', { waitUntil: 'commit' });
    await expect(loader(page)).toBeVisible();
    // Everything but the picture is ready: two of the three steps.
    await expect.poll(() => loader(page).evaluate((el) => Number(el.style.getPropertyValue('--loaded')))).toBeCloseTo(2 / 3);
    await expect(loader(page)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.style.length)).toBe(0); // what every element inherits is calculated for all of them, with every frame
    release();
    await expect(loader(page)).toBeHidden({ timeout: 3000 });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ideas that move brands forward.');
    expect(await page.evaluate(() => [document.querySelector('.loader')!.getAttribute('style'), document.documentElement.dataset.loading])).toEqual([null, undefined]); // nothing is left behind
    await page.getByRole('banner').getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/about$/);
    await expect(loader(page)).toBeHidden();
    await page.goto('/', { waitUntil: 'commit' });
    await page.locator('h1').waitFor();
    await expect(loader(page)).toBeHidden();
    expect(errors).toEqual([]);
  });

  // The scripts are the largest part of a page. On a slow line they arrive long after everything there is to see.
  test('it opens without waiting for the scripts, and the phone menu works by then', async ({ browser }) => {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    const errors = watch(page);
    let release = () => {};
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route(/_next\/static\/.*\.js/, async (route) => { await held; await route.continue(); });
    await page.goto('http://localhost:3200/', { waitUntil: 'commit' });
    await expect(loader(page)).toBeVisible();
    await expect(loader(page)).toBeHidden({ timeout: 3000 });
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(menu).toBeVisible();
    release();
    // It stays open when the scripts take over.
    await expect(async () => {
      await menu.getByRole('button', { name: 'Services menu' }).click();
      await expect(menu.getByRole('link', { name: 'Branding' })).toBeVisible({ timeout: 300 });
    }).toPass();
    await menu.getByRole('button', { name: 'Close menu' }).click();
    await expect(menu).toBeHidden();
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(menu).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('it never keeps anyone waiting', async ({ page }) => {
    await page.route(/hero\.jpg/, () => {}); // never answers
    const start = Date.now();
    await page.goto('/', { waitUntil: 'commit' });
    await expect(loader(page)).toBeVisible();
    await expect(loader(page)).toBeHidden({ timeout: 6000 });
    expect(Date.now() - start).toBeLessThan(6500);
  });

  test('it is not shown without JavaScript, and ends at once for people who avoid motion', async ({ browser }) => {
    const still = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await still.goto('http://localhost:3200/');
    await expect(loader(still)).toBeHidden();
    await expect(still.locator('h1')).toBeVisible();
    const calm = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
    await calm.addInitScript(() => window.addEventListener('opening', () => setTimeout(() => Object.assign(window, { line: getComputedStyle(document.querySelector('.loader-line')!).opacity }), 100)));
    await calm.goto('http://localhost:3200/');
    await expect(loader(calm)).toBeHidden({ timeout: 3000 });
    expect(await calm.evaluate(() => (window as unknown as { line?: string }).line)).toBe('0'); // it does not lie across the open page
  });
});

test.describe('for visitors', () => {
  test.use(visitor);

  // Search engines judge the speed of a page by when its largest element appeared. The picture is there first;
  // the video that begins on top of it later must not count as a larger one.
  test('the picture at the top stays the largest element when the video begins', async ({ browser }) => {
    for (const viewport of [{ width: 412, height: 823 }, { width: 411, height: 731 }, { width: 820, height: 1180 }, { width: 1366, height: 768 }]) {
      const page = await (await browser.newContext({ viewport, deviceScaleFactor: 1.75 })).newPage();
      await page.addInitScript(() => {
        const largest: string[] = [];
        Object.assign(window, { largest });
        new PerformanceObserver((list) => { for (const e of list.getEntries() as (PerformanceEntry & { element?: Element })[]) largest.push(e.element?.tagName ?? ''); }).observe({ type: 'largest-contentful-paint', buffered: true });
      });
      await page.goto('http://localhost:3200/');
      const video = page.locator('#hero video');
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(1);
      await expect(video).toHaveCSS('opacity', '1');
      expect(await page.evaluate(() => (window as unknown as { largest: string[] }).largest.at(-1)), `at ${viewport.width}`).toBe(viewport.width < viewport.height ? 'IMG' : 'H1'); // what fills the screen does not count
      const [below, above] = await Promise.all(['img', 'video'].map((tag) => page.locator(`#hero .backdrop ${tag}`).boundingBox()));
      expect(above).toEqual(below); // and both show the same crop
      // The smaller cut of the video for upright screens is wide enough for what they show of it.
      if (viewport.width < viewport.height) expect(await video.evaluate((v: HTMLVideoElement) => v.videoWidth / v.videoHeight)).toBeGreaterThanOrEqual(above!.width / above!.height);
      await page.close();
    }
  });

  test('headlines and pictures arrive when they are scrolled to, and nothing stays hidden', async ({ page }) => {
    const errors = watch(page);
    await page.goto('/');
    await expect(loader(page)).toBeHidden();
    expect(await opacity(page, '#insights h2')).toBe(0);
    await jump(page, '#insights h2');
    await expect.poll(() => opacity(page, '#insights h2')).toBe(1);
    await expect(page.locator('#insights h2')).toHaveText('Featured insights');
    await expect(page.locator('#insights h2 span')).toHaveCount(0); // the helper elements are gone
    // Walk through the page as a visitor would.
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(80);
    }
    await expect.poll(() => page.locator('main :is(h1, h2, h3, p, img)').evaluateAll((all) => all.filter((el) => Number(getComputedStyle(el).opacity) < 1 && !el.closest('.wipe')).map((el) => el.outerHTML.slice(0, 120)))).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('everything is visible from the start without JavaScript or with reduced motion', async ({ browser }) => {
    for (const options of [{ javaScriptEnabled: false }, { reducedMotion: 'reduce' as const }]) {
      const page = await (await browser.newContext(options)).newPage();
      await page.goto('http://localhost:3200/');
      await expect(loader(page)).toBeHidden();
      for (const heading of ['#positioning h2', '#about h2', '#services h2', '#process h2', '#insights h2', '#cta h2']) {
        expect(await opacity(page, heading), heading).toBe(1);
      }
      // Without JavaScript the browser itself still lights the steps up on the way down.
      const step = page.locator('#process').getByRole('heading', { name: 'Discover' });
      if (!('reducedMotion' in options)) await step.evaluate((el) => window.scrollTo({ top: (el as HTMLElement).getBoundingClientRect().top - 200, behavior: 'instant' })).catch(() => step.scrollIntoViewIfNeeded());
      await expect(step).toHaveCSS('color', 'rgb(255, 255, 255)');
      await page.close();
    }
  });

  test('pictures are fetched one screen ahead, so that nothing opens empty', async ({ page }) => {
    await page.goto('/');
    await expect(loader(page)).toBeHidden();
    for (const id of ['about', 'services', 'insights', 'cta']) {
      await page.evaluate((section) => window.scrollTo({ top: document.getElementById(section)!.getBoundingClientRect().top + window.scrollY - window.innerHeight * 1.6, behavior: 'instant' }), id);
      await expect.poll(() => page.locator(`#${id} img`).evaluateAll((all) => all.length > 0 && all.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0)), id).toBe(true);
    }
  });

  test('the services show their picture as they are reached, pointed at or focused', async ({ page }) => {
    await page.goto('/');
    await expect(loader(page)).toBeHidden();
    const services = page.locator('#services');
    const active = services.locator('li[data-active]');
    const item = (name: string) => services.getByRole('link', { name: new RegExp(name) });
    // Each of the six has a picture. Another test adds a service of its own.
    for (const name of ['Graphic Design', 'Social Media Management', 'PPC Advertising', 'Branding', 'SEO', 'Website Development']) await expect(services.locator('li', { hasText: name }).getByRole('img'), name).toHaveCount(1);
    for (const name of ['Graphic Design', 'Branding', 'Website Development']) {
      await item(name).evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - window.innerHeight * 0.4, behavior: 'instant' }));
      await expect(active).toHaveCount(1);
      await expect(active).toContainText(name);
      await expect.poll(() => active.locator('.wipe').evaluate((el) => getComputedStyle(el).clipPath)).toBe('inset(0px)');
      await expect(active.locator('.wipe')).toBeInViewport({ ratio: 0.9 }); // the picture stays while the list moves on
    }
    await item('SEO').hover();
    await expect(active).toContainText('SEO');
    await item('Website Development').focus();
    await expect(active).toContainText('Website Development');
    await item('Website Development').press('Enter');
    await expect(page).toHaveURL(/\/services\/website-development$/);
  });

  test('the hero moves only where that is welcome, and can be paused', async ({ page, browser }) => {
    await page.goto('/');
    const video = page.locator('#hero video');
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0)).toBe(true);
    await page.locator('#hero').getByRole('button', { name: 'Pause' }).click();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    const calm = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
    const loaded: string[] = [];
    calm.on('request', (r) => r.url().endsWith('.mp4') && loaded.push(r.url()));
    await calm.goto('http://localhost:3200/', { waitUntil: 'load' });
    await calm.waitForTimeout(1500);
    expect(loaded).toEqual([]);
    await expect(calm.locator('#hero img').first()).toBeVisible();
  });

  for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]] as const) {
    test(`nothing jumps while the page loads and is scrolled (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const seen = await watchShifts(page);
      await page.goto('/');
      await expect(loader(page)).toBeHidden();
      await walk(page);
      const { shifts, total } = await seen();
      expect(shifts).toEqual([]);
      expect(total).toBeLessThan(0.05);
    });
  }
});

test('featured projects fill the screen one after another', async ({ page }) => {
  const cover = { id: 'a27f0000-0000-4000-8000-000000000005', path: 'art/social.jpg', alt: 'Test cover', width: 1600, height: 1600 };
  const rows = [1, 2, 3, 4, 5].map((n) => ({
    slug: `stack-${n}`, title: `Stack project ${n}`, category: 'Branding', industry: 'Retail', summary: 'Only for the test.', cover: n === 2 ? null : cover,
    featured: true, published: true, project_date: `2026-01-0${n}`, video: n === 5 ? { ...cover, id: 'a27f0000-0000-4000-8000-000000000012', path: 'art/hero.mp4' } : null,
  }));
  const { error } = await db.from('projects').insert(rows);
  expect(error).toBeNull();
  try {
    await openEditor(page, 'page/home'); // publishing anything refreshes the pages
    await page.locator('li[draggable="true"]').nth(1).getByRole('button').first().click();
    await page.getByLabel(/^Text/).first().fill(`Refreshed ${Date.now()}`);
    await publish(page);
    await refreshed(page, '/', 'Stack project 5');
    await page.goto('/');
    const panels = page.locator('#projects li');
    await expect(panels).toHaveCount(4);
    await expect(panels.first()).toContainText('Stack project 5'); // the newest first
    await expect(panels.first()).toContainText('Retail');
    await expect(panels.first().locator('video')).toHaveCount(1);
    for (const panel of await panels.all()) {
      await panel.evaluate((el) => window.scrollTo({ top: (el as HTMLElement).offsetTop + el.closest<HTMLElement>('.section[id]')!.offsetTop, behavior: 'instant' }));
      expect((await panel.boundingBox())!.height).toBe(900);
      await expect(panel.getByRole('heading')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('banner')).toHaveCSS('color', 'rgb(255, 255, 255)'); // the header goes with the panel below it
    }
    await panels.nth(1).getByRole('link').click();
    await expect(page).toHaveURL(/\/portfolio\/stack-4$/);
  } finally {
    await db.from('projects').delete().like('slug', 'stack-%');
  }
});

test('the loading screen and the hero picture are set in the admin', async ({ page }) => {
  await openEditor(page, 'global/loader');
  await expect(page.frameLocator('iframe').locator('.loader')).toBeAttached();
  const text = `One moment ${Date.now()}`;
  await page.getByLabel('Text', { exact: true }).fill(text);
  await publish(page);
  await expect.poll(() => html(page, '/about')).toContain(text);
  await page.getByLabel('Show the loading screen').selectOption('off');
  await publish(page);
  await expect.poll(() => html(page, '/about')).not.toContain('class="loader');
  await page.getByLabel('Show the loading screen').selectOption('first');
  await publish(page);
});
