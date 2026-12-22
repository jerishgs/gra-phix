import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import ProjectForm from '../ProjectForm';

export default async function NewProjectPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/projects" className="text-sm font-semibold">← All projects</Link>
      <h1 className="mt-4 font-display text-3xl font-bold">New project</h1>
      <div className="mt-8">
        <ProjectForm id={null} values={{ slug: '', title: '', category: '', client: '', projectDate: '', summary: '', challenge: '', strategy: '', execution: '', outcome: '', featured: false, published: false }} />
      </div>
    </>
  );
}
