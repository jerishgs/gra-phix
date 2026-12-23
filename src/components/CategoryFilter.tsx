'use client';

import { useState, type ReactNode } from 'react';

// Filter buttons above a list. Every item is in the page's HTML from the start, so search
// engines and visitors without JavaScript see the full list.
export default function CategoryFilter({ items, all, label, className }: { items: { key: string; category: string; node: ReactNode }[]; all: string; label: string; className: string }) {
  const [active, setActive] = useState('');
  const categories = [...new Set(items.map((i) => i.category))];
  const shown = items.filter((i) => !active || i.category === active);
  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label={label || undefined} className="mb-12 flex flex-wrap gap-x-7 gap-y-3">
          {['', ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={active === c}
              onClick={() => setActive(c)}
              className="border-b-3 border-transparent py-2 font-semibold text-soft transition-colors hover:text-fg aria-pressed:border-accent aria-pressed:text-fg"
            >
              {c || all}
            </button>
          ))}
        </div>
      )}
      <ul className={className}>
        {shown.map((i) => (
          <li key={i.key}>{i.node}</li>
        ))}
      </ul>
    </>
  );
}
