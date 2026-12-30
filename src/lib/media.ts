import 'server-only';
import { randomUUID } from 'node:crypto';
import { COLLECTIONS, type CollectionName } from '@/cms/collections';
import { GLOBALS, PAGES, parseKey } from '@/cms/documents';
import { ARTWORK } from '@/cms/artwork';
import { UPLOAD_PATH, cleanMedia } from '@/cms/fields';
import { MEDIA_TYPES, kindOf, type MediaItem, type MediaKind } from '@/cms/media-types';
import { check, db, many, one } from './db';

const bucket = () => db().storage.from('media');
const COLUMNS = 'id, path, kind, name, alt, mime, size, width, height';

// Files go straight from the browser to storage, through a link that is valid for this one
// file. They never pass through the web server, whose request size is limited.
export async function prepareUpload(mime: string): Promise<{ path: string; url: string }> {
  const path = `${new Date().getFullYear()}/${randomUUID()}.${MEDIA_TYPES[mime]}`;
  const data = check(await bucket().createSignedUploadUrl(path)) as { signedUrl: string };
  return { path, url: data.signedUrl };
}

// Adds an uploaded file to the library, after checking that it really arrived.
export async function finishUpload(file: { path: string; name: string; width: number; height: number }, adminId: string): Promise<MediaItem | null> {
  if (!UPLOAD_PATH.test(file.path)) return null;
  const { data: info } = await bucket().info(file.path);
  const mime = info?.contentType ?? '';
  if (!info || !file.path.endsWith(`.${MEDIA_TYPES[mime]}`)) return null;
  const { width, height } = cleanMedia({ id: randomUUID(), ...file })!;
  const row = { path: file.path, kind: kindOf(mime), name: file.name.trim().slice(0, 200) || 'Untitled', mime, size: info.size ?? 0, width, height, created_by: adminId };
  return one<MediaItem>(await db().from('media').insert(row).select(COLUMNS).single());
}

export async function listMedia(kind?: MediaKind, search = ''): Promise<MediaItem[]> {
  let q = db().from('media').select(COLUMNS).order('created_at', { ascending: false }).limit(300);
  if (kind) q = q.eq('kind', kind);
  const s = search.replace(/[%_,()"\\]/g, ' ').trim().slice(0, 100);
  if (s) q = q.or(`name.ilike.%${s}%,alt.ilike.%${s}%`);
  const matches = (a: MediaItem) => (!kind || a.kind === kind) && `${a.name}\n${a.alt}`.toLowerCase().includes(s.toLowerCase());
  return [...many<MediaItem>(await q), ...ARTWORK.filter(matches)];
}

export async function setAltText(id: string, alt: string): Promise<void> {
  check(await db().from('media').update({ alt: alt.trim().slice(0, 300) }).eq('id', id));
}

// Every place that shows a file, in drafts and on the live site.
async function usedIn(path: string): Promise<string[]> {
  const collections = Object.keys(COLLECTIONS) as CollectionName[];
  const [documents, ...records] = await Promise.all([
    db().from('documents').select('key, draft, published').then((r) => many<{ key: string }>(r)),
    ...collections.map((c) => db().from(c).select('*').then((r) => many<{ id: string; title: string }>(r))),
  ]);
  const uses = (row: unknown) => JSON.stringify(row).includes(path);
  const titles = new Map(records.flat().map((r) => [r.id, r.title]));
  const names = documents.filter(uses).map(({ key }) => {
    const doc = parseKey(key);
    if (doc?.kind === 'page') return PAGES[doc.name].name;
    if (doc?.kind === 'global') return GLOBALS[doc.name].name;
    return (doc && titles.get(doc.id)) || null;
  });
  return [...new Set([...names, ...records.flat().filter(uses).map((r) => r.title)])].filter((n) => n !== null);
}

// A file that is still shown somewhere is kept: deleting it would leave a broken image.
export async function deleteMedia(id: string): Promise<{ usedIn: string[] }> {
  const item = one<{ path: string }>(await db().from('media').select('path').eq('id', id).maybeSingle());
  if (!item) return { usedIn: [] };
  const places = await usedIn(item.path);
  if (places.length) return { usedIn: places };
  check(await bucket().remove([item.path]));
  check(await db().from('media').delete().eq('id', id));
  return { usedIn: [] };
}
