import 'server-only';
import { cache } from 'react';
import { COLLECTIONS, type CollectionName, type Post, type RecordOf } from '@/cms/collections';
import { clean, type Fields } from '@/cms/fields';
import { check, db, many, one } from './db';

type Row = Record<string, unknown>;

export const toRecord = <C extends CollectionName>(collection: C, row: Row): RecordOf<C> =>
  ({ ...clean(COLLECTIONS[collection].fields as Fields, row), id: row.id, published: row.published === true, updated_at: row.updated_at }) as RecordOf<C>;

// Today in India, where the agency works: decides whether a dated article may be shown yet.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const isPublic = (r: { published: boolean; published_at?: string }) => r.published && (r.published_at === undefined || (r.published_at !== '' && r.published_at <= today()));

// Unpublished changes, laid over the live record for the admin preview. The address stays the
// live one, because that is where the preview finds the record.
const draftsOf = cache(async (collection: CollectionName): Promise<Map<string, Row>> => {
  const rows = many<{ key: string; draft: Row }>(await db().from('documents').select('key, draft').like('key', `${collection}/%`).eq('has_changes', true));
  return new Map(rows.map((r) => [r.key.split('/')[1], r.draft]));
});

const withDraft = async (collection: CollectionName, rows: Row[]): Promise<Row[]> => {
  const drafts = await draftsOf(collection);
  return rows.map((row) => ({ ...row, ...drafts.get(row.id as string), slug: row.slug }));
};

/* ---------- website and preview ----------
   The service-role key bypasses row-level security, so "published only" is enforced here. */
const ORDER: { [C in CollectionName]: (a: RecordOf<C>, b: RecordOf<C>) => number } = {
  services: (a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title),
  projects: (a, b) => Number(b.featured) - Number(a.featured) || b.project_date.localeCompare(a.project_date) || a.title.localeCompare(b.title),
  posts: (a, b) => b.published_at.localeCompare(a.published_at) || a.title.localeCompare(b.title),
};

// Lists leave out the article text: it can be long, and no list shows it.
export type PostSummary = Omit<Post, 'body'>;
type Listed<C extends CollectionName> = C extends 'posts' ? PostSummary : RecordOf<C>;

export const listed = cache(async <C extends CollectionName>(collection: C, draft: boolean): Promise<Listed<C>[]> => {
  const columns = ['id', 'published', 'updated_at', ...Object.keys(COLLECTIONS[collection].fields).filter((f) => f !== 'body')].join(', ');
  const live = many<Row>(await db().from(collection).select(columns).eq('published', true));
  const rows = draft ? await withDraft(collection, live) : live;
  return rows.map((r) => toRecord(collection, r)).filter(isPublic).sort(ORDER[collection]) as Listed<C>[];
});

// One record by its address. Visitors only get published ones; the admin preview gets any.
export const findRecord = cache(async <C extends CollectionName>(collection: C, slug: string, draft: boolean): Promise<RecordOf<C> | null> => {
  // Except for the text of an article, a page needs the whole list anyway.
  if (!draft && collection !== 'posts') return ((await listed(collection, false)).find((r) => r.slug === slug) as RecordOf<C> | undefined) ?? null;
  const row = one<Row>(await db().from(collection).select('*').eq('slug', slug).maybeSingle());
  if (!row) return null;
  if (draft) return toRecord(collection, (await withDraft(collection, [row]))[0]);
  const record = toRecord(collection, row);
  return isPublic(record) ? record : null;
});

export async function findRedirect(path: string): Promise<string | null> {
  return one<{ to_path: string }>(await db().from('redirects').select('to_path').eq('from_path', path).maybeSingle())?.to_path ?? null;
}

const COLLECTION_NAMES = Object.keys(COLLECTIONS) as CollectionName[];

// Whether visitors can open an address below /services, /portfolio or /insights. Null for any other address.
export async function isRecordOpen(path: string): Promise<boolean | null> {
  const collection = COLLECTION_NAMES.find((c) => path.startsWith(`${COLLECTIONS[c].path}/`));
  return collection ? (await listed(collection, false)).some((r) => `${COLLECTIONS[collection].path}/${r.slug}` === path) : null;
}

/* ---------- enquiries ---------- */
export const ENQUIRY_STATUSES = ['new', 'contacted', 'in_progress', 'completed', 'archived'] as const;

export type Enquiry = {
  id: string; name: string; email: string; phone: string; company: string; website: string; service: string; budget: string; message: string;
  status: string; internal_notes: string; created_at: string;
};

// The server's own clock is not in India, so the time zone is stated.
export const received = (at: string) => new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export async function listEnquiries({ status, search, limit = 200 }: { status?: string; search?: string; limit?: number } = {}): Promise<Enquiry[]> {
  let q = db().from('enquiries').select('*').order('created_at', { ascending: false }).limit(limit);
  if (status && (ENQUIRY_STATUSES as readonly string[]).includes(status)) q = q.eq('status', status);
  const s = (search ?? '').replace(/[%_,()"\\]/g, ' ').trim().slice(0, 100);
  if (s) q = q.or(`name.ilike.%${s}%,email.ilike.%${s}%,company.ilike.%${s}%,phone.ilike.%${s}%`);
  return many<Enquiry>(await q);
}

export async function getEnquiry(id: string): Promise<Enquiry | null> {
  return one<Enquiry>(await db().from('enquiries').select('*').eq('id', id).maybeSingle());
}

export async function countRows(table: string, column?: string, value?: string | boolean): Promise<number> {
  let q = db().from(table).select('*', { count: 'exact', head: true });
  if (column) q = q.eq(column, value);
  const { count, error } = await q;
  check({ data: null, error });
  return count ?? 0;
}
