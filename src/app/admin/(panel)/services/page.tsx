import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { listServices } from '@/lib/content';

export default async function ServicesAdminPage() {
  await requireAdmin();
  const services = await listServices();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Services</h1>
        <Link href="/admin/services/new" className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">New service</Link>
      </div>
      <ul className="mt-8 divide-y divide-black/10 rounded-lg bg-white">
        {services.map((s) => (
          <li key={s.id}>
            <Link href={`/admin/services/${s.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-mist">
              <span><span className="font-semibold">{s.title}</span> <span className="text-sm text-muted">/services/{s.slug}</span></span>
              <span className={`text-xs font-semibold uppercase tracking-wider ${s.published ? 'text-ink' : 'text-muted'}`}>{s.published ? 'Published' : 'Draft'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
