import { expect, test } from '@playwright/test';
import { faint, resize } from './helpers';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

// A phone upright and on its side, a tablet upright and on its side, and two computers.
const SCREENS = [[390, 844], [844, 390], [820, 1180], [1024, 768], [1280, 720], [1440, 900]];

for (const route of ['/', '/about', '/services', '/services/graphic-design', '/services/social-media-management', '/services/ppc-advertising', '/services/branding', '/services/seo', '/services/website-development', '/portfolio', '/insights', '/contact']) {
  test(`every text on a picture can be read: ${route}`, async ({ page }) => {
    await page.goto(route);
    for (const [width, height] of SCREENS) {
      await resize(page, width, height);
      expect.soft(await faint(page), `${width} × ${height}`).toEqual([]);
    }
  });
}
