import 'server-only';
import { cache } from 'react';
import { findRedirect, isRecordOpen, toRecord } from '@/lib/content';
import { check, db, many, one } from '@/lib/db';
import { COLLECTIONS, type CollectionName, type RecordOf, type Service } from './collections';
import { GLOBALS, PAGES, cleanDocument, cleanPage, documentProblems, pageAt, parseKey, type DocumentRef, type GlobalName, type Globals, type PageContent, type PageName } from './documents';
import { clean, type Fields } from './fields';

/* ---------- website and preview ----------
   Visitors get "published", the admin preview gets "draft". Reads are shared within a request. */
const column = (draft: boolean) => (draft ? 'content:draft' : 'content:published');

type Row = { key: string; content: unknown };

// What every page needs: the site settings, and the text of the 404 page, because Next.js sends
// that along with each page.
const NOT_FOUND = 'page/not-found';
const shared = cache(async (draft: boolean) => {
  const rows = many<Row>(await db().from('documents').select(`key, ${column(draft)}`).or(`key.like.global/%,key.eq.${NOT_FOUND}`));
  return new Map(rows.map((r) => [r.key, r.content]));
});

export const getGlobals = cache(async (draft: boolean): Promise<Globals> => {
  const stored = await shared(draft);
  return Object.fromEntries((Object.keys(GLOBALS) as GlobalName[]).map((name) => [name, clean(GLOBALS[name].fields as Fields, stored.get(`global/${name}`))])) as Globals;
});

const readPage = cache(async (key: string, draft: boolean): Promise<PageContent | null> => {
  const content = key === NOT_FOUND ? (await shared(draft)).get(key) : one<Row>(await db().from('documents').select(column(draft)).eq('key', key).maybeSingle())?.content;
  return content ? cleanPage(content) : null;
});

export const getPage = (name: PageName, draft: boolean) => readPage(`page/${name}`, draft);

// A service that has no page of its own yet gets a simple one made from its details.
const starterPage = (s: Service): PageContent =>
  cleanPage({
    blocks: [
      { type: 'hero', id: 'hero', data: { title: s.title, text: s.intro } },
      { type: 'features', id: 'capabilities', enabled: s.capabilities.length > 0, data: { items: s.capabilities } },
      { type: 'cta', id: 'cta', settings: { shade: 'light', focus: 'right-center' } }, // like the other services
    ],
  });

export const getServicePage = async (s: Service, draft: boolean): Promise<PageContent> => (await readPage(`service-page/${s.id}`, draft)) ?? starterPage(s);

// The same for a list of them, with one request.
export async function getServicePages(services: Service[], draft: boolean): Promise<PageContent[]> {
  const rows = many<Row>(await db().from('documents').select(`key, ${column(draft)}`).in('key', services.map((s) => `service-page/${s.id}`)));
  const stored = new Map(rows.map((r) => [r.key, r.content]));
  return services.map((s) => {
    const content = stored.get(`service-page/${s.id}`);
    return content ? cleanPage(content) : starterPage(s);
  });
}

// Published pages and when that last happened. Used to leave out links to pages that are not
// published yet, and for the sitemap.
export const publishedPages = cache(async (): Promise<Map<string, string>> => {
  const rows = many<{ key: string; published_at: string }>(await db().from('documents').select('key, published_at').not('published_at', 'is', null));
  return new Map(rows.map((r) => [r.key, r.published_at]));
});

// Whether a link leads somewhere. Only our own pages, services, projects and articles are
// checked, because those can be unpublished, moved or deleted in the admin.
export async function isReachable(href: string): Promise<boolean> {
  const path = href.split(/[?#]/)[0];
  const page = pageAt(path.split('/').slice(1));
  if (page) return (await publishedPages()).has(`page/${page}`);
  if ((await isRecordOpen(path)) !== false) return true;
  const moved = await findRedirect(path);
  return moved !== null && (await isRecordOpen(moved)) === true;
}

/* ---------- admin ---------- */
type Content = NonNullable<ReturnType<typeof cleanDocument>>;
type Stored = { draft: unknown; published: unknown; version: number; has_changes: boolean };

export type EditorDocument = {
  content: Content;
  version: number; // 0 = nothing saved yet
  changed: boolean; // has changes that are not live
  live: boolean;
  path: string; // where it can be seen on the website
  name: string;
};

const stored = async (key: string) => one<Stored>(await db().from('documents').select('draft, published, version, has_changes').eq('key', key).maybeSingle());

export async function getRecord<C extends CollectionName>(collection: C, id: string): Promise<RecordOf<C> | null> {
  const row = one<Record<string, unknown>>(await db().from(collection).select('*').eq('id', id).maybeSingle());
  return row ? toRecord(collection, row) : null;
}

export async function loadDocument(key: string): Promise<EditorDocument | null> {
  const doc = parseKey(key);
  if (!doc) return null;
  const row = await stored(key);
  const state = { version: row?.version ?? 0, changed: row?.has_changes ?? false };

  if (doc.kind === 'record') {
    const record = await getRecord(doc.collection, doc.id);
    if (!record) return null;
    // The record itself is what visitors see, so it wins unless there are unpublished changes.
    const content = cleanDocument(key, row?.has_changes ? row.draft : record)! as { title: string };
    return { ...state, content, live: record.published, path: `${COLLECTIONS[doc.collection].path}/${record.slug}`, name: content.title || record.title };
  }
  if (doc.kind === 'service-page') {
    const service = await getRecord('services', doc.id);
    if (!service) return null;
    // A generated page is already shown to visitors, so it counts as live.
    return { ...state, content: row ? cleanDocument(key, row.draft)! : starterPage(service), live: row ? row.published !== null : true, path: `/services/${service.slug}`, name: service.title };
  }
  const place = doc.kind === 'page' ? PAGES[doc.name] : { name: GLOBALS[doc.name].name, path: GLOBALS[doc.name].preview };
  return { ...state, content: cleanDocument(key, row?.draft)!, live: Boolean(row?.published), ...place };
}

export type WriteResult = { ok: true; document: EditorDocument } | { ok: false; reason: 'conflict' | 'invalid' | 'missing' | 'address-taken' };

const conflict: WriteResult = { ok: false, reason: 'conflict' };
const missing: WriteResult = { ok: false, reason: 'missing' };

// Writes a row only if nobody saved it since "version" was read.
async function write(key: string, version: number, values: Record<string, unknown>, adminId: string): Promise<WriteResult> {
  const change = { ...values, version: version + 1, updated_at: new Date().toISOString(), updated_by: adminId };
  if (version > 0) {
    if (!one(await db().from('documents').update(change).eq('key', key).eq('version', version).select('key').maybeSingle())) return conflict;
  } else {
    const { error } = await db().from('documents').insert({ key, ...change });
    if (error?.code === '23505') return conflict;
    check({ data: null, error });
  }
  const document = await loadDocument(key);
  return document ? { ok: true, document } : missing;
}

export async function saveDraft(key: string, version: number, input: unknown, adminId: string): Promise<WriteResult> {
  const doc = parseKey(key);
  const draft = cleanDocument(key, input);
  if (!doc || !draft) return missing;
  if (version > 0 || doc.kind === 'page' || doc.kind === 'global') return write(key, version, { draft }, adminId);
  // First change to something that is already live: keep what visitors see now as "published".
  const before = await loadDocument(key);
  if (!before) return missing;
  return write(key, 0, { draft, published: before.live ? before.content : null }, adminId);
}

export async function publishDocument(key: string, version: number, adminId: string): Promise<WriteResult> {
  const doc = parseKey(key);
  const current = await loadDocument(key);
  if (!doc || !current) return missing;
  if (current.version !== version) return conflict;
  const { content } = current;
  if (documentProblems(key, content).length) return { ok: false, reason: 'invalid' };
  const now = new Date().toISOString();
  if (doc.kind === 'record') {
    const failed = await publishRecord(doc, content as Record<string, unknown>, now);
    if (failed) return failed;
  }
  return write(key, version, { draft: content, published: content, published_at: now }, adminId);
}

async function publishRecord({ collection, id }: DocumentRef & { kind: 'record' }, content: Record<string, unknown>, now: string): Promise<WriteResult | null> {
  const before = await getRecord(collection, id);
  if (!before) return missing;
  const { fields, path } = COLLECTIONS[collection];
  const dates = Object.entries(fields as Fields).filter(([, f]) => f.kind === 'date').map(([name]) => name);
  const row = { ...content, ...Object.fromEntries(dates.map((d) => [d, content[d] || null])), published: true, updated_at: now };
  const { error } = await db().from(collection).update(row).eq('id', id);
  if (error?.code === '23505') return { ok: false, reason: 'address-taken' };
  check({ data: null, error });

  if (before.slug !== content.slug) {
    const [from, to] = [`${path}/${before.slug}`, `${path}/${content.slug}`];
    // The new address is a real page again, and older redirects go straight to it.
    check(await db().from('redirects').delete().eq('from_path', to));
    check(await db().from('redirects').update({ to_path: to }).eq('to_path', from));
    check(await db().from('redirects').upsert({ from_path: from, to_path: to }));
  }
  return null;
}

export async function discardChanges(key: string, version: number, adminId: string): Promise<WriteResult> {
  const doc = parseKey(key);
  const row = await stored(key);
  if (!doc || !row) return missing;
  if (row.version !== version) return conflict;
  const live = doc.kind === 'record' ? await getRecord(doc.collection, doc.id) : row.published;
  const content = live ? cleanDocument(key, live) : null;
  if (!content) return missing;
  return write(key, version, { draft: content, published: content }, adminId);
}

/* ---------- records ---------- */
// The documents with changes that are not live, by key. For a service, project or article the
// value is its newest name.
export async function changedDocuments(): Promise<Map<string, string>> {
  const rows = many<{ key: string; title: string | null }>(await db().from('documents').select('key, title:draft->>title').eq('has_changes', true));
  return new Map(rows.map((r) => [r.key, r.title ?? '']));
}

export async function listRecords<C extends CollectionName>(collection: C): Promise<RecordOf<C>[]> {
  const query = db().from(collection).select('*');
  const rows = many<Record<string, unknown>>(await (collection === 'services' ? query.order('sort_order') : query.order('updated_at', { ascending: false })));
  return rows.map((r) => toRecord(collection, r));
}

export const slugify = (title: string) =>
  title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');

// A new record starts unpublished, with an address made from its title.
export async function createRecord(collection: CollectionName, title: string): Promise<string> {
  const base = slugify(title) || COLLECTIONS[collection].item;
  const blank = clean(COLLECTIONS[collection].fields as Fields, {});
  for (let n = 1; n < 50; n++) {
    const row: Record<string, unknown> = {
      ...blank, title, slug: n === 1 ? base : `${base}-${n}`, published: false,
      ...(collection === 'services' ? { sort_order: 99 } : collection === 'projects' ? { project_date: null } : { published_at: null }),
    };
    const { data, error } = await db().from(collection).insert(row).select('id').single();
    if (error?.code === '23505') continue; // that address is taken, try the next one
    return (check({ data, error }) as { id: string }).id;
  }
  throw new Error('No free web address found.');
}

export async function unpublishRecord(collection: CollectionName, id: string): Promise<void> {
  check(await db().from(collection).update({ published: false, updated_at: new Date().toISOString() }).eq('id', id));
}

export async function deleteRecord(collection: CollectionName, id: string): Promise<void> {
  const record = await getRecord(collection, id);
  if (!record) return;
  check(await db().from(collection).delete().eq('id', id));
  const keys = [`${collection}/${id}`, ...(collection === 'services' ? [`service-page/${id}`] : [])];
  check(await db().from('documents').delete().in('key', keys));
  check(await db().from('redirects').delete().eq('to_path', `${COLLECTIONS[collection].path}/${record.slug}`));
}
