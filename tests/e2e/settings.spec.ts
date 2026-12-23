import { expect, test } from '@playwright/test';
import { db, html, openEditor, outlineProblems, publish, publishButton, saved, state } from './helpers';

test('menu links can be added, moved and removed', async ({ page }) => {
  await openEditor(page, 'global/header');
  await page.getByRole('button', { name: 'Add menu link' }).click();
  const link = page.getByRole('group', { name: 'Link (required)' }).last();
  await link.getByLabel('Text').fill('Branding');
  await link.getByLabel('Address').fill('javascript:alert(1)');
  await expect(page.getByText('Start with / for a page on this site')).toBeVisible();
  await link.getByLabel('Address').fill('example.com/work');
  await link.getByLabel('Address').blur();
  await expect(link.getByLabel('Address')).toHaveValue('https://example.com/work');
  await link.getByLabel('Address').fill('/privacy-policy');
  await expect(page.getByText('Privacy Policy is not published yet')).toBeVisible();
  await link.getByLabel('Address').fill('/services/branding');
  await page.getByRole('button', { name: 'Move Branding up' }).click();
  await publish(page);
  await page.goto('/services/branding');
  const menu = page.getByRole('navigation', { name: 'Main' }).first();
  expect((await menu.getByRole('link').allInnerTexts()).at(-3)).toBe('Branding');
  await expect(menu.getByRole('link', { name: 'Branding' })).toHaveAttribute('aria-current', 'page');

  // A link to something that is not on the website waits until it is.
  page.on('dialog', (d) => d.accept());
  const { data } = await db.from('services').insert({ title: 'Menu service', slug: 'menu-service', summary: 'For the menu test.', intro: 'An introduction.' }).select('id').single();
  await openEditor(page, 'global/header');
  await page.getByRole('button', { name: 'Add menu link' }).click();
  await link.getByLabel('Text').fill('Menu service');
  await link.getByLabel('Address').fill('/services/menu-service');
  await publish(page);
  const header = async () => (await html(page, '/')).split('</header>')[0];
  expect(await header()).not.toContain('/services/menu-service');
  await openEditor(page, `services/${data!.id}`);
  await publish(page);
  expect(await header()).toContain('/services/menu-service');
  await page.getByLabel(/^Web address/).fill('moved-service');
  await publish(page);
  expect(await header()).toContain('/services/menu-service'); // the old address still leads there
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Services' })).toBeVisible();
  expect(await header()).not.toContain('/services/menu-service');
});

test('contact details appear across the website once they are valid', async ({ page }) => {
  await openEditor(page, 'global/contact');
  await page.getByLabel('Phone number', { exact: true }).fill('98765 43210');
  await publishButton(page).click();
  await expect(page.getByText('Phone number: start with + and the country code').first()).toBeVisible();
  await page.getByLabel('Phone number', { exact: true }).fill('+91 00000 00000');
  await page.getByLabel('WhatsApp number', { exact: true }).fill('+91 00000 00001');
  await publish(page);
  const contact = await html(page, '/contact');
  expect(contact).toContain('href="tel:+910000000000"');
  expect(contact).toContain('href="https://wa.me/910000000001"');
});

test('statistics stay hidden until they are entered and switched on', async ({ page }) => {
  expect(await html(page, '/about')).not.toContain('Test projects');
  await openEditor(page, 'global/stats');
  for (const [value, label] of [['12', 'Test projects'], ['99', 'Hidden figure']]) {
    await page.getByRole('button', { name: 'Add statistic' }).click();
    await page.getByLabel(/^Figure/).fill(value);
    await page.getByLabel(/^What it counts/).fill(label);
    await expect(page.getByLabel('Show on the website')).toBeChecked();
  }
  await page.getByLabel('Show on the website').uncheck();
  await publish(page);
  const about = await html(page, '/about');
  expect(about).toContain('Test projects');
  expect(about).not.toContain('Hidden figure');
});

test('robots.txt is edited in the admin and cannot hide the whole site by accident', async ({ page }) => {
  await openEditor(page, 'global/seo');
  const rules = page.getByLabel(/^robots\.txt/);
  await rules.fill('User-agent: *\nDisallow: /');
  await publishButton(page).click();
  await expect(page.getByText('robots.txt: these rules would hide the whole site from search engines.').first()).toBeVisible();
  await rules.fill('User-agent: *\nDisallow: /admin\nDisallow: /drafts');
  await publish(page);
  expect(await html(page, '/robots.txt')).toBe('User-agent: *\nDisallow: /admin\nDisallow: /drafts\n\nSitemap: https://gra-phix.in/sitemap.xml\n');
});

test('footer text and small labels', async ({ page }) => {
  await openEditor(page, 'global/footer');
  await page.getByLabel('Agency description').fill('Footer text from the test.');
  await page.getByLabel('List the services').uncheck();
  await publish(page);
  const home = await html(page, '/');
  const footer = home.slice(home.indexOf('<footer'), home.indexOf('</footer>'));
  expect(footer).toContain('Footer text from the test.');
  expect(footer).not.toContain('/services/branding');
  await openEditor(page, 'global/labels');
  await page.getByLabel('Link to an article').fill('Open the article');
  await page.getByLabel('Heading above related articles').fill('');
  await saved(page);
  await expect(state(page)).toHaveText('Unpublished changes');
  await publish(page);
  expect(await html(page, '/insights')).toContain('Open the article');
  const { data } = await db.from('posts').select('slug').eq('published', true).limit(1).single();
  expect(outlineProblems(await html(page, `/insights/${data!.slug}`))).toEqual([]);
});
