import { expect, test } from '@playwright/test';
import { EMAIL, PASSWORD, TEMPORARY, createAdmin, signIn } from './helpers';

test('a new administrator must replace the temporary password first', async ({ page }) => {
  createAdmin(EMAIL);
  await signIn(page, EMAIL, TEMPORARY);
  await expect(page).toHaveURL(/\/admin\/account/);
  for (const path of ['/admin', '/admin/pages', '/admin/content/page/home', '/admin/preview']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/account/);
  }
  await page.getByLabel('Current password').fill(TEMPORARY);
  await page.getByLabel('New password', { exact: true }).fill(PASSWORD);
  await page.getByLabel(/^(Repeat|Confirm)/).fill(PASSWORD);
  await page.getByRole('button', { name: /password/i }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await signIn(page, EMAIL, PASSWORD);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.context().storageState({ path: 'test-results/admin.json' });
});
