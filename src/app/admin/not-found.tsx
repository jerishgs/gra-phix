import Link from 'next/link';
import { button } from '@/components/admin/ui';

export default function AdminNotFound() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">This page does not exist</h1>
      <p className="mt-2 mb-6 text-muted">It may have been deleted, or the address is wrong.</p>
      <Link href="/admin" className={button}>Go to the dashboard</Link>
    </main>
  );
}
