import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { logoutAction } from '../actions';
import Logo from '@/components/Logo';

const nav = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/enquiries', label: 'Enquiries' },
  { href: '/admin/services', label: 'Services' },
  { href: '/admin/projects', label: 'Portfolio' },
  { href: '/admin/posts', label: 'Insights' },
  { href: '/admin/account', label: 'Account' },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin({ allowTemporary: true });
  const path = (await headers()).get('x-pathname') ?? '';
  if (admin.mustChangePassword && !path.startsWith('/admin/account')) redirect('/admin/account?required=1');

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-black/10 bg-white md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-5 md:block">
          <Link href="/admin"><Logo className="h-6 w-[82px]" /></Link>
          <p className="mt-0 text-xs text-muted md:mt-6">{admin.email}</p>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium hover:bg-mist">{n.label}</Link>
          ))}
          <form action={logoutAction} className="md:mt-4">
            <button type="submit" className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-accent hover:bg-mist">Log out</button>
          </form>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 p-5 md:p-10">{children}</div>
    </div>
  );
}
