import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import AccountForm from './AccountForm';

export const metadata: Metadata = { title: 'Account' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ required?: string }> }) {
  const admin = await requireAdmin({ allowTemporary: true });
  const { required } = await searchParams;
  return (
    <>
      <h1 className="text-3xl font-bold">Account</h1>
      <p className="mt-2 text-sm text-muted">Signed in as {admin.email}</p>
      {(required || admin.mustChangePassword) && (
        <p className="mt-6 max-w-xl rounded-lg border border-accent bg-white p-4 text-sm">
          Your account uses a temporary password. Choose a new password before continuing.
        </p>
      )}
      <div className="mt-8 max-w-xl">
        <h2 className="text-xl font-bold">Change password</h2>
        <p className="mt-2 text-sm text-muted">At least 12 characters, with upper-case, lower-case and a number. Changing it signs you out everywhere, including here.</p>
        <AccountForm />
      </div>
    </>
  );
}
