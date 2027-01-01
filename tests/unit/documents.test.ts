import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BLOCKS, BLOCK_GROUPS, cleanBlocks, firstPicture, newBlock, type BlockType } from '../../src/cms/blocks.ts';
import { blocksWholeSite, cleanDocument, cleanPage, documentProblems, parseKey, type PageContent } from '../../src/cms/documents.ts';

test('keys: only known pages, settings and service ids are accepted', () => {
  assert.deepEqual(parseKey('page/home'), { kind: 'page', name: 'home' });
  assert.deepEqual(parseKey('global/seo'), { kind: 'global', name: 'seo' });
  const id = '0b8f7a52-3c1d-4e6f-9a0b-1c2d3e4f5a6b';
  assert.deepEqual(parseKey(`service-page/${id}`), { kind: 'service-page', id });
  assert.deepEqual(parseKey(`posts/${id}`), { kind: 'record', collection: 'posts', id });
  for (const key of ['', 'page', 'page/', 'page/toString', 'page/__proto__', 'global/constructor', 'service-page/1', 'posts/1', `toString/${id}`, 'page/home/x', 'admin/home']) assert.equal(parseKey(key), null, key);
});

test('blocks: a new section of every type survives cleaning unchanged', () => {
  for (const type of Object.keys(BLOCKS) as BlockType[]) {
    const block = newBlock(type, `${type}-1`);
    assert.deepEqual(cleanBlocks([block]), [block], type);
  }
});

test('blocks: unknown types are dropped, ids are made valid and unique', () => {
  const blocks = cleanBlocks([{ type: 'hero', id: 'top' }, { type: 'hero', id: 'top' }, { type: 'faq', id: 'Bad id"' }, { type: 'faq' }, { type: 'script' }, { type: 'constructor' }, null, 'x']);
  assert.deepEqual(blocks.map((b) => [b.type, b.id]), [['hero', 'top'], ['hero', 'top-2'], ['faq', 'faq'], ['faq', 'faq-2']]);
});

test('publishing: visible sections must be complete, hidden ones may be unfinished', () => {
  const page = (enabled: boolean): PageContent => cleanPage({ blocks: [{ type: 'hero', id: 'top', data: { title: 'Hello' } }, { type: 'faq', id: 'faq', enabled, data: { items: [{ question: 'Why?' }] } }] });
  assert.deepEqual(documentProblems('page/home', page(false)), []);
  assert.deepEqual(documentProblems('page/home', page(true)).map((p) => [p.block, p.path]), [['faq', 'items.0.answer']]);
  assert.equal(documentProblems('page/home', cleanPage({})).length, 1, 'an empty page cannot be published');
});

test('publishing: a section switched off for every screen counts as hidden', () => {
  const page = (settings: object) => cleanPage({ blocks: [{ type: 'hero', id: 'top', data: { title: 'Hello' }, settings }] });
  assert.deepEqual(documentProblems('page/home', page({ desktop: false })), []);
  assert.deepEqual(documentProblems('page/home', page({ desktop: false, mobile: false })).map((p) => p.message), ['Show at least one section.']);
});

test('publishing: a visible section that is a list needs at least one entry', () => {
  for (const [type, path, message] of [['faq', 'items', 'Add at least one question.'], ['process', 'steps', 'Add at least one step.'], ['features', 'items', 'Add at least one point.']] as const) {
    const page = (enabled: boolean) => cleanPage({ blocks: [{ type: 'hero', id: 'top', data: { title: 'Hello' } }, { ...newBlock(type, 'list'), enabled }] });
    assert.deepEqual(documentProblems('page/home', page(true)), [{ block: 'list', path, message }], type);
    assert.deepEqual(documentProblems('page/home', page(false)), [], type);
  }
});

test('labels that name a button cannot be left empty', () => {
  const paths = documentProblems('global/labels', cleanDocument('global/labels', {})!).map((p) => p.path);
  assert.deepEqual(paths, ['all', 'play', 'pause']);
});

test('robots.txt: rules that hide the whole site are caught', () => {
  for (const robots of ['User-agent: *\nDisallow: /', 'user-agent: *\ndisallow: /*', 'User-agent: Googlebot\nUser-agent: *\nDisallow: / # all']) assert.equal(blocksWholeSite(robots), true, robots);
  for (const robots of ['User-agent: *\nAllow: /\nDisallow: /api/', 'User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nDisallow:', 'User-agent: *\nDisallow: /admin', '']) {
    assert.equal(blocksWholeSite(robots), false, robots);
  }
  const seo = cleanDocument('global/seo', { siteName: 'GRAPHIX_', description: 'x', robots: 'User-agent: *\nDisallow: /' })!;
  assert.deepEqual(documentProblems('global/seo', seo).map((p) => p.path), ['robots']);
});

test('a record is checked against its own fields', () => {
  const key = 'posts/0b8f7a52-3c1d-4e6f-9a0b-1c2d3e4f5a6b';
  const draft = cleanDocument(key, { title: ' A title ', slug: 'Not OK', unknown: 1, published_at: '2026-02-31' })!;
  assert.equal((draft as Record<string, unknown>).title, 'A title');
  assert.ok(!('unknown' in draft));
  assert.deepEqual(documentProblems(key, draft).map((p) => p.path).sort(), ['body', 'category', 'excerpt', 'published_at', 'slug']);
});

test('contact details must be usable before they are published', () => {
  const paths = (c: Record<string, string>) => documentProblems('global/contact', cleanDocument('global/contact', c)!).map((p) => p.path);
  assert.deepEqual(paths({ email: 'info@gra-phix.in', phone: '+91 98765 43210', whatsapp: '+919876543210' }), []);
  assert.deepEqual(paths({}), []);
  assert.deepEqual(paths({ email: 'info', phone: '98765 43210', whatsapp: 'call us' }), ['email', 'phone', 'whatsapp']);
});

test('the dashboard offers every kind of section, each in one group', () => {
  assert.deepEqual(Object.values(BLOCK_GROUPS).flat().sort(), Object.keys(BLOCKS).sort());
});

test('a page is shared with the first picture that visitors really see on it', () => {
  const file = (n: number) => `a27f0000-0000-4000-8000-00000000000${n}`;
  const image = (n: number) => ({ id: file(n), path: `2026/${file(n)}.jpg`, alt: '', width: 1600, height: 1200 });
  const hero = (n: number, layout: string) => ({ id: `hero-${n}`, type: 'hero', enabled: true, data: { title: 'Title', image: image(n) }, settings: { layout } });
  const end = (n: number, picture: boolean) => ({ id: `end-${n}`, type: 'cta', enabled: true, data: { title: 'End', image: image(n) }, settings: { picture } });
  const first = (...blocks: object[]) => firstPicture(cleanBlocks(blocks))?.id;
  assert.equal(first(hero(1, 'cover'), end(2, true)), file(1));
  assert.equal(first(hero(1, 'split'), end(2, true)), file(1));
  assert.equal(first(hero(1, 'text'), end(2, true)), file(2));
  assert.equal(first({ ...hero(1, 'cover'), enabled: false }, end(2, true)), file(2));
  assert.equal(first(hero(1, 'text'), end(2, false), { id: 'x', type: 'image', enabled: true, data: { image: image(3) }, settings: {} }), file(3));
  assert.equal(first(hero(1, 'text'), end(2, false)), undefined);
});
