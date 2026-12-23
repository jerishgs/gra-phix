import type { Metadata } from 'next';
import Listing from '@/components/admin/Listing';
import { GLOBALS } from '@/cms/documents';
import { changedDocuments, publishedPages } from '@/cms/store';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Site settings' };

export default async function SettingsPage() {
  await requireAdmin();
  const [published, changed] = await Promise.all([publishedPages(), changedDocuments()]);
  return (
    <>
      <h1 className="text-3xl font-bold">Site settings</h1>
      <p className="mt-2 mb-8 text-muted">Content that appears on more than one page.</p>
      <Listing rows={Object.entries(GLOBALS).map(([name, g]) => ({ key: name, href: `/admin/content/global/${name}`, name: g.name, note: g.about, live: published.has(`global/${name}`), changed: changed.has(`global/${name}`) }))} />
    </>
  );
}
