import { expect, test } from '@playwright/test';
import { db, html, openEditor, outlineProblems, preview, publish, publishButton, refreshed, saved, state } from './helpers';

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
  await expect.poll(() => html(page, '/contact')).toContain('<option value="Motion design"');
});
