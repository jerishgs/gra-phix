import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ARTWORK } from '../../src/cms/artwork.ts';
import { GLOBALS, PAGES, cleanDocument, documentProblems, type PageContent } from '../../src/cms/documents.ts';
import type { ImageValue } from '../../src/cms/fields.ts';

const sql = readFileSync(new URL('../../supabase/migrations/0003_starting_content.sql', import.meta.url), 'utf8');
const SERVICE = 'service-page/00000000-0000-0000-0000-000000000000';
const seeds = [...sql.matchAll(/^\('([a-z0-9/-]+)', \$json\$([\s\S]*?)\$json\$\)/gm)].map(([, name, json]) => ({ name, key: name.includes('/') ? name : SERVICE, content: JSON.parse(json) }));

// Every value written in the seed must still be there after cleaning.
function assertKept(seed: unknown, cleaned: unknown, path: string) {
  if (seed && typeof seed === 'object') for (const [k, v] of Object.entries(seed)) assertKept(v, (cleaned as Record<string, unknown>)?.[k], `${path}.${k}`);
  else assert.equal(cleaned, seed, path);
}

// Every value inside a document.
const parts = (value: unknown): { value: unknown }[] => [{ value }, ...(value && typeof value === 'object' ? Object.values(value).flatMap(parts) : [])];

test('the starting content covers every page and setting, and six services', () => {
  const expected = [...Object.keys(PAGES).map((p) => `page/${p}`), ...Object.keys(GLOBALS).map((g) => `global/${g}`)].sort();
  assert.deepEqual(seeds.map((s) => s.name).filter((n) => n.includes('/')).sort(), expected);
  assert.equal(seeds.filter((s) => s.key === SERVICE).length, 6);
});

test('the starting content fits the schema, and all of it except the legal pages can be published', () => {
  for (const { name, key, content } of seeds) {
    const cleaned = cleanDocument(key, content)!;
    assertKept(content, cleaned, name);
    const legal = name === 'page/privacy-policy' || name === 'page/terms-and-conditions';
    assert.equal(documentProblems(key, cleaned).length, legal ? 1 : 0, `${name}: ${JSON.stringify(documentProblems(key, cleaned))}`);
  }
});

test('figures, clients, testimonials and contact numbers start empty', () => {
  const get = (name: string) => seeds.find((s) => s.name === name)!.content;
  for (const name of ['global/stats', 'global/clients', 'global/testimonials']) assert.deepEqual(get(name).items, [], name);
  assert.deepEqual([get('global/contact').phone, get('global/contact').whatsapp, get('global/contact').social], ['', '', []]);
});

test('the starting content claims no results', () => {
  for (const { name, content } of seeds) for (const { value } of parts(content)) {
    if (typeof value === 'string') assert.doesNotMatch(value, /\d\s*%|\d\s*\+|\d\s*(x|times)\b|\bguarantee[ds]?\b/i, name);
  }
});

test('every picture in the starting content is listed artwork, with its real size', () => {
  for (const name of seeds.filter((s) => s.name.startsWith('page/') || s.key === SERVICE).map((s) => s.name)) {
    const images = parts(seeds.find((s) => s.name === name)!.content).filter((p) => p.value && typeof p.value === 'object' && 'path' in p.value) as { value: ImageValue }[];
    if (!['page/privacy-policy', 'page/terms-and-conditions', 'page/not-found'].includes(name)) assert.ok(images.length, `${name} has no picture`);
    for (const { value: { id, path, width, height } } of images) {
      const art = ARTWORK.find((a) => a.path === path);
      assert.deepEqual({ id, width, height }, { id: art?.id, width: art?.width, height: art?.height }, path);
    }
  }
});

test('every link in the starting content leads to a page that exists', () => {
  const known = new Set<string>([...Object.values(PAGES).map((p) => p.path), '/privacy-policy', '/terms-and-conditions']);
  for (const [, href] of sql.matchAll(/"href": "([^"]*)"/g)) assert.ok(known.has(href), href);
  for (const { name, content } of seeds) for (const block of (content as PageContent).blocks ?? []) assert.match(block.id, /^[a-z-]+$/, name);
});
