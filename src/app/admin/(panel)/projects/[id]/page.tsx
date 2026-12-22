import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProjectById } from '@/lib/content';
import { deleteProjectAction } from '@/app/admin/actions';
import ProjectForm from '../ProjectForm';
import ConfirmDelete from '@/components/admin/ConfirmDelete';

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const p = await getProjectById((await params).id);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/projects" className="text-sm font-semibold">← All projects</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Edit project</h1>
        <ConfirmDelete action={deleteProjectAction.bind(null, p.id)} message={`Delete "${p.title}"? This cannot be undone.`}>Delete</ConfirmDelete>
      </div>
      <div className="mt-8">
        <ProjectForm
          id={p.id}
          publicPath={p.published ? `/portfolio/${p.slug}` : undefined}
          values={{
            slug: p.slug, title: p.title, category: p.category, client: p.client, projectDate: p.projectDate ?? '', summary: p.summary,
            challenge: p.challenge, strategy: p.strategy, execution: p.execution, outcome: p.outcome, featured: p.featured, published: p.published,
          }}
        />
      </div>
    </>
  );
}
