import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import AdminNav from '@/components/admin/AdminNav';
import Logo from '@/components/Logo';
import { logoutAction } from '../actions';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // Accounts with a temporary password can open this shell, but every page except Account
  // calls requireAdmin() and redirects them to Account.
  const admin = await requireAdmin({ allowTemporary: true });

  return (
    <div className="flex min-h-screen flex-col bg-mist text-ink md:flex-row">
      <aside className="border-b border-black/10 bg-white md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="md:sticky md:top-0">
          <div className="flex items-center justify-between gap-4 p-5 md:block">
            <Link href="/admin"><Logo className="h-6 w-auto" /></Link>
            <p className="truncate text-sm text-muted md:mt-6">{admin.email}</p>
          </div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
            <AdminNav />
            <form action={logoutAction} className="md:mt-4">
              <button type="submit" className="w-full rounded-md px-3 py-2 text-left text-[0.9375rem] font-medium whitespace-nowrap text-accent-text hover:bg-mist">Log out</button>
            </form>
          </nav>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-10">{children}</main>
    </div>
  );
}
