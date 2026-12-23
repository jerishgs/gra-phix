import Link from 'next/link';
import { COLLECTIONS, type CollectionName } from '@/cms/collections';
import { GLOBALS, PAGES, parseKey } from '@/cms/documents';
import { changedDocuments, listRecords } from '@/cms/store';
import { button } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { countRows, listEnquiries, received } from '@/lib/content';

export default async function DashboardPage() {
  await requireAdmin();
  const collections = Object.keys(COLLECTIONS) as CollectionName[];
  const [newCount, total, recent, changed, ...records] = await Promise.all([
    countRows('enquiries', 'status', 'new'), countRows('enquiries'), listEnquiries({ limit: 5 }), changedDocuments(), ...collections.map(listRecords),
  ]);
  const titles = new Map(records.flat().map((r) => [r.id, r.title]));
  const describe = (key: string): { name?: string; what: string } => {
    const doc = parseKey(key);
    if (!doc) return { what: key };
    if (doc.kind === 'page') return { name: PAGES[doc.name].name, what: 'Page' };
    if (doc.kind === 'global') return { name: GLOBALS[doc.name].name, what: 'Site settings' };
    if (doc.kind === 'service-page') return { name: changed.get(`services/${doc.id}`) || titles.get(doc.id), what: 'Service page' };
    return { name: changed.get(key) || titles.get(doc.id), what: doc.collection === 'services' ? 'Service, name and summary' : COLLECTIONS[doc.collection].item };
  };
  const waiting = [...changed.keys()].sort().map((key) => ({ key, ...describe(key) }));
  const counts = [
    { label: 'New enquiries', value: newCount, href: '/admin/enquiries?status=new' },
    { label: 'All enquiries', value: total, href: '/admin/enquiries' },
    ...collections.map((c, i) => ({ label: `${COLLECTIONS[c].name} published`, value: records[i].filter((r) => r.published).length, href: `/admin/${c}` })),
  ];
  return (
    <>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <ul className="mt-8 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {counts.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="block h-full rounded-lg bg-white p-5 outline-ink hover:outline-2">
              <span className="block text-4xl font-bold">{c.value}</span>
              <span className="mt-1 block text-muted">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="mb-3 flex min-h-10 items-center justify-between">
            <h2 className="text-xl font-bold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className={button}>View all</Link>
          </div>
          {recent.length === 0 ? (
            <p className="rounded-lg bg-white p-5 text-muted">Enquiries sent from the contact form appear here.</p>
          ) : (
            <ul className="divide-y divide-black/10 rounded-lg bg-white">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap justify-between gap-x-4 px-5 py-4 hover:bg-black/3">
                    <span className={e.status === 'new' ? 'font-bold' : ''}>{e.name}<span className="block font-normal text-muted">{e.service}</span></span>
                    <span className="text-right text-sm text-muted">{received(e.created_at)}<span className="block first-letter:uppercase">{e.status.replace('_', ' ')}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-3 flex min-h-10 items-center text-xl font-bold">Unpublished changes</h2>
          {waiting.length === 0 ? (
            <p className="rounded-lg bg-white p-5 text-muted">None. Everything you have edited is on the website.</p>
          ) : (
            <ul className="divide-y divide-black/10 rounded-lg bg-white">
              {waiting.map((w) => (
                <li key={w.key}><Link href={`/admin/content/${w.key}`} className="block px-5 py-4 font-semibold hover:bg-black/3">{w.name}<span className="block text-sm font-normal text-muted first-letter:uppercase">{w.what}</span></Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
