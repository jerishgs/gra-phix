import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { ENQUIRY_STATUSES, listEnquiries } from '@/lib/content';
import { inputClass } from '@/components/admin/Field';

const label = (s: string) => s.replace('_', ' ');

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status = '', q = '' } = await searchParams;
  const rows = await listEnquiries(status, q);
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Enquiries</h1>
      <form className="mt-6 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Search name, email, company, phone" className={`${inputClass} max-w-xs`} aria-label="Search enquiries" />
        <select name="status" defaultValue={status} className={`${inputClass} max-w-[12rem]`} aria-label="Filter by status">
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <button type="submit" className="rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">Apply</button>
      </form>
      <p className="mt-6 text-sm text-muted">{rows.length} shown (latest 200)</p>
      <div className="mt-3 overflow-x-auto rounded-lg bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-black/10 text-xs uppercase tracking-wider text-muted">
            <tr><th className="p-4">Received</th><th className="p-4">Name</th><th className="p-4">Service</th><th className="p-4">Contact</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {rows.map((e) => (
              <tr key={e.id} className="hover:bg-mist">
                <td className="p-4 whitespace-nowrap">{new Date(e.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                <td className="p-4"><Link href={`/admin/enquiries/${e.id}`} className="font-semibold hover:text-accent">{e.name}</Link>{e.company && <span className="block text-muted">{e.company}</span>}</td>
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
