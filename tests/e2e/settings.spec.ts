import { expect, test } from '@playwright/test';
import { db, holdArticles, html, openEditor, outlineProblems, publish, publishButton, refreshed, saved, shared, state } from './helpers';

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
  const menu = page.getByRole('navigation', { name: 'Main' }).first();
  await expect(async () => {
    await page.goto('/services/branding');
    expect((await menu.getByRole('link').allInnerTexts()).at(-3)).toBe('Branding');
  }).toPass();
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
  await expect.poll(header).not.toContain('/services/menu-service');
  await openEditor(page, `services/${data!.id}`);
  await publish(page);
  await expect.poll(header).toContain('/services/menu-service');
  await page.getByLabel(/^Web address/).fill('moved-service');
  await publish(page);
  await expect.poll(header).toContain('/services/menu-service'); // the old address still leads there
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Services' })).toBeVisible();
  await expect.poll(header).not.toContain('/services/menu-service');
});

test('contact details appear across the website once they are valid', async ({ page }) => {
  await openEditor(page, 'global/contact');
  await page.getByLabel('Phone number', { exact: true }).fill('98765 43210');
  await publishButton(page).click();
  await expect(page.getByText('Phone number: start with + and the country code').first()).toBeVisible();
  await page.getByLabel('Phone number', { exact: true }).fill('+91 00000 00000');
  await page.getByLabel('WhatsApp number', { exact: true }).fill('+91 00000 00001');
  await publish(page);
  const contact = await refreshed(page, '/contact', 'href="tel:+910000000000"');
  expect(contact).toContain('href="https://wa.me/910000000001"');
  // The fixed WhatsApp button covers neither the buttons at the top of the homepage, nor the text on
  // the picture of a project, nor the last lines of a page.
  await refreshed(page, '/', 'class="whatsapp"');
  await page.goto('/');
  const isClearOf = (selector: string, end: boolean) => page.evaluate(([selector, end]) => {
    window.scrollTo({ top: end ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
    const sign = document.querySelector('.whatsapp')!.getBoundingClientRect();
    return [...document.querySelectorAll(selector as string)].every((el) => {
      const box = el.getBoundingClientRect();
      return box.right <= sign.left || box.left >= sign.right || box.bottom <= sign.top || box.top >= sign.bottom;
    });
  }, [selector, end] as const);
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [820, 1180], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => isClearOf('#hero .btn', false), `top at ${width}`).toBe(true);
    await expect.poll(() => isClearOf('footer .container-page > :last-child > *', true), `end at ${width}`).toBe(true);
  }
  const cover = { id: 'a27f0000-0000-4000-8000-000000000030', path: 'art/stationery.jpg', alt: '', width: 1600, height: 1200 };
  const row = { title: 'Covered by nothing', category: 'Test buttons', summary: 'Only for the test. '.repeat(4), published: true };
  expect((await db.from('projects').upsert([{ ...row, slug: 'button-picture', cover }, { ...row, slug: 'button-plain', cover: null }], { onConflict: 'slug' })).error).toBeNull();
  for (const slug of ['button-picture', 'button-plain']) {
    await page.goto(`/portfolio/${slug}`);
    for (const [width, height] of [[320, 568], [390, 844], [844, 390], [820, 1180], [1024, 600], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await expect.soft.poll(() => isClearOf('.project-opening :is(h1, p)', false), { message: `${slug} at ${width}`, timeout: 2000 }).toBe(true);
    }
  }
});

test('statistics stay hidden until they are entered and switched on', async ({ page }) => {
  await expect.poll(() => html(page, '/about')).not.toContain('Test projects');
  await openEditor(page, 'global/stats');
  for (const [value, label] of [['1,250,000+', 'Test projects'], ['99', 'Hidden figure']]) {
    await page.getByRole('button', { name: 'Add statistic' }).click();
    await page.getByLabel(/^Figure/).fill(value);
    await page.getByLabel(/^What it counts/).fill(label);
    await expect(page.getByLabel('Show on the website')).toBeChecked();
  }
  await page.getByLabel('Show on the website').uncheck();
  await publish(page);
  const about = await refreshed(page, '/about', 'Test projects');
  expect(about).not.toContain('Hidden figure');
  // However long, a figure stays on one line of the narrowest phone.
  await refreshed(page, '/', 'Test projects');
  await page.goto('/');
  const figure = page.locator('#impact strong');
  // It counts up once it comes into view, and ends on exactly what was entered.
  await expect(page.locator('.loader')).toBeHidden();
  await expect(figure).toHaveText('1,250,000+');
  await figure.evaluate((el) => {
    const counted: string[] = [];
    Object.assign(window, { counted });
    new MutationObserver(() => counted.push(el.textContent!)).observe(el, { childList: true, characterData: true, subtree: true });
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  const counted = () => page.evaluate(() => (window as unknown as { counted: string[] }).counted);
  await expect.poll(async () => (await counted()).at(-1)).toBe('1,250,000+');
  const values = (await counted()).map((text) => Number(text.replace(/[^\d-]/g, '')));
  expect(values[0]).toBe(0);
  expect(values.length).toBeGreaterThan(10);
  expect(values).toEqual([...values].sort((a, b) => a - b));
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const size = () => figure.evaluate((el) => ({ over: el.scrollWidth - el.clientWidth, lines: Math.round(el.clientHeight / parseFloat(getComputedStyle(el).fontSize)) }));
    await expect.poll(size, `at ${width}`).toEqual({ over: 0, lines: 1 });
  }
});

test('robots.txt is edited in the admin and cannot hide the whole site by accident, and pages without a picture are shared with the default one', async ({ page }) => {
  await openEditor(page, 'global/seo');
  const rules = page.getByLabel(/^robots\.txt/);
  await rules.fill('User-agent: *\nDisallow: /');
  await publishButton(page).click();
  await expect(page.getByText('robots.txt: these rules would hide the whole site from search engines.').first()).toBeVisible();
  await rules.fill('User-agent: *\nDisallow: /admin\nDisallow: /drafts');
  await publish(page);
  await expect.poll(() => html(page, '/robots.txt')).toBe('User-agent: *\nDisallow: /admin\nDisallow: /drafts\n\nSitemap: https://gra-phix.in/sitemap.xml\n');

  const project = { slug: 'shared-plain', title: 'Without a picture', category: 'Test sharing', summary: 'Only for the test.', published: true };
  expect((await db.from('projects').upsert(project, { onConflict: 'slug' })).error).toBeNull();
  expect((await shared(page, '/portfolio/shared-plain')).address).toBe('');
  await page.getByRole('group', { name: 'Default image for social sharing' }).getByRole('button', { name: 'Choose image' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^One red among many/ }).click();
  await publish(page);
  await expect.poll(() => shared(page, '/portfolio/shared-plain')).toEqual({ address: expect.stringContaining('glance.jpg'), type: 'image/jpeg', small: true });
  expect((await shared(page, '/portfolio')).address).toContain('portfolio-wide.jpg');
});

test('footer text and small labels', async ({ page }) => {
  await openEditor(page, 'global/footer');
  const text = `Footer text ${Date.now()}`;
  await page.getByLabel('Agency description').fill(text);
  await page.getByLabel('List the services').uncheck();
  await publish(page);
  const home = await refreshed(page, '/', text);
  expect(home.slice(home.indexOf('<footer'), home.indexOf('</footer>'))).not.toContain('/services/branding');

  // A page that is being built at the moment of publishing does not keep the old text.
  holdArticles(4);
  await page.waitForTimeout(700);
  await page.getByLabel('Agency description').fill(`Second ${text}`);
  await publish(page);
  const building = html(page, '/');
  await page.waitForTimeout(700);
  await page.getByLabel('Agency description').fill(`Third ${text}`);
  await publish(page);
  await building;
  await refreshed(page, '/', `Third ${text}`);

  await openEditor(page, 'global/labels');
  await page.getByLabel('Link to an article on the Insights page').fill('Open the article');
  await page.getByLabel('Heading above related articles').fill('');
  await saved(page);
  await expect(state(page)).toHaveText('Unpublished changes');
  await publish(page);
  await expect.poll(() => html(page, '/insights')).toContain('Open the article');
  const { data } = await db.from('posts').select('slug').eq('published', true).limit(1).single();
  expect(outlineProblems(await html(page, `/insights/${data!.slug}`))).toEqual([]);
});
