import { expect, test, type Page } from '@playwright/test';
import { resize, walk, watch, watchShifts } from './helpers';

// The pages behind the homepage: how they open, and the scenes on them.
test.use({ storageState: { cookies: [], origins: [] } });

const SERVICES = ['graphic-design', 'social-media-management', 'ppc-advertising', 'branding', 'seo', 'website-development'].map((s) => `/services/${s}`);
const PAGES = ['/about', '/services', ...SERVICES, '/portfolio', '/insights', '/contact'];
const still = (page: Page, top: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);

test('every page opens with a picture of its own, and a service page says where it is', async ({ page }) => {
  const pictures = new Set<string>();
  const own = PAGES.filter((p) => p !== '/insights'); // another test changes its opening
  for (const path of own) {
    await page.goto(path);
    const picture = page.locator('main .section').first().locator('img').first();
    await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth), path).toBeGreaterThan(0);
    await expect(picture).toHaveAttribute('fetchpriority', 'high');
    pictures.add((await picture.getAttribute('src'))!.replace(/&w=.*/, ''));
    const trail = page.getByRole('main').getByRole('navigation', { name: 'Breadcrumb' });
    await expect(trail, path).toHaveCount(path.startsWith('/services/') ? 1 : 0);
    if (path.startsWith('/services/')) await expect(trail.getByRole('link', { name: 'Services' })).toHaveAttribute('href', '/services');
  }
  expect(pictures.size).toBe(own.length);
});

for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]] as const) {
  for (const [i, paths] of [PAGES.slice(0, 5), PAGES.slice(5)].entries()) {
    test(`on the way down nothing jumps, breaks or stays hidden (${name}, ${i + 1})`, async ({ page }) => {
      const errors = watch(page);
      const shifts = await watchShifts(page);
      await page.setViewportSize(viewport);
      for (const path of paths) {
        await page.goto(path);
        await expect(page.locator('.loader')).toBeHidden();
        await walk(page);
        expect((await shifts()).shifts, path).toEqual([]);
        expect((await shifts()).total, path).toBeLessThan(0.05);
        // Everything has arrived by now, and every picture has been found.
        await expect.poll(() => page.locator('main :is(h1, h2, h3, p, li, img)').evaluateAll((all) => all.filter((el) => Number(getComputedStyle(el).opacity) < 1 && !el.closest('.board-logo')).map((el) => el.outerHTML.slice(0, 120))), path).toEqual([]);
        await expect.poll(() => page.locator('main img').evaluateAll((all) => (all as HTMLImageElement[]).filter((i) => i.checkVisibility() && !i.naturalWidth).map((i) => i.src)), path).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('with reduced motion every scene is finished from the start', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })).newPage();
  for (const path of PAGES) {
    await page.goto(`http://localhost:3200${path}`);
    await expect(page.locator('.loader')).toBeHidden();
    const moving = await page.evaluate(() => ({
      faint: [...document.querySelectorAll('main :is(h1, h2, h3, p, li, img, span)')].filter((el) => Number(getComputedStyle(el).opacity) < 1 && !el.closest('.board-logo')).map((el) => el.outerHTML.slice(0, 100)),
      tied: document.getAnimations().filter((a) => a.timeline !== document.timeline && (a.effect as KeyframeEffect).target?.closest('main')).length,
      pinned: document.querySelectorAll('main [data-pinned]').length,
    }));
    expect(moving, path).toEqual({ faint: [], tied: 0, pinned: 0 });
  }
  // The result that climbs is already at the top.
  await page.goto('http://localhost:3200/services/seo');
  expect(await climbed(page)).toBe(0);
  // Turning the screen sets nothing in motion either.
  const started = page.evaluate(() => new Promise<number>((done) => {
    let count = 0;
    document.addEventListener('transitionrun', () => { count++; });
    setTimeout(() => done(count), 500);
  }));
  await page.setViewportSize({ width: 820, height: 1180 });
  expect(await started).toBe(0);
});

test('each service can be opened from its own screen, by mouse and by keyboard', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/services');
    await expect(page.locator('.loader')).toBeHidden();
    // A focused button is never left behind the next screen.
    for (const button of await page.locator('.service-panel .btn').all()) {
      await button.focus();
      await expect.poll(() => button.evaluate((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
      }), `${await button.getAttribute('aria-label')} at ${viewport.width}`).toBe(true);
    }
  }
  await page.locator('.service-panel').getByRole('link', { name: /Graphic Design/ }).click();
  await expect(page).toHaveURL(/\/services\/graphic-design$/);
});

// How much of the width each of the pictures takes up, in percent.
const shares = (page: Page) => page.evaluate(() => {
  const pictures = [...document.querySelectorAll('.expand > li')];
  const { left, top, width, height } = pictures[0].parentElement!.getBoundingClientRect();
  const found = pictures.map(() => 0);
  for (let i = 0; i < 100; i++) {
    const at = pictures.findIndex((p) => p.contains(document.elementFromPoint(left + (width * (i + 0.5)) / 100, top + height / 2)));
    if (at >= 0) found[at]++;
  }
  return found;
});

test('the picture that is pointed at or tapped opens, and the others make room', async ({ page, browser }) => {
  await page.goto('/about');
  const pictures = page.locator('.expand > li');
  await pictures.first().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(() => shares(page)).toEqual([60, 20, 20]);
  await pictures.nth(1).getByRole('heading').hover();
  await expect.poll(() => shares(page)).toEqual([20, 60, 20]);
  await pictures.nth(2).getByRole('heading').hover();
  await expect.poll(() => shares(page)).toEqual([20, 20, 60]);
  await page.mouse.move(700, 5);
  await expect.poll(() => shares(page)).toEqual([20, 20, 60]); // stays as the visitor left it
  // No word breaks or disappears, whichever picture is open.
  for (const word of ['Design', 'Create', 'Grow']) await expect(pictures.getByRole('heading', { name: word, exact: true })).toBeInViewport({ ratio: 1 });

  const tablet = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true })).newPage();
  await tablet.goto('http://localhost:3200/about');
  await expect(tablet.locator('.loader')).toBeHidden();
  await tablet.locator('.expand > li').first().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await tablet.locator('.expand > li').nth(1).getByRole('heading').tap();
  await expect.poll(() => shares(tablet)).toEqual([20, 60, 20]);
});

test('the campaign illustration follows the slider, adds up to 100 and says that it is a sample', async ({ page }) => {
  await page.goto('/services/ppc-advertising');
  const slider = page.getByRole('slider', { name: 'Move between attention and action' });
  const scene = page.locator('#showcase');
  const total = async () => (await scene.locator('.tabular-nums').allInnerTexts()).reduce((sum, v) => sum + parseInt(v), 0);
  const result = async (name: string) => Number(await scene.getByRole('meter', { name }).getAttribute('aria-valuenow'));
  await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Attention 100%, Action 0%');
  const [reach, enquiries] = [await result('Reach'), await result('Enquiries')];
  for (let at = 0; at < 100; at++) {
    expect(await total(), `at ${at}`).toBe(100);
    await slider.press('ArrowRight');
  }
  await expect(slider).toHaveAttribute('aria-valuetext', 'Attention 0%, Action 100%');
  expect(await total()).toBe(100);
  expect(await result('Reach')).toBeLessThan(reach);
  expect(await result('Enquiries')).toBeGreaterThan(enquiries);
  await expect(scene.getByText('An illustration with sample values, not data from a real campaign.')).toBeVisible();
  // It can be dragged as well.
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(Number(await slider.inputValue())).toBeGreaterThan(15);
  expect(Number(await slider.inputValue())).toBeLessThan(35);
});

test('the identity board takes on the colour that is chosen, always with the matching logo', async ({ page }) => {
  await page.goto('/services/branding');
  const [BLACK, RED, WHITE] = ['rgb(11, 11, 11)', 'rgb(238, 0, 7)', 'rgb(255, 255, 255)'];
  const grounds = () => page.evaluate(() => ['logo', 'symbol', 'voice'].map((tile) => getComputedStyle(document.querySelector(`.board-${tile}`)!).backgroundColor));
  const logos = () => page.locator('.board-logo > img').evaluateAll((all) => all.map((img) => getComputedStyle(img).opacity));
  const choice = page.getByRole('radio', { name: 'Black' });
  await expect(choice).toBeChecked();
  await expect.poll(grounds).toEqual([BLACK, RED, 'rgb(23, 23, 23)']);
  await expect.poll(logos).toEqual(['1', '0']);
  await choice.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Red' })).toBeChecked();
  await expect.poll(grounds).toEqual([BLACK, WHITE, RED]); // the logo has a red letter, so it never stands on red
  await expect.poll(logos).toEqual(['1', '0']);
  await page.getByText('White', { exact: true }).click();
  await expect.poll(grounds).toEqual([WHITE, BLACK, WHITE]);
  await expect.poll(logos).toEqual(['0', '1']);
});

test('every picture of the moving gallery can be seen in full', async ({ page, browser }) => {
  // Walks through the gallery and notes which pictures were completely on the screen on the way.
  const seen = async (p: Page) => {
    const { top, height } = await p.locator('.gallery').evaluate((el) => ({ top: el.getBoundingClientRect().top + window.scrollY, height: el.clientHeight }));
    const found = new Set<string>();
    for (let y = top - 400; y < top + height; y += 60) {
      await still(p, y);
      for (const title of await p.locator('.gallery-row li').evaluateAll((all) => all.filter((li) => {
        const { left, right, top, bottom } = li.querySelector('.gallery-picture')!.getBoundingClientRect();
        return left >= -1 && right <= document.documentElement.clientWidth + 1 && top >= 0 && bottom <= window.innerHeight + 1;
      }).map((li) => li.querySelector('h3')!.textContent!))) found.add(title);
    }
    return found.size;
  };
  await page.goto('/services/graphic-design');
  await expect(page.locator('.loader')).toBeHidden();
  const count = await page.locator('.gallery-row li').count();
  expect(count).toBe(6);
  for (const [width, height] of [[1024, 768], [1440, 900], [1920, 1080], [820, 1180], [390, 844]]) {
    await resize(page, width, height);
    expect(await seen(page), `at ${width}`).toBe(count);
  }
  const calm = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })).newPage();
  await calm.goto('http://localhost:3200/services/graphic-design');
  await expect(calm.locator('.loader')).toBeHidden();
  expect(await seen(calm)).toBe(count);
});

// How far the climbing result still is from the top of the list.
const climbed = (page: Page) => page.locator('.search-own').evaluate((el) => Math.round(el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top));

test('one search result climbs to the top while the points beside it go by', async ({ page }) => {
  await page.goto('/services/seo');
  await expect(page.locator('.loader')).toBeHidden();
  const scene = page.locator('.search');
  const { top, height } = await scene.evaluate((el) => ({ top: el.getBoundingClientRect().top + window.scrollY, height: el.clientHeight }));
  await still(page, top - 700);
  const start = await climbed(page);
  expect(start).toBeGreaterThan(300);
  await still(page, top + (height - 900) / 2);
  await expect.poll(() => climbed(page)).toBeLessThan(start - 50);
  await still(page, top + height - 900);
  await expect.poll(() => climbed(page)).toBe(0);
  await expect(page.locator('.search-query')).toBeInViewport(); // the search stays beside the points
});

test('the website in the browser window and on the phone moves from its top to its end', async ({ page }) => {
  await page.goto('/services/website-development');
  await expect(page.locator('.loader')).toBeHidden();
  const place = () => page.locator(':is(.browser-page, .handheld-page) > img').evaluateAll((all) => all.map((img) => {
    const [picture, frame] = [img, img.parentElement!].map((el) => el.getBoundingClientRect());
    return { above: Math.round(frame.top - picture.top), below: Math.round(picture.bottom - frame.bottom) };
  }));
  const figure = page.locator('#showcase figure');
  const { top, height } = await figure.evaluate((el) => ({ top: el.getBoundingClientRect().top + window.scrollY, height: el.clientHeight }));
  await still(page, top - 880);
  for (const p of await place()) expect(p.above).toBeLessThanOrEqual(1);
  await still(page, top + height - 60);
  await expect.poll(async () => Math.max(...(await place()).map((p) => p.below))).toBeLessThanOrEqual(1);
  for (const p of await place()) expect(p.above).toBeGreaterThan(500);
});
