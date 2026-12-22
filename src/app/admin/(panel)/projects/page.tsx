import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { listProjects } from '@/lib/content';

export default async function ProjectsAdminPage() {
  await requireAdmin();
  const projects = await listProjects();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Portfolio</h1>
        <Link href="/admin/projects/new" className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">New project</Link>
      </div>
      {projects.length === 0 ? (
        <p className="mt-8 rounded-lg bg-white p-6 text-muted">No projects yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-black/10 rounded-lg bg-white">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/projects/${p.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-mist">
                <span><span className="font-semibold">{p.title}</span> <span className="text-sm text-muted">· {p.category}{p.featured ? ' · Featured' : ''}</span></span>
                <span className={`text-xs font-semibold uppercase tracking-wider ${p.published ? 'text-ink' : 'text-muted'}`}>{p.published ? 'Published' : 'Draft'}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
