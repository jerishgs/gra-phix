import Link from 'next/link';
import Logo from './Logo';

const nav = [
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/insights', label: 'Insights' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link href="/" aria-label="GRAPHIX_ home" className="shrink-0">
          <Logo className="h-7 w-[107px] md:h-9 md:w-[137px]" />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm font-medium text-ink transition-colors hover:text-accent">
              {n.label}
            </Link>
          ))}
          <Link href="/contact" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
            Start a Project
          </Link>
        </nav>
        <details className="group md:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-black/10" aria-label="Open menu">
            <span className="text-xs font-semibold uppercase tracking-wider">Menu</span>
          </summary>
          <nav aria-label="Mobile" className="absolute inset-x-0 top-16 border-b border-black/5 bg-white px-5 py-6 shadow-lg">
            <ul className="flex flex-col gap-5">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-lg font-medium">{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
