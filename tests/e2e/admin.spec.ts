import { expect, test } from '@playwright/test';
import { EMAIL, PASSWORD, TEMPORARY, createAdmin, db, signIn, watch } from './helpers';

const ADMIN_PAGES = ['/admin', '/admin/enquiries', '/admin/pages', '/admin/services', '/admin/projects', '/admin/posts', '/admin/media', '/admin/settings', '/admin/account', '/admin/content/page/home', '/admin/content/global/header'];

test.describe('signed out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('every admin page and the preview lead to the sign-in page', async ({ page }) => {
    for (const path of [...ADMIN_PAGES, '/admin/preview', '/admin/preview/about']) {
      const response = await page.goto(path);
      expect(new URL(page.url()).pathname, path).toBe('/admin/login');
      expect(response!.headers()['x-robots-tag']).toContain('noindex');
    }
  });

  test('wrong passwords are refused, and five in a row lock the account', async ({ page }) => {
    createAdmin('locked@example.com');
    await signIn(page, 'nobody@example.com', 'Wrong-Password-1');
    await expect(page.getByText('Email or password is incorrect.')).toBeVisible();
    for (let i = 0; i < 5; i++) {
      await signIn(page, 'locked@example.com', `Wrong-Password-${i}`);
      await expect(page.getByText('Email or password is incorrect.')).toBeVisible();
    }
    await signIn(page, 'locked@example.com', TEMPORARY);
    await expect(page.getByText('Too many failed attempts.')).toBeVisible();
  });

  test('signing out ends the session', async ({ page, context }) => {
    await signIn(page, EMAIL, PASSWORD);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    const old = await context.cookies();
    expect(old.find((c) => c.name === 'gx_session')).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax' });
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await context.addCookies(old); // a copied cookie is useless afterwards
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test('every admin page opens without errors', async ({ page }) => {
  const errors = watch(page);
  for (const path of ADMIN_PAGES) {
    expect((await page.goto(path))!.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
  expect(errors).toEqual([]);
  expect((await page.goto('/admin/content/page/unknown'))!.status()).toBe(404);
  expect((await page.goto('/admin/unknown'))!.status()).toBe(404);
});

test('enquiries can be found, opened and updated', async ({ page }) => {
  const enquiry = { name: 'Priya Test', email: 'priya@example.com', phone: '+91 00000 00002', company: 'Example Ltd', website: 'example.com', service: 'Branding', budget: '', message: 'Line one\nLine two' };
  const { data, error } = await db.from('enquiries').insert(enquiry).select('id').single();
  expect(error).toBeNull();
  await page.goto('/admin/enquiries?q=priya&status=new');
  await page.getByRole('link', { name: 'Priya Test' }).click();
  await expect(page.getByRole('heading', { name: 'Priya Test' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'example.com', exact: true })).toHaveAttribute('href', 'https://example.com');
  await page.getByLabel('Status').selectOption('contacted');
  await page.getByLabel(/notes/i).fill('Called back.');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  const { data: after } = await db.from('enquiries').select('status, internal_notes').eq('id', data!.id).single();
  expect(after).toEqual({ status: 'contacted', internal_notes: 'Called back.' });
  await page.goto('/admin/enquiries?q=priya&status=new');
  await expect(page.getByRole('link', { name: 'Priya Test' })).toHaveCount(0);
});
