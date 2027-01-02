import { expect, test, type Browser, type BrowserContextOptions } from '@playwright/test';
import { html } from './helpers';

// Limits that keep the website as fast as it is. All sizes are compressed, in KB.
test.use({ storageState: { cookies: [], origins: [] } });
const PAGES = ['/', '/services', '/services/branding', '/portfolio', '/insights', '/contact'];

// Everything a first visitor of a page loads.
async function visit(browser: Browser, path: string, options: BrowserContextOptions = {}) {
  const page = await (await browser.newContext(options)).newPage();
  const files: { url: string; type: string; size: Promise<number> }[] = [];
  page.on('requestfinished', (r) => files.push({ url: r.url(), type: r.resourceType(), size: r.sizes().then((s) => s.responseBodySize / 1024) }));
  await page.goto(`http://localhost:3200${path}`, { waitUntil: 'load' });
  const weight = async (type: string) => (await Promise.all(files.filter((f) => f.type === type).map((f) => f.size))).reduce((a, b) => a + b, 0);
  return { page, files, weight };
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
