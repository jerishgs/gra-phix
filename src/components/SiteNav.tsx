'use client';

import { usePathname } from 'next/navigation';
import type { LinkValue } from '@/cms/fields';
import SmartLink from './SmartLink';

export default function SiteNav({ links, button }: { links: LinkValue[]; button: LinkValue | null }) {
  const path = usePathname().replace(/^\/admin\/preview/, '') || '/';
  const current = (href: string) => (href === path ? 'page' : href !== '/' && path.startsWith(`${href}/`) ? true : undefined);
  return (
    <>
      <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
        {links.map((l) => (
          <SmartLink key={l.href + l.label} href={l.href} aria-current={current(l.href)} className="border-b-3 border-transparent py-1 font-semibold transition-colors hover:border-accent aria-[current]:border-accent">
            {l.label}
          </SmartLink>
        ))}
        {button && <SmartLink href={button.href} className="btn min-h-0 px-6 py-3">{button.label}</SmartLink>}
      </nav>
      {/* The key closes the menu when the visitor arrives on another page. */}
      <details key={path} className="group lg:hidden">
        <summary aria-label="Menu" className="flex size-11 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="relative block h-3.5 w-7">
            <span className="absolute top-0 h-0.75 w-full bg-ink transition-transform group-open:translate-y-[0.34rem] group-open:rotate-45" />
            <span className="absolute bottom-0 h-0.75 w-full bg-ink transition-transform group-open:-translate-y-[0.34rem] group-open:-rotate-45" />
          </span>
        </summary>
        <nav aria-label="Main" className="absolute inset-x-0 top-full h-[calc(100dvh-var(--header-h))] overflow-y-auto bg-white px-gutter pt-6 pb-12">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href + l.label} className="border-b border-line">
                <SmartLink href={l.href} aria-current={current(l.href)} className="t-h2 block py-4 aria-[current]:text-accent-text">{l.label}</SmartLink>
              </li>
            ))}
          </ul>
          {button && <SmartLink href={button.href} className="btn mt-8 w-full">{button.label}</SmartLink>}
        </nav>
      </details>
    </>
  );
}
