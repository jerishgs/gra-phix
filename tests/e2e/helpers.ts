import { execFileSync, spawn } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import { expect, type Page } from '@playwright/test';

export const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

// Accounts that exist only in the local test database.
export const TEMPORARY = 'Temporary-Pass-1';
export const PASSWORD = 'Changed-Pass-22';
export const EMAIL = 'editor@example.com';

export function createAdmin(email: string) {
  execFileSync('node', ['scripts/create-admin.mjs'], { env: { ...process.env, ADMIN_EMAIL: email, ADMIN_TEMP_PASSWORD: TEMPORARY }, stdio: 'pipe' });
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

// Another screen size, once the page has been laid out for it.
export async function resize(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
}

// Every screen width the site and the admin have to fit.
export const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920];

/* ---------- editor ---------- */
export const publishButton = (page: Page) => page.getByRole('button', { name: 'Publish', exact: true });
export const state = (page: Page) => page.locator('header p[role="status"]');
export const preview = (page: Page) => page.frameLocator('iframe');

export async function openEditor(page: Page, key: string) {
  await page.goto(`/admin/content/${key}`);
  await expect(publishButton(page)).toBeVisible();
}

// The editor saves by itself shortly after the last change.
export const saved = (page: Page) => expect(state(page)).toHaveText(/^(Unpublished changes|Not published|Live)$/);

export async function publish(page: Page) {
  await publishButton(page).click();
  await expect(page.getByText('Published. The website is up to date.')).toBeVisible();
}

export const html = async (page: Page, path: string) => (await page.request.get(path)).text();

// A page as visitors get it, once it contains the text. Publishing refreshes every page at once;
// only a page that is being built at that moment follows some seconds later. Here that happens
// often, because the tests publish side by side.
export async function refreshed(page: Page, path: string, text: string) {
  let source = '';
  await expect.poll(async () => (source = await html(page, path)), `${path} shows "${text}"`).toContain(text);
  return source;
}

// Holds up every page that lists articles, as a slow database would.
export function holdArticles(seconds: number) {
  const [container] = execFileSync('docker', ['ps', '--filter', 'name=supabase_db_', '--format', '{{.Names}}'], { encoding: 'utf8' }).split('\n');
  spawn('docker', ['exec', container, 'psql', '-U', 'postgres', '-c', `begin; lock table public.posts in access exclusive mode; select pg_sleep(${seconds}); commit;`]);
}

// The page's outline is fine when no heading is empty and none is more than one level below the last.
export function outlineProblems(source: string): string[] {
  const headings = [...source.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map(([, level, text]) => ({ level: Number(level), text: text.replace(/<[^>]+>/g, '').trim() }));
  return headings.flatMap((h, i) => [
    ...(h.text ? [] : [`h${h.level} number ${i + 1} is empty`]),
    ...(h.level > (headings[i - 1]?.level ?? 0) + 1 ? [`"${h.text}" is an h${h.level} after ${i ? `an h${headings[i - 1].level}` : 'nothing'}`] : []),
  ]);
}

// Collects anything the browser reports as an error.
export function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

// Notes everything that jumps from now on. What moves behind the loading screen is seen by nobody, but
// counts in the total. Every page starts anew.
export async function watchShifts(page: Page) {
  await page.addInitScript(() => {
    const seen = { shifts: [] as string[], total: 0 };
    let opened = sessionStorage.getItem('opened') ? 0 : Infinity; // only the first page has a loading screen
    window.addEventListener('opening', () => { opened = performance.now(); });
    Object.assign(window, { seen });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources: { node: Node | null }[] })[]) {
        if (e.hadRecentInput) continue;
        seen.total += e.value;
        if (e.value > 0.001 && e.startTime > opened) seen.shifts.push(`${e.value.toFixed(3)} ${e.sources.map((s) => (s.node as Element | null)?.outerHTML?.slice(0, 80)).join(' | ')}`);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  return () => page.evaluate(() => (window as unknown as { seen: { shifts: string[]; total: number } }).seen);
}

// Goes down the page as a visitor would.
export async function walk(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 300) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
}
