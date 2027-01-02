import { expect, test, type Browser, type BrowserContextOptions, type Request } from '@playwright/test';
import { html } from './helpers';

// Limits that keep the website as fast as it is. All sizes are compressed, in KB.
test.use({ storageState: { cookies: [], origins: [] } });
const PAGES = ['/', '/services', '/services/branding', '/portfolio', '/insights', '/contact'];

// Everything a first visitor of a page loads.
async function visit(browser: Browser, path: string, options: BrowserContextOptions = {}) {
  const page = await (await browser.newContext(options)).newPage();
  const asked: string[] = [];
  page.on('request', (r) => asked.push(r.url()));
  const files: Request[] = [];
  page.on('requestfinished', (r) => files.push(r));
  await page.goto(`http://localhost:3200${path}`, { waitUntil: 'load' });
  const weight = async (type: string) => (await Promise.all(files.filter((r) => r.resourceType() === type).map((r) => r.sizes()))).reduce((sum, s) => sum + s.responseBodySize / 1024, 0);
  return { page, asked, weight };
}

test('the scripts and styles of every page stay small', async ({ browser }) => {
  for (const path of PAGES) {
    const { page, weight } = await visit(browser, path);
    expect(await weight('script'), `scripts of ${path}`).toBeLessThan(148); // about 135 of them are React and Next.js
    expect(await weight('stylesheet'), `styles of ${path}`).toBeLessThan(21); // without those of the dashboard
    await page.context().close();
  }
});

test('what is seen first is asked for first: the logo and the picture at the top', async ({ page }) => {
  for (const [path, picture] of [['/', 'hero.jpg'], ['/services', 'services-wide.jpg']]) {
    const [head] = (await html(page, path)).split('<body');
    const first = (head.match(/<link rel="preload"[^>]*>/g) ?? []).filter((l) => l.includes('as="image"') && l.includes('fetchPriority="high"')).join();
    expect(first, path).toContain('graphix-logo-white.svg');
    expect(first, path).toContain(picture);
  }
});

// Too small looks blurred, too large takes longer. In between are the steps of next.config.mjs.
test('pictures arrive in about the size they are shown in', async ({ browser }) => {
  for (const path of ['/', '/about', '/services/graphic-design', '/services/social-media-management', '/services/website-development', '/insights']) {
    const { page } = await visit(browser, path, { viewport: { width: 1440, height: 900 } });
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise(requestAnimationFrame);
      }
    });
    await page.waitForLoadState('networkidle');
    const off = await page.evaluate(() => [...document.images].filter((i) => i.offsetWidth && i.currentSrc.includes('/_next/image')).flatMap((i) => {
      const [width, height] = ['width', 'height'].map((side) => Number(i.getAttribute(side)));
      const shown = Math.max(i.offsetWidth, (i.offsetHeight * width) / height); // what does not fit into the frame is cut off
      const loaded = Math.min(width, Number(new URL(i.currentSrc).searchParams.get('w')));
      return loaded < 0.8 * Math.min(shown, width) || loaded > 1.8 * shown ? [`${i.currentSrc.match(/[\w-]+\.jpg/)}: ${loaded} instead of ${Math.round(shown)}`] : [];
    }));
    expect(off, path).toEqual([]);
    await page.context().close();
  }
});

test('phones get a smaller video wherever it shows the same as the wide one', async ({ browser }) => {
  const { page, asked } = await visit(browser, '/about', { viewport: { width: 390, height: 664 } });
  const video = page.locator('#hero video');
  const playing = () => video.evaluate((v: HTMLVideoElement) => `${v.currentSrc.split('/').at(-1)} ${v.paused ? 'paused' : 'plays'}`);
  for (const open of [() => page.locator('header a[href="/"]').first().click(), () => page.reload()]) {
    await open();
    await expect.poll(playing).toBe('hero-phone.mp4 plays');
    expect(asked.filter((url) => url.endsWith('/hero.mp4'))).toEqual([]);
  }
  // A lower section, as on a white ground, and a screen that is turned show more of the sides.
  const lower = await page.addStyleTag({ content: '#hero .backdrop { height: 18rem }' });
  await expect.poll(playing).toBe('hero.mp4 plays');
  await lower.evaluate((style) => (style as HTMLStyleElement).remove());
  await expect.poll(playing).toBe('hero-phone.mp4 plays');
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(playing).toBe('hero.mp4 plays');
  await page.context().close();
});

test('browsers keep pictures, the video and the logo', async ({ request }) => {
  const days = async (path: string) => Number((await request.get(path)).headers()['cache-control'].match(/max-age=(\d+)/)?.[1]) / 86400;
  for (const path of ['/art/hero.mp4', '/logo/graphix-logo-white.svg', '/favicon.svg']) expect(await days(path), path).toBeGreaterThanOrEqual(7);
  expect(await days('/_next/image?url=%2Fart%2Fhero.jpg&w=640&q=75')).toBeGreaterThanOrEqual(30);
});
