import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { adminCounts, recentEnquiries } from '@/lib/content';

export default async function DashboardPage() {
  await requireAdmin();
  const [counts, recent] = await Promise.all([adminCounts(), recentEnquiries(5)]);
  const stats = [
    { label: 'Published insights', value: counts.publishedPosts },
    { label: 'Published projects', value: counts.publishedProjects },
    { label: 'New enquiries', value: counts.newEnquiries },
    { label: 'Total enquiries', value: counts.totalEnquiries },
  ];
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Dashboard</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label} className="rounded-lg bg-white p-6">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-2 font-display text-4xl font-bold">{s.value}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/admin/posts/new" className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">New insight</Link>
        <Link href="/admin/projects/new" className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">New project</Link>
        <Link href="/admin/services/new" className="rounded-md border border-ink px-4 py-2.5 text-sm font-semibold">New service</Link>
      </div>

      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Recent enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-semibold">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-muted">No enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-black/10 rounded-lg bg-white">
            {recent.map((e) => (
              <li key={e.id}>
                <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-mist">
                  <span className="font-semibold">{e.name} <span className="font-normal text-muted">· {e.service}</span></span>
                  <span className="text-xs uppercase tracking-wider text-accent">{e.status.replace('_', ' ')}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
