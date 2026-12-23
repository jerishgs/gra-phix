'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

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

export default function AdminNav() {
  const path = usePathname();
  return NAV.map(([href, label]) => (
    <Link key={href} href={href} aria-current={path === href || (href !== '/admin' && path.startsWith(`${href}/`)) ? 'page' : undefined} className="rounded-md px-3 py-2 text-[0.9375rem] font-medium whitespace-nowrap hover:bg-mist aria-[current]:bg-ink aria-[current]:font-semibold aria-[current]:text-white">
      {label}
    </Link>
  ));
}
