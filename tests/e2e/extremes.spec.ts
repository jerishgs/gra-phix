import { expect, test, type Page } from '@playwright/test';
import { ARTWORK } from '../../src/cms/artwork';
import { BLOCKS, blockProblems, cleanBlocks, type Block, type BlockType } from '../../src/cms/blocks';
import type { Fields } from '../../src/cms/fields';
import { broken, db, misplaced, openEditor, resize, tooWide, unseen } from './helpers';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

// Every kind of section in every layout, with the least and with the most an administrator can put into it.
// The content follows from the field definitions, so a new section or layout is covered without a new test.
const WORDS = 'Our responsibilities include thoughtful communication, considered typography and memorable campaigns that people recognise, understand and remember long after they have left the page'.split(' ');
const picture = (file: string) => {
  const { id, path, alt, width, height } = ARTWORK.find((a) => a.path === `art/${file}`)!;
  return { id, path, alt, width, height };
};
// From twice as wide as high to sixteen times as high as wide, like a picture of a whole web page.
const PICTURES = ['web-wide.jpg', 'site-phone.jpg', 'poster.jpg', 'post-1.jpg', 'site-wide.jpg', 'brochure.jpg'].map(picture);

let turn = 0; // texts go on differently, so that a finding can be told from the others
function words(max: number) {
  let text = 'Internationalisation'.slice(0, max);
  for (let i = turn++; text.length + WORDS[i % WORDS.length].length < max; i++) text += ` ${WORDS[i % WORDS.length]}`;
  return text;
}

function fill(fields: Fields, most: boolean, at = 0): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => {
    const empty = !most && !field.required;
    switch (field.kind) {
      case 'group': return [key, fill(field.of, most, at)];
      case 'list': return [key, Array.from({ length: empty ? 0 : most ? field.max ?? 12 : 1 }, (_, i) => fill(field.of, most, i))];
      case 'image': return [key, empty ? null : PICTURES[at % PICTURES.length]];
      case 'video': return [key, empty ? null : picture('hero.mp4')];
      case 'link': return [key, empty ? null : { label: words(60), href: '/contact' }];
      case 'number': return [key, most ? (at * 37) % 101 : 0];
      case 'text':
      case 'textarea':
      case 'richtext': return [key, empty ? '' : most ? words(field.max ?? 200) : 'One'];
      default: return [key, undefined];
    }
  }));
}

// One section for each choice of its first own setting, which is the layout where there is one.
const COMMON = ['background', 'align', 'height', 'animation'];
const sections = (most: boolean) => (Object.keys(BLOCKS) as BlockType[]).flatMap((type) => {
  const { fields, settings } = BLOCKS[type] as { fields: Fields; settings: Fields };
  const [name, choice] = Object.entries(settings).find(([key, s]) => s.kind === 'select' && !COMMON.includes(key)) ?? [];
  const choices = choice?.kind === 'select' ? Object.keys(choice.options).map((option) => ({ [name!]: option })) : [{}];
  return choices.map((look, i) => ({ id: `${type}-${i + 1}`, type, data: fill(fields, most, i), settings: { ...look, align: i % 2 ? 'center' : 'left' } }));
});

// A service page that is never published, so that neither visitors nor the other tests see it.
async function sample(name: string, blocks: Block[], check: (key: string) => Promise<void>) {
  const { data, error } = await db.from('services').insert({ slug: name, title: 'Sections', summary: 'Sample', intro: 'Sample', published: false }).select('id').single();
  expect(error).toBeNull();
  const key = `service-page/${data!.id}`;
  try {
    expect((await db.from('documents').insert({ key, draft: { seo: {}, blocks } })).error).toBeNull();
    await check(key);
  } finally {
    await db.from('documents').delete().eq('key', key);
    await db.from('services').delete().eq('slug', name);
  }
}

const preview = (page: Page, name: string, blocks: Block[], check: () => Promise<void>) => sample(name, blocks, async () => {
  await page.goto(`/admin/preview/services/${name}`);
  await check();
});

const PARTS = 3;
for (const most of [false, true]) {
  for (let part = 0; part < PARTS; part++) {
    test(`every section shows all of its ${most ? 'longest' : 'shortest'} content (${part + 1})`, async ({ page }) => {
      const some = sections(most).filter((_, i) => i % PARTS === part);
      const blocks = cleanBlocks(some);
      expect(blocks).toHaveLength(some.length);
      expect(blockProblems(blocks)).toEqual([]);
      await preview(page, `sections-${most ? 'most' : 'least'}-${part}`, blocks, async () => {
        // Sections about clients, for example, show what is kept elsewhere, or nothing.
        for (const { id, type } of blocks) if (!('source' in BLOCKS[type])) await expect(page.locator(`#${id}`)).toBeVisible();
        await expect(page.locator('img[src^="/art/"], video[poster^="/art/"]')).toHaveCount(0); // every picture comes in a fitting size
        for (const width of [320, 390, 768, 1024, 1440, 1920]) {
          await resize(page, width, 900);
          expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}`).toBeLessThanOrEqual(0);
          expect.soft(await misplaced(page), `${width}`).toEqual([]);
        }
      });
    });
  }
}

test('the editor holds the longest content of every section', async ({ page }) => {
  test.slow();
  const all = sections(true);
  const blocks = cleanBlocks(Object.keys(BLOCKS).map((type) => all.find((s) => s.type === type)));
  await sample('sections-editor', blocks, async (key) => {
    await openEditor(page, key);
    const fits = async (what: string) => {
      for (const width of [320, 1280]) {
        await resize(page, width, 900);
        expect.soft(await tooWide(page), `${what} at ${width}`).toEqual([]);
      }
    };
    await page.getByRole('button', { name: 'Add section' }).click();
    await fits('Add a section');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    for (const [i, { type }] of blocks.entries()) {
      await page.locator('li[draggable="true"]').nth(i).getByRole('button').first().click();
      for (const entry = page.locator('fieldset li:first-child [aria-expanded="false"]'); await entry.count();) await entry.first().click();
      await fits(BLOCKS[type].name);
      await page.getByRole('button', { name: 'All sections' }).click();
    }
  });
});

test.describe('with movement', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  for (const [width, height, most] of [[1440, 900, false], [1440, 900, true], [1024, 600, true]] as const) {
    test(`every line of a section that moves comes into view, with the ${most ? 'longest' : 'shortest'} content, on ${width} × ${height}`, async ({ page }) => {
      test.slow();
      const some = sections(most).filter(({ type }) => ['gallery', 'feed', 'campaign', 'search', 'expand'].includes(type));
      const gallery = some.find(({ type }) => type === 'gallery')!;
      // And with the longest introduction that moves along with the pictures instead of standing above them.
      if (most) some.push({ ...gallery, id: 'gallery-row', data: { ...gallery.data, title: words(30), text: words(90) } });
      const blocks = cleanBlocks(some);
      await preview(page, `moving-${most ? 'most' : 'least'}-${width}`, blocks, async () => {
        await resize(page, width, height);
        // The posts pass through the phone several times faster than the page is scrolled.
        for (const { id, type } of blocks) expect.soft(await unseen(page, `#${id}`, type === 'feed' ? 10 : 40), id).toEqual([]);
        expect(await broken(page, '.gallery-row')).toEqual([]);
        // The row begins at the margin of the page, whatever comes first in it.
        const margin = await page.locator('.site-header a').first().evaluate((el) => Math.round(el.getBoundingClientRect().left));
        for (const view of await page.locator('.gallery').all()) {
          // Rounded down: a fraction of a pixel further, and the row is already on its way.
          await view.evaluate((el) => window.scrollTo({ top: Math.floor(el.getBoundingClientRect().top + window.scrollY), behavior: 'instant' }));
          await expect.poll(() => view.locator('.gallery-intro > *, .gallery-text').first().evaluate((el) => Math.round(el.getBoundingClientRect().left))).toBe(margin);
        }
        // A picture of a whole web page is not a thin strip either.
        expect(await page.locator('.gallery-picture').evaluateAll((all) => all.map((el) => el.clientWidth / el.clientHeight).filter((ratio) => ratio < 0.49))).toEqual([]);
      });
    });
  }
});
