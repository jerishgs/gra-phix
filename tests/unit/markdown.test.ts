import assert from 'node:assert/strict';
import { test } from 'node:test';
import { imageMarkdown, parseInline, parseMarkdown } from '../../src/cms/markdown.ts';

test('the brand name keeps its underscore', () => {
  const text = 'GRAPHIX_ designs brands. GRAPHIX_ builds websites.';
  assert.deepEqual(parseInline(text), [text]);
});

test('plain paragraphs, as the existing articles use, are unchanged', () => {
  assert.deepEqual(parseMarkdown('First paragraph.\n\nSecond, with 5 * 3 * 2 and "quotes".\n'), [
    { type: 'paragraph', children: ['First paragraph.'] },
    { type: 'paragraph', children: ['Second, with 5 * 3 * 2 and "quotes".'] },
  ]);
});

test('formatting: bold, italic, links and line breaks', () => {
  assert.deepEqual(parseMarkdown('Some **bold *and italic* text**\nand a [link](/contact).'), [
    {
      type: 'paragraph',
      children: ['Some ', { type: 'strong', children: ['bold ', { type: 'em', children: ['and italic'] }, ' text'] }, { type: 'br' }, 'and a ', { type: 'link', href: '/contact', children: ['link'] }, '.'],
    },
  ]);
});

test('an unsafe link becomes plain text, and HTML stays text', () => {
  assert.deepEqual(parseInline('[click](javascript:alert(1))'), ['click', ')']);
  assert.deepEqual(parseInline('<script>alert(1)</script>'), ['<script>alert(1)</script>']);
});

test('headings get unique ids; lists, quotes and rules are recognised without blank lines', () => {
  assert.deepEqual(parseMarkdown('## Why it matters\ntext\n- one\n- two\n1. first\n2) second\n> quoted\n> more\n---\n### Why it matters'), [
    { type: 'heading', level: 2, id: 'why-it-matters', children: ['Why it matters'] },
    { type: 'paragraph', children: ['text'] },
    { type: 'list', ordered: false, items: [['one'], ['two']] },
    { type: 'list', ordered: true, items: [['first'], ['second']] },
    { type: 'quote', children: ['quoted', { type: 'br' }, 'more'] },
    { type: 'rule' },
    { type: 'heading', level: 3, id: 'why-it-matters-2', children: ['Why it matters'] },
  ]);
});

test('images: only from the media library, and the toolbar output reads back the same', () => {
  const image = { path: '2026/0b8f7a52-3c1d-4e6f-9a0b-1c2d3e4f5a6b.webp', alt: 'Shop front', width: 1200, height: 800 };
  assert.deepEqual(parseMarkdown(imageMarkdown(image)), [{ type: 'image', ...image }]);
  assert.equal(parseMarkdown('![x](https://evil.example/a.png)')[0].type, 'paragraph');
  assert.equal(parseMarkdown('![x](media:../../a.png?w=1&h=1)')[0].type, 'paragraph');
});

test('long hostile input is parsed quickly', () => {
  const started = performance.now();
  for (const text of ['*'.repeat(20_000), '**a'.repeat(8_000), '['.repeat(20_000), '[a]('.repeat(8_000), '# '.repeat(20_000)]) parseMarkdown(text);
  assert.ok(performance.now() - started < 2_000, `took ${Math.round(performance.now() - started)} ms`);
});
