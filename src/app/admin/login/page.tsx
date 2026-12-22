import type { Metadata } from 'next';
import LoginForm from './LoginForm';
import Logo from '@/components/Logo';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ changed?: string }> }) {
  const { changed } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <Logo className="mb-10 h-8 w-[109px]" />
        <h1 className="font-display text-2xl font-bold">Sign in to the admin</h1>
        {changed && <p className="mt-3 text-sm text-ink">Password changed. Please sign in with your new password.</p>}
        <LoginForm />
      </div>
    </main>
  );
}
