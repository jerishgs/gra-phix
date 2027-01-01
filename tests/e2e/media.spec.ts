import { expect, test, type Page } from '@playwright/test';
import { ARTWORK } from '../../src/cms/artwork';
import { db, html, openEditor, preview, publish, refreshed, saved, shared } from './helpers';

const drop = (page: Page, name: string, mimeType: string, buffer: Buffer) => page.getByLabel('Choose files to upload').setInputFiles({ name, mimeType, buffer });
const picture = (page: Page) => page.screenshot({ clip: { x: 0, y: 0, width: 640, height: 400 } });
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"><rect width="300" height="100" fill="red"/></svg>';

// A real one-second video, recorded in the browser.
const video = async (page: Page) =>
  Buffer.from(
    await page.evaluate(async () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 320, height: 180 });
      const context = canvas.getContext('2d')!;
      const recorder = new MediaRecorder(canvas.captureStream(25), { mimeType: 'video/webm' });
      const parts: Blob[] = [];
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.start();
      for (let i = 0; i < 25; i++) {
        context.fillStyle = i % 2 ? 'red' : 'white';
        context.fillRect(0, 0, 320, 180);
        await new Promise((r) => setTimeout(r, 40));
      }
      await new Promise((r) => { recorder.onstop = r; recorder.stop(); });
      return btoa(String.fromCharCode(...new Uint8Array(await new Blob(parts).arrayBuffer())));
    }),
    'base64',
  );

test('files can be uploaded, described, found and deleted', async ({ page }) => {
  page.on('dialog', (d) => d.accept());
  await page.goto('/admin/media');
  await drop(page, 'library-photo.png', 'image/png', await picture(page));
  await expect(page.getByRole('heading', { name: 'library-photo.png' })).toBeVisible();
  await expect(page.getByText(/^640 × 400 pixels/)).toBeVisible();
  await page.getByLabel('Alternative text').fill('A red poster on a wall');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  await drop(page, 'library-mark.svg', 'image/svg+xml', Buffer.from(SVG));
  await expect(page.getByText(/^1000 × 333 pixels/)).toBeVisible();
  await drop(page, 'library-clip.webm', 'video/webm', await video(page));
  await expect(page.getByText(/^320 × 180 pixels/)).toBeVisible();

  await page.getByLabel('Search files').fill('red poster');
  const list = page.locator('ul button[aria-pressed]');
  await expect(list).toHaveCount(1);
  await list.click();
  const { data } = await db.from('media').select('path').eq('name', 'library-photo.png').single();
  const address = `${process.env.SUPABASE_URL}/storage/v1/object/public/media/${data!.path}`;
  expect((await page.request.get(address)).status()).toBe(200);
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No files match your search.')).toBeVisible();
  expect((await page.request.get(address)).ok()).toBe(false);
});

test('the artwork made for the website is always in the library', async ({ page }) => {
  await page.goto('/admin/media');
  for (const { name, path } of ARTWORK) {
    const file = page.locator('ul button[aria-pressed]').filter({ has: page.getByText(name, { exact: true }) });
    await file.scrollIntoViewIfNeeded();
    await expect.poll(() => file.locator('img, video').evaluate((el) => (el as HTMLImageElement).naturalWidth || (el as HTMLVideoElement).videoWidth), path).toBeGreaterThan(0);
  }
  await page.getByLabel('Search files').fill('red among many');
  const list = page.locator('ul button[aria-pressed]');
  await expect(list).toHaveCount(1);
  await list.click();
  await expect(page.getByText('It cannot be changed or deleted here.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
});

test('unsuitable files are refused with the reason', async ({ page }) => {
  await page.goto('/admin/media');
  await drop(page, 'notes.txt', 'text/plain', Buffer.from('hello'));
  await expect(page.getByText('notes.txt: Use a JPG, PNG, WebP, AVIF, GIF or SVG image, or an MP4 or WebM video.')).toBeVisible();
  await drop(page, 'huge.png', 'image/png', Buffer.alloc(15 * 1024 * 1024 + 1));
  await expect(page.getByText('huge.png: This file is too large. The limit for images is 15 MB.')).toBeVisible();
  await drop(page, 'broken.png', 'image/png', Buffer.from('not a picture'));
  await expect(page.getByText('broken.png: This file could not be opened. It may be damaged.')).toBeVisible();
});

test('images and videos in a project reach the website, and are protected while in use', async ({ page }) => {
  page.on('dialog', (d) => d.accept());
  await page.goto('/admin/projects');
  await page.getByLabel(/^New /).fill('Picture project');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.getByLabel(/^Category/).fill('Websites');
  await page.getByLabel(/^Summary/).fill('With pictures.');
  const main = page.getByRole('group', { name: 'Main image' });
  await main.getByRole('button', { name: 'Choose image' }).click();
  await drop(page, 'project-cover.png', 'image/png', await picture(page)); // one upload is chosen straight away
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(main.getByRole('button', { name: 'Replace' })).toBeFocused(); // back where the visitor was
  await main.getByLabel('Alternative text').fill('The finished cover');
  await page.getByRole('button', { name: 'Add image' }).click();
  await page.getByRole('group', { name: 'Image (required)' }).getByRole('button', { name: 'Choose image' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /project-cover\.png/ }).click(); // reuse from the library
  await page.getByRole('button', { name: 'Add image' }).click();
  await page.getByRole('group', { name: 'Image (required)' }).getByRole('button', { name: 'Choose image' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^One red among many/ }).click(); // or from the site's own artwork
  await saved(page);
  await expect(preview(page).getByAltText('The finished cover')).toBeVisible();
  await publish(page);
  await refreshed(page, '/portfolio/picture-project', 'The finished cover');
  await page.goto('/portfolio/picture-project');
  const cover = page.getByAltText('The finished cover');
  await expect.poll(() => cover.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  await expect(page.locator('main img[src*="art%2Fglance.jpg"]')).toHaveCount(1);
  expect(await shared(page, '/portfolio/picture-project')).toEqual({ address: expect.stringMatching(/^https:\/\/gra-phix\.in\/.+\.png/), type: 'image/png', small: true });

  await page.goto('/admin/media');
  await page.getByRole('button', { name: /project-cover\.png/ }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('This file is still used in: Picture project.')).toBeVisible();
});

test('an upload that finishes late does not close a newer dialog', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/storage/v1/object/upload/**', async (route) => { await held; await route.continue(); });
  await openEditor(page, 'global/header');
  await page.getByRole('group', { name: 'Logo for light backgrounds' }).getByRole('button', { name: 'Choose image' }).click();
  await drop(page, 'slow-upload.png', 'image/png', await picture(page));
  await expect(page.getByText('slow-upload.png:')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('group', { name: 'Logo for dark backgrounds' }).getByRole('button', { name: 'Choose image' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  release();
  await expect.poll(async () => (await db.from('media').select('id').eq('name', 'slow-upload.png')).data!.length).toBe(1);
  await page.waitForTimeout(500);
  await expect(page.getByRole('dialog')).toBeVisible();
});
