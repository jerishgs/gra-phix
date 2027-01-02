import { isArtwork } from './artwork.ts';

// Field definitions. One description of each editable field drives three things: the form
// control in the admin, what the server accepts, and the TypeScript type the page receives.

export type ImageValue = { id: string; path: string; alt: string; width: number; height: number };
export type LinkValue = { label: string; href: string };

type Base = { label: string; help?: string; required?: boolean };
type TextKind = 'text' | 'textarea' | 'richtext' | 'href' | 'slug' | 'date';
type TextField = { [K in TextKind]: Base & { kind: K; max?: number; suggest?: readonly string[] } }[TextKind];

export type Field =
  | TextField
  | (Base & { kind: 'number'; min: number; max: number })
  | (Base & { kind: 'toggle'; default?: boolean })
  | (Base & { kind: 'select'; options: Readonly<Record<string, string>>; default?: string })
  | (Base & { kind: 'link' })
  | (Base & { kind: 'image' })
  | (Base & { kind: 'video' })
  | (Base & { kind: 'list'; item: string; of: Fields; max?: number })
  | (Base & { kind: 'group'; of: Fields });

export type Fields = { readonly [key: string]: Field };

export type ValueOf<F> = F extends { kind: 'toggle' }
  ? boolean
  : F extends { kind: 'number' }
    ? number
    : F extends { kind: 'select'; options: infer O }
      ? keyof O & string
      : F extends { kind: 'link' }
        ? LinkValue
        : F extends { kind: 'image' | 'video' }
          ? ImageValue | null
          : F extends { kind: 'list'; of: infer I }
            ? Values<I>[]
            : F extends { kind: 'group'; of: infer G }
              ? Values<G>
              : string;

export type Values<F> = { -readonly [K in keyof F]: ValueOf<F[K]> };

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const slugify = (text: string, max = 80) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, max).replace(/^-|-$/g, '');
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const UPLOAD_PATH = /^\d{4}\/[0-9a-f-]{36}\.(jpg|png|webp|avif|gif|svg|mp4|webm)$/;
export const isMediaPath = (path: string) => UPLOAD_PATH.test(path) || isArtwork(path);
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const MAX = { text: 200, textarea: 1000, richtext: 50_000, href: 500, slug: 120, date: 10 } as const;

const record = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

function cleanText(input: unknown, max: number, multiline: boolean): string {
  if (typeof input !== 'string') return '';
  const text = input.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, '').trim();
  return (multiline ? text : text.replace(/\s+/g, ' ')).slice(0, max);
}

// Returns the address if it is safe to use in a link, otherwise ''. Allowed: a page on this
// site, an anchor, http(s), mailto and tel. "//host" and "/\host" lead to other sites, so they
// are refused, as is every other scheme (javascript:, data: and so on).
export function safeHref(input: unknown): string {
  const href = typeof input === 'string' ? input.trim().slice(0, MAX.href) : '';
  if (/[\s\\\u0000-\u001F]/.test(href)) return '';
  if (/^(\/(?!\/)|#)/.test(href)) return href;
  if (/^(mailto:|tel:)./i.test(href)) return href;
  if (!/^https?:\/\//i.test(href)) return '';
  try {
    new URL(href);
    return href;
  } catch {
    return '';
  }
}

export function cleanMedia(input: unknown): ImageValue | null {
  const v = record(input);
  const size = (n: unknown) => Math.min(20_000, Math.max(1, Math.round(Number(n)) || 1));
  if (typeof v.id !== 'string' || !UUID.test(v.id) || typeof v.path !== 'string' || !isMediaPath(v.path)) return null;
  return { id: v.id, path: v.path, alt: cleanText(v.alt, 300, false), width: size(v.width), height: size(v.height) };
}

function cleanField(field: Field, input: unknown): unknown {
  switch (field.kind) {
    case 'textarea':
    case 'richtext':
      return cleanText(input, field.max ?? MAX[field.kind], true);
    case 'text':
    case 'date':
      return cleanText(input, field.max ?? MAX[field.kind], false);
    case 'slug':
      return cleanText(input, field.max ?? MAX.slug, false).toLowerCase();
    case 'href':
      return safeHref(input);
    case 'number':
      return Math.min(field.max, Math.max(field.min, Math.round(Number(input)) || field.min));
    case 'toggle':
      return typeof input === 'boolean' ? input : (field.default ?? false);
    case 'select':
      return typeof input === 'string' && Object.hasOwn(field.options, input) ? input : (field.default ?? Object.keys(field.options)[0]);
    case 'link': {
      const v = record(input);
      return { label: cleanText(v.label, 60, false), href: safeHref(v.href) };
    }
    case 'image':
    case 'video':
      return cleanMedia(input);
    case 'list':
      return (Array.isArray(input) ? input : []).slice(0, field.max ?? 24).map((item) => clean(field.of, item));
    case 'group':
      return clean(field.of, input);
  }
}

// Turns anything into a valid value for these fields: unknown keys are dropped, wrong types
// are replaced and long text is cut. Used before saving and when reading, so a page never
// receives something it cannot render.
export function clean<const F extends Fields>(fields: F, input: unknown): Values<F> {
  const source = record(input);
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, cleanField(field, source[key])])) as Values<F>;
}

export type Problem = { path: string; message: string };

// Rules out days that do not exist: JavaScript would read 31 February as 3 March.
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).getUTCDate() === Number(v.slice(8));

const isEmpty = (field: Field, value: unknown) =>
  field.kind === 'link' ? !record(value).label || !record(value).href : Array.isArray(value) ? value.length === 0 : value === '' || value === null;

// What still has to be fixed before publishing. A draft may be incomplete.
export function problems(fields: Fields, value: unknown, path = ''): Problem[] {
  const source = record(value);
  return Object.entries(fields).flatMap(([key, field]): Problem[] => {
    const at = path ? `${path}.${key}` : key;
    const v = source[key];
    if (field.kind === 'link' && Boolean(record(v).label) !== Boolean(record(v).href)) {
      return [{ path: at, message: `${field.label}: fill in both the text and the address, or clear both.` }];
    }
    if (isEmpty(field, v)) return field.required ? [{ path: at, message: field.kind === 'list' ? `Add at least one ${field.item.toLowerCase()}.` : `${field.label} is missing.` }] : [];
    if (field.kind === 'slug' && !SLUG.test(String(v))) return [{ path: at, message: `${field.label}: use lower-case letters, numbers and hyphens.` }];
    if (field.kind === 'date' && !isDate(String(v))) return [{ path: at, message: `${field.label}: enter a valid date.` }];
    if (field.kind === 'group') return problems(field.of, v, at);
    if (field.kind === 'list') return (v as unknown[]).flatMap((item, i) => problems(field.of, item, `${at}.${i}`));
    return [];
  });
}
