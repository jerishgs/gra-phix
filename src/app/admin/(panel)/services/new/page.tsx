import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import ServiceForm from '../ServiceForm';

export default async function NewServicePage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/services" className="text-sm font-semibold">← All services</Link>
      <h1 className="mt-4 font-display text-3xl font-bold">New service</h1>
      <div className="mt-8">
        <ServiceForm id={null} values={{ slug: '', title: '', summary: '', intro: '', sections: '', published: false, sortOrder: 0 }} />
      </div>
    </>
  );
}
