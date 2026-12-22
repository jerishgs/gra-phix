import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ENQUIRY_STATUSES, getEnquiry } from '@/lib/content';
import EnquiryForm from './EnquiryForm';

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const enquiry = await getEnquiry((await params).id);
  if (!enquiry) notFound();
  return (
    <>
      <Link href="/admin/enquiries" className="text-sm font-semibold">← All enquiries</Link>
      <h1 className="mt-4 font-display text-3xl font-bold">{enquiry.name}</h1>
      <p className="mt-1 text-sm text-muted">Received {new Date(enquiry.createdAt).toLocaleString('en-GB')}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <dl className="space-y-4 rounded-lg bg-white p-6 text-sm lg:col-span-1">
          <div><dt className="text-muted">Email</dt><dd><a className="font-semibold hover:text-accent" href={`mailto:${enquiry.email}`}>{enquiry.email}</a></dd></div>
          <div><dt className="text-muted">Phone</dt><dd className="font-semibold">{enquiry.phone}</dd></div>
          <div><dt className="text-muted">Company</dt><dd className="font-semibold">{enquiry.company || '—'}</dd></div>
          <div><dt className="text-muted">Service</dt><dd className="font-semibold">{enquiry.service}</dd></div>
          <div><dt className="text-muted">Budget</dt><dd className="font-semibold">{enquiry.budget || 'Not given'}</dd></div>
        </dl>
        <div className="space-y-8 lg:col-span-2">
          <section className="rounded-lg bg-white p-6">
            <h2 className="font-display text-lg font-bold">Message</h2>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed">{enquiry.message}</p>
          </section>
          <section className="rounded-lg bg-white p-6">
            <h2 className="font-display text-lg font-bold">Status and notes</h2>
            <EnquiryForm id={enquiry.id} status={enquiry.status} notes={enquiry.internalNotes} statuses={[...ENQUIRY_STATUSES]} />
          </section>
        </div>
      </div>
    </>
  );
}
