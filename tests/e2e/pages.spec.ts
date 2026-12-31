import { expect, test } from '@playwright/test';
import { db, html, openEditor, outlineProblems, preview, publish, publishButton, refreshed, saved, state } from './helpers';

const section = (name: string | RegExp) => ({ name, exact: false });
const order = (source: string) => [...source.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]);

test('a change is visible in the preview, and on the website only after publishing', async ({ page }) => {
  await openEditor(page, 'page/home');
  await page.locator('li[draggable="true"] button').first().click();
  await page.getByLabel(/^Headline/).fill('A headline from the test');
  await saved(page);
  await expect(preview(page).getByRole('heading', { level: 1, name: 'A headline from the test' })).toBeVisible();
  await expect.poll(() => html(page, '/')).not.toContain('A headline from the test');
  await publish(page);
  await expect(state(page)).toHaveText('Live');
  await expect(publishButton(page)).toBeDisabled();
  await expect.poll(() => html(page, '/')).toContain('A headline from the test');
  await page.getByLabel(/^Headline/).fill('A newer headline');
  await expect(page.getByText('Published. The website is up to date.')).toBeHidden();
});

test('sections can be added, copied, moved, hidden and deleted', async ({ page }) => {
  page.on('dialog', (d) => d.accept());
  await openEditor(page, 'page/about');
  const before = order(await html(page, '/about'));

  await page.getByRole('button', { name: 'Add section' }).click();
  await page.getByLabel('Place it').selectOption('0');
  await page.getByRole('dialog').getByRole('button', section('Questions and answers')).click();
  await page.getByLabel(/^Headline/).fill('Common questions');
  await page.getByRole('button', { name: 'Add question' }).click();
  await page.getByLabel(/^Question/).last().fill('Do you work with small companies?');
  await page.getByLabel(/^Answer/).fill('Yes. **Every** size.\n\n## Sizes\n\nSmall and large.');
  await page.getByRole('button', { name: 'All sections' }).click();
  await expect(page.locator('li[draggable="true"] button').first()).toBeFocused(); // back on the row that was open
  await page.getByRole('button', { name: 'Move Common questions down' }).click();
  await publish(page);
  const about = await refreshed(page, '/about', '<strong>Every</strong>');
  expect(order(about)).toHaveLength(before.length + 1);
  expect(order(about)[1]).toMatch(/^faq-/);
  expect(outlineProblems(about)).toEqual([]);

  await page.getByRole('button', section(/^Common questions/)).click();
  await page.getByRole('button', { name: 'Duplicate' }).click();
  await page.getByRole('button', { name: 'All sections' }).click();
  await page.getByRole('button', { name: 'Hide Common questions' }).first().click();
  await publish(page);
  const sections = async () => order(await html(page, '/about'));
  await expect.poll(async () => (await sections()).filter((id) => id.startsWith('faq-'))).toEqual([expect.not.stringMatching(order(about)[1])]); // the copy

  for (const _ of [1, 2]) {
    await page.getByRole('button', section(/^Common questions/)).first().click();
    await page.getByRole('button', { name: 'Delete section' }).click();
  }
  await publish(page);
  await expect.poll(sections).toEqual(before);
});

test('sections can be dragged to another place', async ({ page }) => {
  await openEditor(page, 'page/services');
  const rows = page.locator('li[draggable="true"]');
  const names = await rows.allInnerTexts();
  await rows.nth(0).dragTo(rows.nth(1));
  await expect(rows.nth(0)).toHaveText(names[1], { useInnerText: true });
  await saved(page);
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Discard changes' }).click();
  await expect(rows.nth(0)).toHaveText(names[0], { useInnerText: true });
  await expect(state(page)).toHaveText('Live');
});

test('an unfinished section cannot be published', async ({ page }) => {
  await openEditor(page, 'page/portfolio');
  await page.locator('li[draggable="true"] button').first().click();
  const headline = page.getByLabel(/^Headline/);
  const text = await headline.inputValue();
  await headline.fill('');
  await page.getByRole('button', { name: 'All sections' }).click();
  await publishButton(page).click();
  await expect(page.getByText('To publish, fix this first:')).toBeVisible();
  await expect(headline).toHaveAttribute('aria-invalid', 'true'); // the section opened by itself
  await saved(page);
  await expect(page.getByText('To publish, fix this first:')).toBeVisible(); // still there after saving
  await headline.fill(text);
  await expect(page.getByText('To publish, fix')).toBeHidden();
  await publish(page);
});

test('design settings change the section on the website', async ({ page }) => {
  await openEditor(page, 'page/insights');
  await page.locator('li[draggable="true"] button').first().click();
  await page.getByRole('button', { name: 'Design' }).click();
  await page.getByLabel('Background').selectOption('red');
  await page.getByLabel('Text alignment').selectOption('center');
  await page.getByLabel('Show on phones').uncheck();
  await publish(page);
  await refreshed(page, '/insights', 'data-bg="red"');
  await page.goto('/insights');
  const first = page.locator('main section').first();
  await expect(first).toHaveAttribute('data-bg', 'red');
  await expect(first).toHaveCSS('text-align', 'center');
  await expect(first).toBeVisible();
  const main = page.getByRole('heading', { level: 1 });
  await expect(main).toHaveText(['Ideas, insights and perspectives.']);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(first).toBeHidden();
  await expect(main).toHaveText(['Insights']); // the name of the page stands in for screen readers
});

test('a section switched off for every screen is hidden, and one click brings it back', async ({ page }) => {
  const { data } = await db.from('services').select('id').eq('slug', 'website-development').single();
  const path = '/services/website-development';
  await openEditor(page, `service-page/${data!.id}`);
  const [id] = order(await html(page, path));
  const row = page.locator('li[draggable="true"]').first();
  await row.getByRole('button').first().click();
  await page.getByRole('button', { name: 'Design' }).click();
  await page.getByLabel('Show on phones').uncheck();
  await page.getByLabel('Show on desktop and tablet').uncheck();
  await expect(page.getByText('This section is hidden on the website.')).toBeVisible();
  await page.getByRole('button', { name: 'All sections' }).click();
  await expect(row).toContainText('Hidden');
  await publish(page);
  await expect.poll(async () => order(await html(page, path))).not.toContain(id);
  await row.getByRole('button', { name: /^Show / }).click();
  await publish(page);
  await refreshed(page, path, `<section id="${id}"`);
  await page.goto(path);
  await expect(page.locator(`#${id}`)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(`#${id}`)).toBeVisible();
});

test('search title and description come from the editor', async ({ page }) => {
  await openEditor(page, 'page/contact');
  await page.getByRole('button', section(/^Search and sharing/)).click();
  await page.getByLabel('Search title').fill('Talk to us');
  await page.getByLabel('Search description').fill('A test description.');
  await publish(page);
  await refreshed(page, '/contact', '<title>Talk to us</title>');
  await page.goto('/contact');
  await expect(page).toHaveTitle('Talk to us');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'A test description.');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Talk to us');
});

test('a second editor cannot overwrite the first', async ({ page, context }) => {
  const other = await context.newPage();
  await openEditor(page, 'page/not-found');
  await openEditor(other, 'page/not-found');
  await page.locator('li[draggable="true"] button').first().click();
  await other.locator('li[draggable="true"] button').first().click();
  await page.getByLabel(/^Headline/).fill('First editor');
  await expect(state(page)).toHaveText('Unpublished changes');
  await other.getByLabel(/^Headline/).fill('Second editor');
  await expect(other.getByText('This was changed in another tab or by someone else.')).toBeVisible();
  await expect(other.getByLabel(/^Headline/)).toHaveValue('Second editor');
  await other.close({ runBeforeUnload: false });
  await openEditor(page, 'page/not-found');
  await expect(page.getByRole('button', section(/^First editor/))).toBeVisible();
});

test('text typed just before leaving the editor is kept', async ({ page }) => {
  await openEditor(page, 'page/privacy-policy');
  await page.locator('li[draggable="true"] button').first().click();
  await page.getByLabel(/^Headline/).fill('Typed and left');
  await page.getByRole('link', { name: 'Back to Pages' }).click();
  await expect(page.getByRole('heading', { name: 'Pages' })).toBeVisible();
  await expect(async () => {
    await openEditor(page, 'page/privacy-policy');
    await expect(page.getByRole('button', section(/^Typed and left/))).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 8000 });
});

test('nothing is lost when the session ends while editing', async ({ page, context }) => {
  await openEditor(page, 'page/terms-and-conditions');
  await page.locator('li[draggable="true"] button').first().click();
  const session = await context.cookies();
  await context.clearCookies();
  await page.getByLabel(/^Headline/).fill('Typed while signed out');
  await expect(page.getByText('You have been signed out.')).toBeVisible();
  await expect(state(page)).toHaveText('Not saved');
  await context.addCookies(session);
  await page.getByRole('button', { name: 'Try again' }).click();
  await saved(page);
  await expect(page.getByLabel(/^Headline/)).toHaveValue('Typed while signed out');
  await expect(page.getByText('You have been signed out.')).toBeHidden();
});

test('the preview has three sizes, opens clicked sections and stays inside the preview', async ({ page }) => {
  await openEditor(page, 'page/home');
  const frame = page.locator('iframe');
  for (const [name, width] of [['Desktop', 1440], ['Tablet', 820], ['Phone', 390]] as const) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(frame).toHaveCSS('width', `${width}px`);
    expect(await preview(page).locator('html').evaluate(() => window.innerWidth)).toBe(width);
  }
  await page.getByRole('button', { name: 'Desktop', exact: true }).click();
  await preview(page).locator('main section h1').click();
  await expect(page.getByRole('heading', { name: 'Hero' })).toBeVisible();
  await preview(page).getByRole('link', { name: 'About', exact: true }).first().click();
  await expect.poll(() => page.frames()[1].url()).toContain('/admin/preview/about');
  await page.getByRole('button', { name: 'All sections' }).click();
  await page.locator('li[draggable="true"] button').first().click(); // choosing a section brings its page back
  await expect.poll(() => new URL(page.frames()[1].url()).pathname).toBe('/admin/preview');
});

test('an address that does not exist shows the 404 page in the preview, and the preview goes on', async ({ page }) => {
  await openEditor(page, 'page/home');
  const frame = () => new URL(page.frames()[1].url()).pathname;
  const headline = preview(page).locator('main h1');
  const home = await headline.innerText();
  const link = preview(page).locator('main a[href^="/"]').first();
  await link.evaluate((a) => a.setAttribute('href', '/services/nope'));
  await link.click();
  await expect.poll(frame).toBe('/admin/preview/services/nope');
  await expect(headline).not.toHaveText(home);
  await expect(preview(page).getByRole('navigation', { name: 'Main' }).first()).toBeVisible(); // as visitors see it
  await page.locator('li[draggable="true"] button').first().click();
  await expect.poll(frame).toBe('/admin/preview');
  await expect(headline).toHaveText(home);
});
