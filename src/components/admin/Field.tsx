import type { ReactNode } from 'react';

export function Field({ label, name, children }: { label: string; name: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block font-semibold">{label}</label>
      {children}
    </div>
  );
}
