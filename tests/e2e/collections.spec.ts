import { expect, test } from '@playwright/test';
import { db, html, openEditor, outlineProblems, preview, publish, publishButton, refreshed, saved, state } from './helpers';

const picture = (file: string, id: number, width: number, height: number, alt: string) => ({ id: `a27f0000-0000-4000-8000-${String(id).padStart(12, '0')}`, path: `art/${file}.jpg`, alt, width, height });

// The closing section of a page, as it is sent.
const closing = (page: string) => page.match(/<section[^>]*\bid="cta"[^>]*>.*?<\/section>/s)?.[0];

async function create(page: import('@playwright/test').Page, collection: string, title: string) {
  await page.goto(`/admin/${collection}`);
  await page.getByLabel(/^New /).fill(title);
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(state(page)).toHaveText('Not published');
}

test('a project, from first draft to deletion', async ({ page, playwright }) => {
  page.on('dialog', (d) => d.accept());
  const visitor = await playwright.request.newContext({ baseURL: 'http://localhost:3200' });
  const status = async (path: string) => (await visitor.get(path, { maxRedirects: 0 })).status();

  await create(page, 'projects', 'Harbour Café & Co.');
  expect(await status('/portfolio/harbour-cafe-co')).toBe(404);
  await publishButton(page).click();
  await expect(page.getByText('Category is missing.').first()).toBeVisible();
  await page.getByLabel(/^Category/).fill('Branding');
  await page.getByLabel('Client', { exact: true }).fill('Harbour Café');
  await page.getByLabel(/^Summary/).fill('A test project summary.');
  await page.getByLabel('Project date').fill('2026-03-09');
  await page.getByLabel('Overview').fill('First paragraph.\n\n- One\n- Two');
  await saved(page);
  await expect(preview(page).getByText('A test project summary.')).toBeVisible();
  expect(await status('/portfolio/harbour-cafe-co')).toBe(404);
  await publish(page);
  expect(await status('/portfolio/harbour-cafe-co')).toBe(200);
  await expect.poll(() => html(page, '/portfolio/harbour-cafe-co')).toMatch(/<ul><li>One<\/li><li>Two<\/li><\/ul>/);
  await expect.poll(() => html(page, '/portfolio')).toContain('Harbour Café');
  await expect.poll(() => html(page, '/sitemap.xml')).toContain('/portfolio/harbour-cafe-co');

  // A later change waits for publishing too.
  await page.getByLabel(/^Summary/).fill('A better summary.');
  await expect(state(page)).toHaveText('Unpublished changes');
  await expect(preview(page).getByText('A better summary.')).toBeVisible();
  await expect.poll(() => html(page, '/portfolio/harbour-cafe-co')).toContain('A test project summary.');
  await page.goto('/admin');
  await expect(page.getByRole('link', { name: 'Harbour Café & Co.' })).toBeVisible();
  await page.getByRole('link', { name: 'Harbour Café & Co.' }).click();

  // A new address, and the old one still works.
  await page.getByLabel(/^Web address/).fill('Harbour Rebrand');
  await expect(page.getByLabel(/^Web address/)).toHaveValue('harbour-rebrand');
  await publish(page);
  await expect.poll(() => new URL(page.frames()[1].url()).pathname).toBe('/admin/preview/portfolio/harbour-rebrand');
  const moved = await visitor.get('/portfolio/harbour-cafe-co', { maxRedirects: 0 });
  expect([moved.status(), moved.headers().location]).toEqual([308, '/portfolio/harbour-rebrand']);
  await expect.poll(() => html(page, '/portfolio/harbour-rebrand')).toContain('A better summary.');
  const editor = page.url();
  await page.goto('/admin/preview/portfolio/harbour-cafe-co'); // the preview follows the address as well
  await expect(page).toHaveURL(/\/admin\/preview\/portfolio\/harbour-rebrand$/);
  await page.goto(editor);

  await page.getByRole('button', { name: 'Take off the website' }).click();
  await expect(state(page)).toHaveText('Not published');
  expect(await status('/portfolio/harbour-rebrand')).toBe(404);
  await expect.poll(() => html(page, '/sitemap.xml')).not.toContain('harbour-rebrand');
  await publish(page);
  expect(await status('/portfolio/harbour-rebrand')).toBe(200);

  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio' })).toBeVisible();
  await expect(page.getByText('Harbour')).toHaveCount(0);
  expect(await status('/portfolio/harbour-rebrand')).toBe(404);
  expect(await status('/portfolio/harbour-cafe-co')).toBe(404);
  const { data } = await db.from('documents').select('key').like('key', 'projects/%').textSearch('draft', 'Harbour').limit(1);
  expect(data ?? []).toEqual([]);
});

test('an article with formatting, a later date and an address that is taken', async ({ page }) => {
  await create(page, 'posts', 'Why test articles matter');
  await page.getByLabel(/^Category/).fill('Design');
  await page.getByLabel(/^Summary/).fill('A short summary.');
  await page.getByLabel(/^Publication date/).fill('2026-01-02');
  const body = page.getByLabel(/^Article/);
  await body.fill('Opening words');
  await body.selectText();
  await page.getByRole('button', { name: 'Bold' }).click();
  await expect(body).toHaveValue('**Opening words**');
  await body.press('End');
  await body.pressSequentially('\n\nA section');
  await page.getByRole('button', { name: 'Heading', exact: true }).click();
  await expect(body).toHaveValue('**Opening words**\n\n## A section');
  await body.press('ControlOrMeta+z'); // the browser's own undo still works
  await expect(body).toHaveValue('**Opening words**\n\nA section');
  await body.press('ControlOrMeta+Shift+z');
  await body.pressSequentially('\n\nSee our <script>alert(1)</script> [services](/services) or [this](javascript:alert(1)).');
  await publish(page);
  const article = await refreshed(page, '/insights/why-test-articles-matter', '<strong>Opening words</strong>');
  expect(article).toMatch(/<h2[^>]*>A section<\/h2>/);
  expect(article).toContain('&lt;script&gt;alert(1)');
  expect(article).not.toMatch(/href="javascript:/);
  await expect.poll(() => html(page, '/insights')).toContain('Why test articles matter');

  // A date in the future hides it until that day.
  await page.getByLabel(/^Publication date/).fill('2099-01-01');
  await publish(page);
  expect((await page.request.get('/insights/why-test-articles-matter')).status()).toBe(404);
  await expect.poll(() => html(page, '/insights')).not.toContain('Why test articles matter');
  await page.goto('/admin/posts');
  await expect(page.getByText('appears on 1 January 2099')).toBeVisible();

  // Two articles cannot share an address. Creating a second one with the same title finds a free one.
  await create(page, 'posts', 'Why test articles matter');
  await expect(page.getByLabel(/^Web address/)).toHaveValue('why-test-articles-matter-2');
  await page.getByLabel(/^Web address/).fill('why-test-articles-matter');
  await page.getByLabel(/^Category/).fill('Design');
  await page.getByLabel(/^Summary/).fill('Second.');
  await page.getByLabel(/^Publication date/).fill('2026-01-02');
  await page.getByLabel(/^Article/).fill('Text');
  await publishButton(page).click();
  await expect(page.getByText('Another page already uses this web address.')).toBeVisible();
  await expect(state(page)).toHaveText('Not published');
});

test('a draft goes by its newest name before it is published', async ({ page }) => {
  await create(page, 'projects', 'First idea');
  await page.getByLabel(/^Project name/).fill('Better idea');
  await expect(page.getByRole('heading', { level: 1, name: 'Better idea' })).toBeVisible();
  await page.goto('/admin/projects');
  await expect(page.getByRole('link', { name: 'Better idea' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'First idea' })).toHaveCount(0);
  await page.goto('/admin');
  await expect(page.getByRole('link', { name: /^Better idea\s*project$/i })).toBeVisible(); // and says what it is
});

test('a service: its place in lists, and the sections of its own page', async ({ page }) => {
  const { data: seo } = await db.from('services').select('id').eq('slug', 'seo').single();
  await openEditor(page, `services/${seo!.id}`);
  await page.getByLabel(/^Short description/).fill('Found by the right people.');
  await publish(page);
  await expect.poll(() => html(page, '/services')).toContain('Found by the right people.');

  await page.getByRole('link', { name: 'Page', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Add section' })).toBeVisible();
  await page.locator('li[draggable="true"] button').first().click();
  await page.getByLabel(/^Headline/).fill('Search that brings customers');
  await publish(page);
  await expect.poll(() => html(page, '/services/seo')).toContain('Search that brings customers');
  await expect.poll(() => html(page, '/services/branding')).not.toContain('Search that brings customers');
});

test('a new service starts with a page of its own', async ({ page }) => {
  await create(page, 'services', 'Motion design');
  await page.getByLabel(/^Short description/).fill('Animation for brands.');
  await page.getByLabel(/^Introduction/).fill('We animate logos and stories.');
  await page.getByRole('button', { name: 'Add capability' }).click();
  await page.getByLabel(/^Capability/).fill('Logo animation');
  await publish(page);
  const service = await refreshed(page, '/services/motion-design', 'Logo animation');
  expect(outlineProblems(service)).toEqual([]);
  expect(service).toMatch(/<h1[^>]*>Motion design<\/h1>/);
  expect(service).toContain('We animate logos and stories.');
  expect(closing(service)).toBe(closing(await html(page, '/services/branding')));
  await expect.poll(() => html(page, '/contact')).toContain('value="Motion design"');
});

test('a project page tells its story in order and leaves out what is empty', async ({ page }) => {
  const cover = picture('stationery', 30, 1600, 1200, 'Test cover');
  const gallery = [picture('slides', 28, 1600, 1200, 'Wide one'), picture('poster', 26, 1200, 1500, 'Upright one'), picture('site-phone', 40, 780, 12428, 'Upright two')].map((image) => ({ image }));
  const row = { category: 'Test stories', summary: 'Only for the test.', published: true, project_date: '2020-02-01' };
  const { error } = await db.from('projects').upsert([
    { ...row, slug: 'story-complete', title: 'Complete story', client: 'Test client', industry: 'Test industry', cover, gallery, overview: 'About it.', challenge: 'What was hard.', strategy: 'What was decided.', execution: 'What was made.', outcome: 'What came of it.' },
    { ...row, slug: 'story-short', title: 'Short story', client: '', industry: '', cover: null, gallery: [], overview: '', challenge: '', strategy: 'What was decided.', execution: '', outcome: '' },
  ], { onConflict: 'slug' });
  expect(error).toBeNull();

  const complete = await refreshed(page, '/portfolio/story-complete', 'Complete story');
  expect(outlineProblems(complete)).toEqual([]);
  expect(closing(complete)).toBe(closing(await html(page, '/portfolio'))); // where it is edited
  const places = ['Portfolio</a>', '<h1', 'Test client', 'Test industry', 'About it.', 'What was hard.', 'What was decided.', 'What was made.', 'Wide one', 'Upright one', 'Upright two', 'What came of it.', 'Related projects'].map((part) => complete.indexOf(part, complete.indexOf('<main')));
  expect(Math.min(...places)).toBeGreaterThan(0);
  expect(places).toEqual([...places].sort((a, b) => a - b));
  await page.goto('/portfolio/story-complete');
  await expect(page.getByRole('main').getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Test stories');
  const [wide, one, two] = await Promise.all(['Wide one', 'Upright one', 'Upright two'].map((name) => page.getByAltText(name).boundingBox()));
  expect(wide!.width).toBeGreaterThan(1400); // edge to edge, and the two upright ones beside each other below it
  expect(one!.y).toBe(two!.y);
  expect(Math.abs(one!.height - two!.height)).toBeLessThan(2);
  expect(two!.width / two!.height).toBeGreaterThan(0.45); // a whole web page shows its top instead of becoming a thin strip

  const short = await refreshed(page, '/portfolio/story-short', 'Short story');
  expect(outlineProblems(short)).toEqual([]);
  const main = short.slice(short.indexOf('<main'), short.indexOf('</main>')).split('Related projects')[0];
  expect(main).toContain('What was decided.');
  for (const absent of ['Client', 'Industry', 'Overview', 'Challenge', 'Execution', 'Gallery', 'Outcome', '<img']) expect(main, absent).not.toContain(absent);
});

test('the portfolio can be filtered by category, and says how many there are', async ({ page, browser }) => {
  const row = { summary: 'Only for the test.', published: true, cover: picture('posts', 25, 1600, 1200, 'Test cover') };
  const { data, error } = await db.from('projects').upsert([
    { ...row, slug: 'filter-1', title: 'First poster', category: 'Test posters', project_date: '2020-01-03' },
    { ...row, slug: 'filter-2', title: 'Second poster', category: 'Test posters', project_date: '2020-01-02' },
    { ...row, slug: 'filter-3', title: 'Only film', category: 'Test films', project_date: '2020-01-01' },
  ], { onConflict: 'slug' }).select('id');
  expect(error).toBeNull();
  await openEditor(page, `projects/${data![0].id}`); // publishing it refreshes the list
  await page.getByLabel(/^Summary/).fill(`Refreshed ${Date.now()}`);
  await publish(page);
  await refreshed(page, '/portfolio', 'Only film');
  const calm = await (await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:3200' })).newPage();
  for (const p of [page, calm]) {
    await p.goto('/portfolio');
    await expect(p.locator('.loader')).toBeHidden();
    const button = (name: RegExp) => p.getByRole('group', { name: 'Filter by category' }).getByRole('button', { name });
    const titles = () => p.locator('.tiles').getByRole('heading').allInnerTexts();
    const all = await titles();
    await expect(button(/^All/)).toHaveAttribute('aria-pressed', 'true');
    await expect(button(/^All/)).toHaveAccessibleName(`All ${all.length}`);
    await button(/^Test posters 2$/).click();
    await expect(button(/^Test posters/)).toHaveAttribute('aria-pressed', 'true');
    await expect(button(/^All/)).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(titles).toEqual(['First poster', 'Second poster']);
    await button(/^Test films 1$/).press('Enter');
    await expect.poll(titles).toEqual(['Only film']);
    await expect(p.locator('.tiles').getByRole('link', { name: /Only film/ })).toContainText('View project');
    await button(/^All/).press('Space');
    await expect.poll(titles).toEqual(all);
  }
});

test('a long article lists its parts, shows where the reader is and can be shared', async ({ browser }) => {
  const lines = 'A line of ordinary text for the test. '.repeat(40);
  const body = `Opening words.\n\n${['First part', 'Second part', 'Third part'].map((title) => `## ${title}\n\n${lines}\n\n${lines}`).join('\n\n### Smaller\n\nMore.\n\n')}`;
  const row = { category: 'Design', excerpt: 'Only for the test.', published: true, published_at: '2020-01-01' };
  const { error } = await db.from('posts').upsert([{ ...row, slug: 'parts-long', title: 'An article in parts', body }, { ...row, slug: 'parts-short', title: 'A short article', body: 'Text.\n\n## One heading\n\nMore text.' }], { onConflict: 'slug' });
  expect(error).toBeNull();
  const context = await browser.newContext({ baseURL: 'http://localhost:3200', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  await page.goto('/insights/parts-long');
  await expect(page.locator('.loader')).toBeHidden();
  const contents = page.getByRole('navigation', { name: 'On this page' });
  await expect(contents.getByRole('link')).toHaveText(['First part', 'Second part', 'Third part']);
  await expect(contents.locator('[aria-current]')).toHaveCount(0);
  await contents.getByRole('link', { name: 'Second part' }).click();
  await expect(page).toHaveURL(/#second-part$/);
  await expect(page.getByRole('heading', { name: 'Second part' })).toBeInViewport({ ratio: 1 });
  await expect(contents.locator('[aria-current="location"]')).toHaveText('Second part');
  await expect(contents).toBeInViewport({ ratio: 1 }); // stays beside the text
  await page.getByRole('heading', { name: 'Third part' }).evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().bottom, behavior: 'instant' }));
  await expect(contents.locator('[aria-current="location"]')).toHaveText('Third part');

  const url = 'https://gra-phix.in/insights/parts-long';
  const share = page.getByRole('region', { name: 'Share this article' });
  for (const [network, address] of [['LinkedIn', 'https://www.linkedin.com/'], ['X', 'https://x.com/'], ['Facebook', 'https://www.facebook.com/'], ['WhatsApp', 'https://wa.me/']]) {
    const href = await share.getByRole('link', { name: new RegExp(`^${network}`) }).getAttribute('href');
    expect(href, network).toMatch(new RegExp(`^${address.replaceAll('.', '\\.')}`));
    expect(href, network).toContain(encodeURIComponent(url));
  }
  await share.getByRole('button', { name: 'Copy link' }).click();
  await expect(share.getByRole('status')).toHaveText('Link copied');
  expect(closing(await html(page, '/insights/parts-long'))).toBe(closing(await html(page, '/insights'))); // where it is edited
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);

  await page.goto('/insights/parts-short');
  await expect(page.getByRole('heading', { name: 'One heading' })).toBeVisible();
  await expect(contents).toHaveCount(0); // one heading is no list
  await page.goto('/insights');
  await expect(page.locator('.stories').getByRole('link').first()).toContainText('Read more');
});
