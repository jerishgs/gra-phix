'use client';

import { createContext, useContext, useId, useRef, useState, type ReactNode } from 'react';
import { SLUG, safeHref, type Field, type Fields, type ImageValue, type LinkValue } from '@/cms/fields';
import { imageMarkdown } from '@/cms/markdown';
import { Thumbnail, useMedia } from '../MediaLibrary';
import { Icon, button, iconButton, inputStyle, type IconName } from '../ui';

// One control for each kind of field. A change is a function of the previous value, so an
// answer that arrives late (an upload, for example) never overwrites newer typing.
export type Change = (previous: unknown) => unknown;
type Update = (change: Change) => void;
// "quiet" hides the label from view, where the line above already says the same.
type ControlProps<K extends Field['kind'] = Field['kind']> = { field: Extract<Field, { kind: K }>; value: unknown; update: Update; path: string; quiet?: boolean };

export type Page = { href: string; name: string; live: boolean };
export const EditorInfo = createContext<{ errors: ReadonlyMap<string, string>; pages: Page[] }>({ errors: new Map(), pages: [] });

type Bag = Record<string, unknown>;
const bag = (v: unknown) => (v ?? {}) as Bag;
const at = (update: Update, key: string): Update => (change) => update((previous) => ({ ...bag(previous), [key]: change(bag(previous)[key]) }));

export function FieldList({ fields, value, update, path = '', quiet }: { fields: Fields; value: unknown; update: Update; path?: string; quiet?: boolean }) {
  return (
    <div className="space-y-6">
      {Object.entries(fields).map(([key, field]) => <Control key={key} field={field} value={bag(value)[key]} update={at(update, key)} path={path ? `${path}.${key}` : key} quiet={quiet} />)}
    </div>
  );
}

function Control(props: ControlProps) {
  const { field } = props;
  switch (field.kind) {
    case 'toggle':
      return <Toggle {...props} field={field} />;
    case 'link':
      return <LinkControl {...props} field={field} />;
    case 'image':
    case 'video':
      return <MediaControl {...props} field={field} />;
    case 'list':
      return <ListControl {...props} field={field} />;
    case 'group':
      return (
        <fieldset className="rounded-lg border border-black/15 p-4">
          <legend className="px-1 font-semibold">{field.label}</legend>
          <FieldList fields={field.of} value={props.value} update={props.update} path={props.path} />
        </fieldset>
      );
    case 'richtext':
      return <RichText {...props} field={field} />;
    default:
      return <Simple {...props} field={field} />;
  }
}

const labelStyle = (quiet?: boolean) => (quiet ? 'sr-only' : 'mb-1.5 block font-semibold');
const Required = ({ field }: { field: Field }) => field.required && <span className="font-normal text-muted"> (required)</span>;

/* ---------- label, help and error around a control ---------- */
function Labelled({ field, path, quiet, note, error, children }: { field: Field; path: string; quiet?: boolean; note?: ReactNode; error?: string; children: (attributes: { id: string; 'aria-describedby': string; 'aria-invalid': true | undefined }) => ReactNode }) {
  const id = useId();
  const problem = useContext(EditorInfo).errors.get(path) ?? error;
  return (
    <div>
      <label htmlFor={id} className={labelStyle(quiet)}>{field.label}<Required field={field} /></label>
      {children({ id, 'aria-describedby': `${id}-note`, 'aria-invalid': problem ? true : undefined })}
      <div id={`${id}-note`} className="space-y-1 text-sm not-empty:mt-1.5">
        {problem && <p className="text-accent-text">{problem}</p>}
        {field.help && <p className="text-muted">{field.help}</p>}
        {note}
      </div>
    </div>
  );
}

function Simple({ field, value, update, path, quiet }: ControlProps<'text' | 'textarea' | 'href' | 'slug' | 'date' | 'number' | 'select'>) {
  const text = typeof value === 'string' ? value : '';
  const set = (next: unknown) => update(() => next);
  if (field.kind === 'select') {
    return (
      <Labelled field={field} path={path}>
        {(a) => <select {...a} value={text} onChange={(e) => set(e.target.value)} className={inputStyle}>{Object.entries(field.options).map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select>}
      </Labelled>
    );
  }
  if (field.kind === 'number') {
    return (
      <Labelled field={field} path={path}>
        {(a) => <input {...a} type="number" min={field.min} max={field.max} value={Number(value)} onChange={(e) => set(e.target.valueAsNumber || field.min)} className={inputStyle} />}
      </Labelled>
    );
  }
  const left = field.max === undefined ? Infinity : field.max - text.length;
  const note = left <= 30 && <p className="text-muted">{left} characters left</p>;
  const shared = { value: text, maxLength: field.max, className: inputStyle };
  if (field.kind === 'textarea') {
    return (
      <Labelled field={field} path={path} note={note}>
        {(a) => <textarea {...a} {...shared} rows={Math.min(12, Math.max(3, Math.ceil(text.length / 42) + text.split('\n').length - 1))} onChange={(e) => set(e.target.value)} />}
      </Labelled>
    );
  }
  const error = field.kind === 'slug' && text && !SLUG.test(text) ? 'Use lower-case letters, numbers and hyphens.' : field.kind === 'href' && text && !safeHref(text) ? BAD_ADDRESS : undefined;
  return (
    <Labelled field={field} path={path} quiet={quiet} note={note} error={error}>
      {(a) => (
        <>
          <input
            {...a}
            {...shared}
            type={field.kind === 'date' ? 'date' : 'text'}
            list={field.suggest ? `${a.id}-list` : undefined}
            onChange={(e) => set(field.kind === 'slug' ? e.target.value.toLowerCase().replace(/\s/g, '-') : e.target.value)}
            onBlur={field.kind === 'href' ? () => update((v) => tidyAddress(String(v))) : undefined}
          />
          {field.suggest && <datalist id={`${a.id}-list`}>{field.suggest.map((s) => <option key={s} value={s} />)}</datalist>}
        </>
      )}
    </Labelled>
  );
}

function Toggle({ field, value, update }: ControlProps<'toggle'>) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" checked={value === true} onChange={(e) => { const { checked } = e.target; update(() => checked); }} className="mt-1 size-4.5 shrink-0 accent-ink" aria-describedby={field.help ? `${id}-help` : undefined} />
      <div>
        <label htmlFor={id} className="font-semibold">{field.label}</label>
        {field.help && <p id={`${id}-help`} className="text-sm text-muted">{field.help}</p>}
      </div>
    </div>
  );
}

/* ---------- links ---------- */
const BAD_ADDRESS = 'Start with / for a page on this site, or https:// for another website.';

// "example.com" and "name@example.com" are clear enough to complete.
function tidyAddress(address: string): string {
  const a = address.trim();
  if (!a || safeHref(a)) return a;
  if (/^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(a)) return `mailto:${a}`;
  return /^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(a) ? `https://${a}` : a;
}

function LinkControl({ field, value, update, path, quiet }: ControlProps<'link'>) {
  const id = useId();
  const { errors, pages } = useContext(EditorInfo);
  const { label = '', href = '' } = (value ?? {}) as LinkValue;
  const target = pages.find((p) => p.href === href);
  const problem = errors.get(path) ?? (href && !safeHref(href) ? BAD_ADDRESS : undefined);
  const set = (key: keyof LinkValue, next: string) => at(update, key)(() => next);
  return (
    <fieldset>
      <legend className={labelStyle(quiet)}>{field.label}<Required field={field} /></legend>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm text-muted">Text<input value={label} maxLength={60} onChange={(e) => set('label', e.target.value)} className={`${inputStyle} mt-1 text-ink`} /></label>
        <label className="text-sm text-muted">Address<input value={href} maxLength={500} list={`${id}-pages`} aria-invalid={problem ? true : undefined} aria-describedby={`${id}-note`} onChange={(e) => set('href', e.target.value)} onBlur={() => at(update, 'href')((v) => tidyAddress(String(v ?? '')))} className={`${inputStyle} mt-1 text-ink`} /></label>
        <datalist id={`${id}-pages`}>{pages.map((p) => <option key={p.href} value={p.href}>{p.name}</option>)}</datalist>
      </div>
      <div id={`${id}-note`} className="space-y-1 text-sm not-empty:mt-1.5">
        {problem && <p className="text-accent-text">{problem}</p>}
        {target && !target.live && <p className="text-muted">{target.name} is not published yet, so visitors cannot open it.</p>}
        {field.help && <p className="text-muted">{field.help}</p>}
      </div>
    </fieldset>
  );
}

/* ---------- images and videos ---------- */
function MediaControl({ field, value, update, path, quiet }: ControlProps<'image' | 'video'>) {
  const id = useId();
  const media = useMedia();
  const error = useContext(EditorInfo).errors.get(path);
  const file = value as ImageValue | null;
  const choose = async () => {
    const picked = await media.pick(field.kind);
    if (picked) update(() => picked);
  };
  return (
    <fieldset>
      <legend className={labelStyle(quiet)}>{field.label}<Required field={field} /></legend>
      <div className="flex items-center gap-4">
        {file && <Thumbnail path={file.path} base={media.base} className="aspect-4/3 w-32 rounded-md" />}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={choose} className={button}>{file ? 'Replace' : field.kind === 'image' ? 'Choose image' : 'Choose video'}</button>
          {file && <button type="button" onClick={() => update(() => null)} className={button}>Remove</button>}
        </div>
      </div>
      {file && (
        <div className="mt-3">
          <label htmlFor={id} className="text-sm font-semibold">{field.kind === 'image' ? 'Alternative text' : 'Description'}</label>
          <input id={id} value={file.alt} maxLength={300} aria-describedby={`${id}-help`} onChange={(e) => { const alt = e.target.value; update((v) => (v ? { ...(v as ImageValue), alt } : v)); }} className={`${inputStyle} mt-1`} />
          <p id={`${id}-help`} className="mt-1.5 text-sm text-muted">Describe the {field.kind} for people who cannot see it.{field.kind === 'image' && ' Leave empty if it is only decoration.'}</p>
        </div>
      )}
      <div className="space-y-1 text-sm not-empty:mt-1.5">
        {error && <p className="text-accent-text">{error}</p>}
        {field.help && <p className="text-muted">{field.help}</p>}
      </div>
    </fieldset>
  );
}

/* ---------- lists ---------- */
const blankItem = (fields: Fields): Bag => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.kind === 'toggle' ? (f.default ?? false) : f.kind === 'image' || f.kind === 'video' ? null : f.kind === 'list' ? [] : f.kind === 'link' || f.kind === 'group' ? {} : '']));
const firstText = (item: Bag): string => Object.values(item).map((v) => (typeof v === 'string' ? v : ((v as LinkValue | null)?.label ?? ''))).find(Boolean) ?? '';

export function move<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

function ListControl({ field, value, update, path }: ControlProps<'list'>) {
  const items = (Array.isArray(value) ? value : []) as Bag[];
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  const { errors } = useContext(EditorInfo);
  const problem = errors.get(path);
  const list = (change: (items: Bag[]) => Bag[]) => update((v) => change((Array.isArray(v) ? v : []) as Bag[]));
  const single = Object.keys(field.of).length === 1; // short items are edited in place
  const max = field.max ?? 24;
  return (
    <fieldset aria-describedby={problem ? id : undefined}>
      <legend className="mb-1.5 font-semibold">{field.label}<Required field={field} /></legend>
      {problem && <p id={id} className="mb-2 text-sm text-accent-text">{problem}</p>}
      {field.help && <p className="mb-2 text-sm text-muted">{field.help}</p>}
      <ul className="space-y-2">
        {items.map((item, i) => {
          const here = `${path}.${i}`;
          const name = firstText(item) || `${field.item} ${i + 1}`;
          const wrong = [...errors.keys()].some((k) => k.startsWith(`${here}.`));
          const fields = <FieldList fields={field.of} value={item} update={(change) => list((all) => all.map((x, k) => (k === i ? (change(x) as Bag) : x)))} path={here} quiet={single} />;
          return (
            <li key={i} className={`rounded-lg border bg-white ${wrong ? 'border-accent-fill' : 'border-black/15'}`}>
              <div className="flex items-center gap-0.5 py-1 pr-1 pl-3">
                {single ? (
                  <span className="flex-1 text-sm text-muted">{field.item} {i + 1}</span>
                ) : (
                  <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left font-semibold">
                    <Icon name="chevron" className={`size-4 shrink-0 transition-transform ${open === i ? 'rotate-90' : ''}`} />
                    <span className="truncate">{name}</span>
                  </button>
                )}
                <Small icon="up" label={`Move ${name} up`} disabled={i === 0} onClick={() => { list((all) => move(all, i, i - 1)); setOpen(open === i ? i - 1 : open === i - 1 ? i : open); }} />
                <Small icon="down" label={`Move ${name} down`} disabled={i === items.length - 1} onClick={() => { list((all) => move(all, i, i + 1)); setOpen(open === i ? i + 1 : open === i + 1 ? i : open); }} />
                <Small icon="trash" label={`Remove ${name}`} onClick={() => { list((all) => all.filter((_, k) => k !== i)); setOpen(null); }} />
              </div>
              {(single || open === i) && <div className="border-t border-black/10 p-3">{fields}</div>}
            </li>
          );
        })}
      </ul>
      <button type="button" disabled={items.length >= max} onClick={() => { list((all) => [...all, blankItem(field.of)]); setOpen(items.length); }} className={`${button} mt-2`}>
        <Icon name="plus" className="size-4" />Add {field.item.toLowerCase()}
      </button>
    </fieldset>
  );
}

const Small = ({ icon, label, ...props }: { icon: IconName; label: string; disabled?: boolean; onClick: () => void }) => (
  <button type="button" aria-label={label} title={label} className={iconButton} {...props}><Icon name={icon} className="size-4.5" /></button>
);

/* ---------- formatted text ---------- */
const FORMATS = [
  { label: 'Heading', line: '## ' },
  { label: 'Subheading', line: '### ' },
  { label: 'Bold', wrap: ['**', '**'], text: 'bold text' },
  { label: 'Italic', wrap: ['*', '*'], text: 'italic text' },
  { label: 'Link', wrap: ['[', '](https://)'], text: 'link text' },
  { label: 'List', line: '- ' },
  { label: 'Numbers', line: '1. ' },
  { label: 'Quote', line: '> ' },
] as const;

function RichText({ field, value, update, path }: ControlProps<'richtext'>) {
  const media = useMedia();
  const area = useRef<HTMLTextAreaElement>(null);
  const text = typeof value === 'string' ? value : '';

  // execCommand keeps the browser's undo history, which setting the value would clear.
  function insert(replacement: string, from: number, to: number, select?: [number, number]) {
    const el = area.current!;
    el.focus();
    el.setSelectionRange(from, to);
    if (!document.execCommand('insertText', false, replacement)) {
      el.setRangeText(replacement, from, to, 'end');
      const next = el.value;
      update(() => next);
    }
    if (select) el.setSelectionRange(from + select[0], from + select[1]);
  }

  function format(f: (typeof FORMATS)[number]) {
    const el = area.current!;
    const { selectionStart: start, selectionEnd: end } = el;
    if ('wrap' in f) {
      const chosen = el.value.slice(start, end) || f.text;
      const [open, close] = f.wrap;
      // After adding a link the address is selected, ready to be typed over.
      const select: [number, number] = f.label === 'Link' ? [chosen.length + 3, chosen.length + 11] : [open.length, open.length + chosen.length];
      return insert(open + chosen + close, start, end, select);
    }
    const from = el.value.lastIndexOf('\n', start - 1) + 1;
    const lines = el.value.slice(from, end).split('\n');
    const formatted = lines.map((l, i) => (f.line === '1. ' ? `${i + 1}. ` : f.line) + l.replace(/^(#{2,3} |- |\d+\. |> )/, '')).join('\n');
    insert(formatted, from, end, [formatted.length, formatted.length]);
  }

  async function addImage() {
    const place = area.current!.selectionEnd;
    const image = await media.pick('image');
    if (image) setTimeout(() => insert(`\n\n${imageMarkdown(image)}\n\n`, place, place)); // after the dialog has closed
  }

  return (
    <Labelled field={field} path={path}>
      {(a) => (
        <div className="rounded-md border border-black/25 bg-white focus-within:border-ink focus-within:ring-3 focus-within:ring-ink/15">
          <div role="toolbar" aria-label="Formatting" className="flex flex-wrap border-b border-black/10 p-1">
            {FORMATS.map((f) => <button key={f.label} type="button" onClick={() => format(f)} className="rounded px-2 py-1.5 text-sm font-semibold hover:bg-mist">{f.label}</button>)}
            <button type="button" onClick={addImage} className="rounded px-2 py-1.5 text-sm font-semibold hover:bg-mist">Image</button>
          </div>
          <textarea {...a} ref={area} value={text} maxLength={field.max} onChange={(e) => { const next = e.target.value; update(() => next); }} rows={Math.min(24, Math.max(6, Math.ceil(text.length / 40) + 2))} className="block w-full resize-y rounded-b-md px-3 py-2 text-[0.9375rem] leading-relaxed outline-none" />
        </div>
      )}
    </Labelled>
  );
}
