'use client';

import { useFormStatus } from 'react-dom';
import { primary } from './ui';

export default function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={primary}>{pending ? 'Please wait' : children}</button>;
}
