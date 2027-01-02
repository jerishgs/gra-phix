import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clean, problems, safeHref, type Fields, SLUG, slugify } from '../../src/cms/fields.ts';

const MEDIA = { id: '0b8f7a52-3c1d-4e6f-9a0b-1c2d3e4f5a6b', path: '2026/0b8f7a52-3c1d-4e6f-9a0b-1c2d3e4f5a6b.webp', alt: 'A poster', width: 1200, height: 800 };

test('links: pages, anchors, web, email and phone addresses are kept', () => {
  for (const href of ['/', '/contact', '/services/seo#faq', '#form', 'https://example.com/a?b=1', 'http://example.com', 'mailto:info@gra-phix.in', 'tel:+911234567890']) {
    assert.equal(safeHref(href), href);
  }
  assert.equal(safeHref('  /contact  '), '/contact');
});

test('links: scripts and disguised addresses are refused', () => {
  for (const href of [
    'javascript:alert(1)', 'JavaScript:alert(1)', 'java\nscript:alert(1)', ' javascript:alert(1)', 'data:text/html,<script>', 'vbscript:x', 'file:///etc/passwd',
    '//evil.example', '/\\evil.example', '\\\\evil.example', '/\t/evil.example', 'contact', 'www.example.com', 'https://', 'mailto:', '', null, undefined, 42, {},
  ]) {
    assert.equal(safeHref(href), '', `should refuse ${JSON.stringify(href)}`);
  }
});

test('clean: wrong types, unknown keys and missing values become valid values', () => {
  const fields = {
    title: { kind: 'text', label: 'Title', max: 10 },
    body: { kind: 'textarea', label: 'Body' },
    show: { kind: 'toggle', label: 'Show', default: true },
    side: { kind: 'select', label: 'Side', options: { left: 'Left', right: 'Right' }, default: 'right' },
    order: { kind: 'number', label: 'Order', min: 0, max: 99 },
    button: { kind: 'link', label: 'Button' },
    image: { kind: 'image', label: 'Image' },
    items: { kind: 'list', label: 'Items', item: 'Item', max: 2, of: { name: { kind: 'text', label: 'Name' } } },
  } as const satisfies Fields;
  const empty = { title: '', body: '', show: true, side: 'right', order: 0, button: { label: '', href: '' }, image: null, items: [] };
  for (const input of [undefined, null, 'x', 7, [], { title: 5, show: 'yes', side: 'toString', order: 'NaN', button: 'x', image: { id: 'x' }, items: {} }]) {
    assert.deepEqual(clean(fields, input), empty);
  }
  assert.deepEqual(
    clean(fields, {
      title: 'Two\nlines are long', body: 'a\r\nb\u0000', show: false, side: 'left', order: 500, extra: 'dropped', button: { label: 'Go', href: 'javascript:1' }, image: MEDIA,
      items: [{ name: 'a', x: 1 }, 'b', { name: 'c' }],
    }),
    { title: 'Two lines ', body: 'a\nb', show: false, side: 'left', order: 99, button: { label: 'Go', href: '' }, image: MEDIA, items: [{ name: 'a' }, { name: '' }] },
  );
});

test('clean: images must point at our own media folder', () => {
  const fields = { image: { kind: 'image', label: 'Image' } } as const satisfies Fields;
  for (const path of ['https://evil.example/a.png', '../secret.png', '2026/a.png', `${MEDIA.path}?x=1`, MEDIA.path.replace('webp', 'html')]) {
    assert.equal(clean(fields, { image: { ...MEDIA, path } }).image, null, path);
  }
  assert.deepEqual(clean(fields, { image: { ...MEDIA, extra: 1 } }).image, MEDIA);
});

test('problems: required fields, half-filled buttons, slugs and dates', () => {
  const fields = {
    title: { kind: 'text', label: 'Title', required: true },
    slug: { kind: 'slug', label: 'Address' },
    date: { kind: 'date', label: 'Date' },
    button: { kind: 'link', label: 'Button' },
    items: { kind: 'list', label: 'Items', item: 'Item', of: { name: { kind: 'text', label: 'Name', required: true } } },
  } as const satisfies Fields;
  const paths = (value: unknown) => problems(fields, clean(fields, value)).map((p) => p.path);
  assert.deepEqual(paths({ title: 'Ok' }), []);
  assert.deepEqual(paths({}), ['title']);
  assert.deepEqual(paths({ title: 'Ok', slug: 'a b', date: '2026-13-45', button: { label: 'Go', href: '' }, items: [{ name: 'x' }, {}] }), ['slug', 'date', 'button', 'items.1.name']);
});

test('a title becomes a part of an address', () => {
  assert.equal(slugify('Crème brûlée & more'), 'creme-brulee-more');
  assert.equal(slugify('  GRAPHIX_ – what’s new?  '), 'graphix-what-s-new');
  assert.equal(slugify('one two three', 8), 'one-two');
  assert.equal(slugify('!?'), '');
  assert.match(slugify('Ideas '.repeat(40)), SLUG);
});
