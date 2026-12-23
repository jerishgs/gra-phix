'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Icon, button } from './ui';

const NAV = [
  ['/admin', 'Dashboard'],
  ['/admin/enquiries', 'Enquiries'],
  ['/admin/pages', 'Pages'],
  ['/admin/services', 'Services'],
  ['/admin/projects', 'Portfolio'],
  ['/admin/posts', 'Insights'],
  ['/admin/media', 'Media'],
  ['/admin/settings', 'Site settings'],
  ['/admin/account', 'Account'],
] as const;

export default function AdminNav({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false); // on phones, where the menu is folded away
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen(!open)} className={`${button} md:hidden`}>
        Menu<Icon name="chevron" className={`size-4 ${open ? '-rotate-90' : 'rotate-90'}`} />
      </button>
      <nav id="admin-menu" aria-label="Admin" className={`w-full grid-cols-2 gap-1 md:mt-6 md:flex md:flex-col ${open ? 'grid' : 'hidden'}`}>
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href || (href !== '/admin' && path.startsWith(`${href}/`)) ? 'page' : undefined} className="rounded-md px-3 py-2 text-[0.9375rem] font-medium whitespace-nowrap hover:bg-mist aria-[current]:bg-ink aria-[current]:font-semibold aria-[current]:text-white">
            {label}
          </Link>
        ))}
        {children}
      </nav>
    </>
  );
}
