import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import Editor from '@/components/admin/editor/Editor';
import { COLLECTIONS, type CollectionName } from '@/cms/collections';
import { GLOBALS, PAGES, parseKey, type DocumentRef } from '@/cms/documents';
import { listRecords, loadDocument, publishedPages } from '@/cms/store';
import { requireAdmin } from '@/lib/auth';
import { mediaBase } from '@/lib/media-url';

type Props = { params: Promise<{ key: string[] }> };
const load = cache(loadDocument);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireAdmin();
  return { title: (await load((await params).key.join('/')))?.name };
}

// Addresses offered while typing a link.
async function linkTargets() {
  const collections = Object.keys(COLLECTIONS) as CollectionName[];
  const [published, ...records] = await Promise.all([publishedPages(), ...collections.map(listRecords)]);
  return [
    ...Object.entries(PAGES).filter(([name]) => name !== 'not-found').map(([name, p]) => ({ href: p.path as string, name: p.name as string, live: published.has(`page/${name}`) })),
    ...records.flatMap((list, i) => list.map((r) => ({ href: `${COLLECTIONS[collections[i]].path}/${r.slug}`, name: r.title, live: r.published }))),
  ];
}

const backTo = (doc: DocumentRef) =>
  doc.kind === 'page' ? { href: '/admin/pages', name: 'Pages' }
  : doc.kind === 'global' ? { href: '/admin/settings', name: 'Site settings' }
  : doc.kind === 'service-page' ? { href: '/admin/services', name: 'Services' }
  : { href: `/admin/${doc.collection}`, name: COLLECTIONS[doc.collection].name };

export default async function EditorPage({ params }: Props) {
  await requireAdmin();
  const key = (await params).key.join('/');
  const doc = parseKey(key);
  const [initial, pages] = await Promise.all([load(key), linkTargets()]);
  if (!doc || !initial) notFound();
  const service = doc.kind === 'service-page' || (doc.kind === 'record' && doc.collection === 'services') ? doc.id : null;
  return (
    <Editor
      key={key}
      docKey={key}
      initial={initial}
      about={doc.kind === 'global' ? GLOBALS[doc.name].about : undefined}
      back={backTo(doc)}
      tabs={service ? [{ name: 'Page', docKey: `service-page/${service}` }, { name: 'Name and summary', docKey: `services/${service}` }] : undefined}
      pages={pages}
      mediaBase={mediaBase()}
    />
  );
}
