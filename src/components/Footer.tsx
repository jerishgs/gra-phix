import Link from 'next/link';
import Logo from './Logo';
import { serviceLinks, site } from '@/content/site';

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-4 md:px-8">
        <div className="md:col-span-1">
          <Logo tone="light" className="h-9 w-[137px]" />
          <p className="mt-5 text-sm leading-relaxed text-white/70">{site.description}</p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <h2 className="mb-4 font-display text-xs uppercase tracking-widest text-white/50">Explore</h2>
          <ul className="space-y-3">
            <li><Link href="/about" className="hover:text-accent">About</Link></li>
            <li><Link href="/portfolio" className="hover:text-accent">Portfolio</Link></li>
            <li><Link href="/insights" className="hover:text-accent">Insights</Link></li>
            <li><Link href="/contact" className="hover:text-accent">Contact</Link></li>
          </ul>
        </nav>
        <nav aria-label="Services" className="text-sm">
          <h2 className="mb-4 font-display text-xs uppercase tracking-widest text-white/50">Services</h2>
          <ul className="space-y-3">
            {serviceLinks.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-accent">{s.title}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="text-sm">
          <h2 className="mb-4 font-display text-xs uppercase tracking-widest text-white/50">Contact</h2>
          <a href={`mailto:${site.email}`} className="hover:text-accent">{site.email}</a>
          {site.social.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-4">
              {site.social.map((s) => (
                <li key={s.href}><a href={s.href} rel="noopener noreferrer" target="_blank" className="hover:text-accent">{s.label}</a></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-white/50 md:px-8">
          © {new Date().getFullYear()} GRAPHIX_. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
