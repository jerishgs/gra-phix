import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getServiceById } from '@/lib/content';
import { deleteServiceAction } from '@/app/admin/actions';
import ServiceForm from '../ServiceForm';
import ConfirmDelete from '@/components/admin/ConfirmDelete';

const toText = (sections: { heading: string; items: string[] }[]) =>
  sections.map((s) => [s.heading, ...s.items].join('\n')).join('\n\n');

export default async function EditServicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  const s = await getServiceById(id);
  if (!s) notFound();
  return (
    <>
      <Link href="/admin/services" className="text-sm font-semibold">← All services</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Edit: {s.title}</h1>
        <ConfirmDelete action={deleteServiceAction.bind(null, s.id)} message={`Delete the ${s.title} service page? This cannot be undone.`}>Delete</ConfirmDelete>
      </div>
      {saved && <p className="mt-4 text-sm">Service created.</p>}
      <div className="mt-8">
        <ServiceForm
          id={s.id}
          publicPath={`/services/${s.slug}`}
          values={{ slug: s.slug, title: s.title, summary: s.summary, intro: s.intro, sections: toText(s.sections), published: s.published, sortOrder: s.sortOrder }}
        />
      </div>
    </>
  );
}
