import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/admin/ui';
import { UUID } from '@/cms/documents';
import { safeHref } from '@/cms/fields';
import { requireAdmin } from '@/lib/auth';
import { ENQUIRY_STATUSES, getEnquiry, received } from '@/lib/content';
import EnquiryForm from './EnquiryForm';

export const metadata: Metadata = { title: 'Enquiry' };

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const enquiry = UUID.test(id) ? await getEnquiry(id) : null;
  if (!enquiry) notFound();
  const website = enquiry.website && safeHref(/^https?:/i.test(enquiry.website) ? enquiry.website : `https://${enquiry.website}`);
  const link = 'font-semibold break-words underline underline-offset-4 hover:text-accent-text';
  const facts = [
    ['Email', <a key="e" className={link} href={`mailto:${enquiry.email}`}>{enquiry.email}</a>],
    ['Phone', <a key="p" className={link} href={`tel:${enquiry.phone.replace(/[^\d+]/g, '')}`}>{enquiry.phone}</a>],
    ['Company', enquiry.company],
    ['Website', website && <a key="w" className={link} href={website} target="_blank" rel="noopener noreferrer nofollow">{enquiry.website}</a>],
    ['Service', enquiry.service],
    ['Budget', enquiry.budget],
  ] as const;
  return (
    <>
      <Link href="/admin/enquiries" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"><Icon name="back" className="size-4" />All enquiries</Link>
      <h1 className="mt-4 text-3xl font-bold break-words">{enquiry.name}</h1>
      <p className="mt-1 text-muted">Received {received(enquiry.created_at)}</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <dl className="space-y-4 rounded-lg bg-white p-6">
          {facts.map(([name, value]) => <div key={name}><dt className="text-sm text-muted">{name}</dt><dd className="font-semibold break-words">{value || <span className="font-normal text-muted">Not given</span>}</dd></div>)}
        </dl>
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-lg bg-white p-6">
            <h2 className="text-lg font-bold">Message</h2>
            <p className="mt-3 leading-relaxed break-words whitespace-pre-wrap">{enquiry.message}</p>
          </section>
          <section className="rounded-lg bg-white p-6">
            <h2 className="text-lg font-bold">Status and notes</h2>
            <EnquiryForm id={enquiry.id} status={enquiry.status} notes={enquiry.internal_notes} statuses={[...ENQUIRY_STATUSES]} />
          </section>
        </div>
      </div>
    </>
  );
}
