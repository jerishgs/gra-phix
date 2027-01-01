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

// Another screen size, once the page has been laid out for it, the loading screen has gone and everything
// that moves into place has arrived.
export async function resize(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.waitForFunction((w) => window.innerWidth === w && !document.documentElement.dataset.loading, width);
  await arrived(page);
}

const arrived = (page: Page) => page.evaluate(async () => {
  await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
  const moving = document.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline && a.effect!.getComputedTiming().iterations !== Infinity);
  await Promise.all(moving.map((a) => a.finished.catch(() => {})));
});

// What a visitor cannot see or read in full: texts, pictures and controls that reach past the edge of the
// screen, and texts that are cut off by the box they are in or lie on top of another text. Sections with a
// picture behind them cut off what is too wide, so the page does not even scroll sideways.
export const misplaced = (page: Page) => page.evaluate(() => {
  // Windows through which something longer passes while the visitor scrolls.
  const WINDOWS = '.gallery-view, .feed-screen, .browser-page, .handheld-page';
  const found = new Set<string>();
  const lines: { el: Element; name: string; box: DOMRect }[] = [];
  const shown = (el: Element) => el.checkVisibility({ visibilityProperty: true }) && !el.closest(`.sr-only, .loader, .whatsapp, dialog:not([open]), ${WINDOWS}`);
  const check = (el: Element, name: string, box: DOMRect) => {
    if (box.width <= 1 || box.height <= 1) return;
    for (let around: Element | null = el; around; around = around.parentElement) {
      const { overflowX, clipPath } = getComputedStyle(around);
      if (/auto|scroll/.test(overflowX)) return; // can be scrolled to
      const inset = clipPath.match(/^inset\(([\d.px ]+)\)$/)?.[1].split(' ').map(parseFloat);
      if (around === document.body || (!inset && !/hidden|clip/.test(overflowX))) continue;
      const [top, right = top, bottom = top, left = right] = inset ?? [0];
      const limit = around.getBoundingClientRect();
      if (box.left < limit.left + left - 1 || box.right > limit.right - right + 1 || box.top < limit.top + top - 1 || box.bottom > limit.bottom - bottom + 1) found.add(`${name} is cut off by .${around.classList[0]}`);
    }
    if (box.left < -1 || box.right > document.documentElement.clientWidth + 1) found.add(`${name} reaches from ${Math.round(box.left)} to ${Math.round(box.right)}`);
  };
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
    const el = text.parentElement!;
    if (!text.data.trim() || !shown(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    const name = `#${el.closest('[id]')?.id ?? ''} "${text.data.trim().slice(0, 40)}"`;
    const end = el.closest('[class*="line-clamp"]')?.getBoundingClientRect().bottom ?? Infinity;
    for (const { x, y, width, height } of range.getClientRects()) {
      // The letters themselves, from the top of a capital to the foot of a "g".
      const box = new DOMRect(x, y + height * 0.24, width, height * 0.7);
      if (box.top > end) break; // the line before ends in "…" on purpose
      if (box.bottom > end + 1) found.add(`${name} is cut off below`);
      check(el, name, box);
      lines.push({ el, name, box });
    }
  }
  // Of a picture that is larger than its frame, the frame counts.
  for (const el of document.querySelectorAll('img, video, svg, a, button, input, textarea, select')) {
    if (!shown(el) || el.closest('[aria-hidden="true"]')) continue;
    const box = (el.closest('.expand > li') ?? el).getBoundingClientRect();
    if (box.width > 1 && (box.left < -1 || box.right > document.documentElement.clientWidth + 1) && !el.closest('.gallery-row')) found.add(`${el.outerHTML.slice(0, 80)} reaches from ${Math.round(box.left)} to ${Math.round(box.right)}`);
  }
  lines.sort((a, b) => a.box.top - b.box.top);
  lines.forEach((a, i) => {
    for (const b of lines.slice(i + 1)) {
      if (b.box.top >= a.box.bottom) break;
      const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
      const down = Math.min(a.box.bottom, b.box.bottom) - b.box.top;
      if (across > 2 && down > 2 && !a.el.contains(b.el) && !b.el.contains(a.el)) found.add(`${a.name} lies on ${b.name}`);
    }
  });
  return [...found];
});

// Words that do not fit into their line and break in the middle.
export const broken = (page: Page, part = 'body') => page.evaluate((part) => {
  const texts = document.createTreeWalker(document.querySelector(part)!, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
    if (!text.parentElement!.checkVisibility()) continue;
    for (const word of text.data.matchAll(/[^\s\u00ad\u2013\u2014/-]+/g)) {
      const range = document.createRange();
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      if (new Set([...range.getClientRects()].filter((r) => r.width).map((r) => Math.round(r.top))).size > 1) found.push(word[0]);
    }
  }
  return found;
}, part);

// Lines of text that are never on the screen as a whole while a visitor scrolls past, for sections in which
// something moves sideways or through a window. "step": how far apart the places are at which it looks.
export async function unseen(page: Page, section: string, step: number): Promise<string[]> {
  // What appears once has to have appeared; the visitor may take longer than this check.
  await page.evaluate(async (section) => {
    const { top, height } = document.querySelector(section)!.getBoundingClientRect();
    const start = top + scrollY;
    for (let y = start - innerHeight; y < start + height; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
    }
  }, section);
  await arrived(page);
  return page.evaluate(passing, { section, step });
}

const passing = async ({ section, step }: { section: string; step: number }) => {
  const root = document.querySelector(section)!;
  const frame = () => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const lines: { text: Text; windows: Element[]; most: number[] }[] = [];
  for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
    const el = text.parentElement!;
    if (!text.data.trim() || !el.checkVisibility({ visibilityProperty: true }) || el.closest('.sr-only, [aria-hidden="true"]')) continue;
    const windows: Element[] = [];
    for (let around: Element | null = el; around && around !== document.body; around = around.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(around).overflow)) windows.push(around);
    lines.push({ text, windows, most: [] });
  }
  const start = root.getBoundingClientRect().top + scrollY;
  for (let y = start - innerHeight; y < start + (root as HTMLElement).offsetHeight; y += step) {
    scrollTo({ top: y, behavior: 'instant' });
    await frame();
    const under = document.querySelector('.site-header')!.getBoundingClientRect().bottom;
    for (const { text, windows, most } of lines) {
      const limits = [new DOMRect(0, under, document.documentElement.clientWidth, innerHeight - under), ...windows.map((w) => w.getBoundingClientRect())];
      const range = document.createRange();
      range.selectNodeContents(text);
      [...range.getClientRects()].forEach((line, i) => {
        // The letters themselves, from the top of a capital to the foot of a "g".
        const [top, bottom] = [line.top + line.height * 0.24, line.top + line.height * 0.94];
        const across = Math.min(line.right, ...limits.map((l) => l.right)) - Math.max(line.left, ...limits.map((l) => l.left));
        const down = Math.min(bottom, ...limits.map((l) => l.bottom)) - Math.max(top, ...limits.map((l) => l.top));
        most[i] = Math.max(most[i] ?? 0, (Math.max(0, across) / line.width) * (Math.max(0, down) / (bottom - top)));
      });
    }
  }
  return lines.flatMap(({ text, most }) => {
    const missing = most.flatMap((part, i) => (part < 0.97 ? [i + 1] : []));
    return missing.length ? [`"${text.data.trim().slice(0, 40)}" line ${missing.join(', ')} of ${most.length}`] : [];
  });
};

// Texts that are hard to read on the picture behind them. Accessibility checkers leave these out, because
// only the finished page shows it: the letters are made invisible and compared with what is behind them.
export async function faint(page: Page): Promise<string[]> {
  const lines = await page.evaluate(async () => {
    const pictures = [...document.querySelectorAll('main img')] as HTMLImageElement[];
    for (const img of pictures) img.loading = 'eager';
    await Promise.all(pictures.map((img) => img.decode().catch(() => {})));
    const texts = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    const out: { name: string; color: string; large: boolean; patch: number; x: number; y: number; width: number; height: number }[] = [];
    for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
      const el = text.parentElement!;
      // Posts pass through the small screen of an illustration.
      if (!text.data.trim() || !el.checkVisibility({ visibilityProperty: true }) || el.closest('.sr-only, .feed-screen, [aria-hidden="true"]')) continue;
      const { color, fontSize, fontWeight } = getComputedStyle(el);
      const size = parseFloat(fontSize);
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const { x, y, width, height } of range.getClientRects()) {
        if (width > 4) out.push({ name: `#${el.closest('[id]')?.id ?? ''} "${text.data.trim().slice(0, 40)}"`, color, large: size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700), patch: size / 2, x: x + scrollX, y: y + scrollY + height * 0.2, width, height: height * 0.62 });
      }
    }
    return out;
  });
  const invisible = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; text-shadow: none !important; transition: none !important } .site-header, .whatsapp, .loader, nextjs-portal { visibility: hidden !important }' });
  const picture = (await page.screenshot({ fullPage: true })).toString('base64');
  await invisible.evaluate((style) => style.parentNode!.removeChild(style));
  return page.evaluate(async ({ lines, picture }) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(picture), (c) => c.charCodeAt(0))]));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true })!;
    const dot = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
    canvas.drawImage(bitmap, 0, 0);
    const part = (v: number) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    const light = (d: Uint8ClampedArray, i: number) => 0.2126 * part(d[i]) + 0.7152 * part(d[i + 1]) + 0.0722 * part(d[i + 2]);
    const found = new Map<string, number>();
    for (const { name, color, large, patch, x, y, width, height } of lines) {
      const [left, top, w, h] = [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y)), Math.ceil(width), Math.ceil(height)];
      if (left >= bitmap.width || top >= bitmap.height) continue;
      const { data } = canvas.getImageData(left, top, w, h);
      const [columns, rows] = [Math.max(1, Math.round(w / patch)), Math.max(1, Math.round(h / patch))];
      const patches = Array.from({ length: columns * rows }, () => [0, 0]); // as large as a letter: sum and number of points
      for (let i = 0; i < w * h; i++) {
        const at = patches[Math.floor((Math.floor(i / w) * rows) / h) * columns + Math.floor(((i % w) * columns) / w)];
        at[0] += light(data, i * 4);
        at[1]++;
      }
      dot.fillStyle = '#000';
      dot.fillStyle = color;
      dot.clearRect(0, 0, 1, 1);
      dot.fillRect(0, 0, 1, 1);
      const ink = dot.getImageData(0, 0, 1, 1).data;
      const contrasts = patches.map(([sum, n]) => {
        const ground = sum / n;
        const text = light(ink, 0) * (ink[3] / 255) + ground * (1 - ink[3] / 255); // letters can let the ground through
        return (Math.max(text, ground) + 0.05) / (Math.min(text, ground) + 0.05);
      }).sort((a, b) => a - b);
      const worst = contrasts[Math.floor(contrasts.length * 0.03)];
      if (worst < (large ? 3 : 4.5)) found.set(name, Math.min(worst, found.get(name) ?? Infinity));
    }
    return [...found].map(([name, contrast]) => `${name} ${contrast.toFixed(1)}`);
  }, { lines, picture });
}

// Every screen width the site and the admin have to fit.
export const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920];

// The page itself, and every area in it that scrolls on its own. Tables may scroll sideways.
export const tooWide = (page: Page) => page.evaluate(() => [document.documentElement, ...document.querySelectorAll('body *')]
  .filter((e) => e.scrollWidth > e.clientWidth && (e === document.documentElement || /auto|scroll/.test(getComputedStyle(e).overflowX)) && !e.querySelector(':scope > table'))
  .map((e) => `${e.tagName} ${e.className}`.slice(0, 80)));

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
// The picture that appears when the page is shared, and the file a messenger gets for it.
export async function shared(page: Page, path: string) {
  const address = (await html(page, path)).match(/property="og:image" content="([^"]+)"/)?.[1].replaceAll('&amp;', '&') ?? '';
  const file = address ? await page.request.get(address.replace('https://gra-phix.in', ''), { headers: { accept: '*/*' } }) : null;
  return { address, type: file?.headers()['content-type'], small: file?.ok() && (await file.body()).length < 600_000 };
}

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
