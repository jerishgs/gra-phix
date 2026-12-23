import Link from 'next/link';
import type { ReactNode } from 'react';
import { Status } from './ui';

export type Row = { key: string; href: string; name: string; note?: ReactNode; live: boolean; changed: boolean; extra?: ReactNode };

// A list of things that open in the editor, with what visitors can see of each.
export default function Listing({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-black/10 rounded-lg bg-white">
      {rows.map((r) => (
        <li key={r.key} className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-black/3">
          <div className="min-w-0">
            {/* The whole row opens the editor; other links in the row stay above it. */}
            <Link href={r.href} className="font-semibold after:absolute after:inset-0">{r.name}</Link>
            {r.note && <p className="text-sm text-muted">{r.note}</p>}
          </div>
          <div className="flex items-center gap-6">
            {r.extra && <div className="relative text-sm">{r.extra}</div>}
            <Status live={r.live} changed={r.changed} />
          </div>
        </li>
      ))}
    </ul>
  );
}
