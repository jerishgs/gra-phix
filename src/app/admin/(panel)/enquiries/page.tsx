import type { Metadata } from 'next';
import Link from 'next/link';
import { inputStyle, primary } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { ENQUIRY_STATUSES, listEnquiries, received } from '@/lib/content';

export const metadata: Metadata = { title: 'Enquiries' };

const label = (s: string) => s.replace('_', ' ');

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status = '', q = '' } = await searchParams;
  const rows = await listEnquiries({ status, search: q });
  return (
    <>
      <h1 className="text-3xl font-bold">Enquiries</h1>
      <form className="mt-6 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Search name, email, company, phone" className={`${inputStyle} max-w-xs`} aria-label="Search enquiries" />
        <select name="status" defaultValue={status} className={`${inputStyle} max-w-[12rem]`} aria-label="Filter by status">
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <button type="submit" className={primary}>Apply</button>
      </form>
      <p className="mt-6 text-sm text-muted">{rows.length} shown (latest 200)</p>
      <div className="mt-3 overflow-x-auto rounded-lg bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-black/10 text-muted">
            <tr><th className="p-4">Received</th><th className="p-4">Name</th><th className="p-4">Service</th><th className="p-4">Contact</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {rows.map((e) => (
              <tr key={e.id} className="hover:bg-mist">
                <td className="p-4 whitespace-nowrap">{received(e.created_at)}</td>
                <td className="p-4"><Link href={`/admin/enquiries/${e.id}`} className="font-semibold hover:underline">{e.name}</Link>{e.company && <span className="block text-muted">{e.company}</span>}</td>
                <td className="p-4">{e.service}</td>
                <td className="p-4">{e.email}<span className="block text-muted">{e.phone}</span></td>
                <td className="p-4 capitalize">{label(e.status)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-muted">No enquiries match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
