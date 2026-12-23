import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CreateForm from '@/components/admin/CreateForm';
import Listing from '@/components/admin/Listing';
import { COLLECTIONS, isCollection } from '@/cms/collections';
import { formatDate } from '@/cms/render/parts';
import { changedDocuments, listRecords } from '@/cms/store';
import { requireAdmin } from '@/lib/auth';
import { today } from '@/lib/content';

type Props = { params: Promise<{ collection: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection } = await params;
  return { title: isCollection(collection) ? COLLECTIONS[collection].name : undefined };
}

export default async function CollectionPage({ params }: Props) {
  await requireAdmin();
  const { collection } = await params;
  if (!isCollection(collection)) notFound();
  const [records, changed] = await Promise.all([listRecords(collection), changedDocuments()]);
  const { name, item } = COLLECTIONS[collection];
  return (
    <>
      <h1 className="text-3xl font-bold">{name}</h1>
      <CreateForm collection={collection} item={item} />
      {records.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-muted">Nothing here yet. Enter a title above to create the first {item}.</p>
      ) : (
        <Listing
          rows={records.map((r) => {
            const date = 'published_at' in r ? r.published_at : '';
            const about = [
              'category' in r && r.category,
              'client' in r && r.client,
              date && (r.published && date > today() ? `appears on ${formatDate(date)}` : formatDate(date)),
              'featured' in r && r.featured && 'featured',
              'capabilities' in r && r.summary,
            ].filter(Boolean).join(', ');
            const page = `service-page/${r.id}`;
            const isService = collection === 'services';
            return {
              key: r.id,
              href: `/admin/content/${isService ? page : `${collection}/${r.id}`}`,
              name: changed.get(`${collection}/${r.id}`) || r.title,
              note: about,
              live: r.published,
              changed: changed.has(`${collection}/${r.id}`) || (isService && changed.has(page)),
              extra: isService && <Link href={`/admin/content/services/${r.id}`} className="font-semibold underline underline-offset-4 hover:text-accent-text">Name and summary</Link>,
            };
          })}
        />
      )}
    </>
  );
}
