import type { Metadata } from 'next';
import Listing from '@/components/admin/Listing';
import { PAGES } from '@/cms/documents';
import { changedDocuments, publishedPages } from '@/cms/store';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Pages' };

export default async function PagesPage() {
  await requireAdmin();
  const [published, changed] = await Promise.all([publishedPages(), changedDocuments()]);
  return (
    <>
      <h1 className="text-3xl font-bold">Pages</h1>
      <p className="mt-2 mb-8 text-muted">Open a page to change its sections, text and images. Service pages are under Services.</p>
      <Listing
        rows={Object.entries(PAGES).map(([name, p]) => ({
          key: name, href: `/admin/content/page/${name}`, name: p.name,
          note: name === 'not-found' ? 'Shown when an address does not exist' : p.path,
          live: published.has(`page/${name}`), changed: changed.has(`page/${name}`),
        }))}
      />
    </>
  );
}
