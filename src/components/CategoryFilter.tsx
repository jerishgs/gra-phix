'use client';

import { ViewTransition, addTransitionType, startTransition, useState, type ReactNode } from 'react';

type Item = { key: string; category: string; node: ReactNode };

// Filter buttons above a list. Every item is in the page's HTML from the start, so search
// engines and visitors without JavaScript see the full list. When one is chosen, the items that
// stay move to their new places. How that looks is at the end of globals.css.
export default function CategoryFilter({ items, all, label, className, controls = '' }: { items: Item[]; all: string; label: string; className: string; controls?: string }) {
  const [chosen, setChosen] = useState('');
  const [shown, setShown] = useState('');
  const categories = [...new Set(items.map((i) => i.category))];
  const within = (category: string) => items.filter((i) => !category || i.category === category);
  const choose = (category: string) => {
    window.dispatchEvent(new Event('rearrange')); // Motion.tsx: nothing in the list waits for its entrance any more
    setChosen(category);
    startTransition(() => {
      addTransitionType('filter');
      setShown(category);
    });
  };
  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label={label || undefined} className={`filter ${controls}`}>
          {['', ...categories].map((c) => (
            <button key={c} type="button" aria-pressed={chosen === c} onClick={() => choose(c)} className="nav-link">
              {c || all} <span className="filter-count">{within(c).length}</span>
            </button>
          ))}
        </div>
      )}
      <ul className={className}>
        {within(shown).map((i) => (
          <ViewTransition key={i.key} default="none" enter={{ filter: 'item-in', default: 'none' }} exit={{ filter: 'item-out', default: 'none' }} update={{ filter: 'item', default: 'none' }}>
            <li>{i.node}</li>
          </ViewTransition>
        ))}
      </ul>
    </>
  );
}
