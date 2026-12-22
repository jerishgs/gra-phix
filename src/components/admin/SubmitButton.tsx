'use client';

import { useFormStatus } from 'react-dom';

export default function SubmitButton({ children, tone = 'primary' }: { children: React.ReactNode; tone?: 'primary' | 'danger' }) {
  const { pending } = useFormStatus();
  const color = tone === 'danger' ? 'bg-white text-accent border border-accent' : 'bg-ink text-white';
  return (
    <button type="submit" disabled={pending} className={`rounded-md px-5 py-2.5 text-sm font-semibold disabled:opacity-60 ${color}`}>
      {pending ? 'Saving…' : children}
    </button>
  );
}
