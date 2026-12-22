import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { PROJECT_CATEGORIES } from '@/content/site';
import { publicProjects } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Selected branding, graphic design, website and digital marketing work by GRAPHIX_.',
  alternates: { canonical: '/portfolio' },
};

export default async function PortfolioPage() {
  const projects = await publicProjects();
  return (
    <>
      <PageHero eyebrow="Portfolio" title="Selected work.">
        Branding, graphic design, websites and digital marketing for businesses that care about the details.
      </PageHero>
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <ul className="mb-12 flex flex-wrap gap-3 text-sm">
          {PROJECT_CATEGORIES.map((c) => (
            <li key={c} className="rounded-full border border-black/15 px-4 py-2 text-muted">{c}</li>
          ))}
        </ul>
        {projects.length === 0 ? (
          <p className="max-w-xl text-lg text-muted">Our case studies are being prepared and will appear here. In the meantime, <Link href="/contact" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">talk to us</Link> about your project.</p>
        ) : (
          <ul className="grid gap-10 md:grid-cols-2">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/portfolio/${p.slug}`} className="group block">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">{p.category}</p>
                  <h2 className="mt-2 font-display text-2xl font-bold group-hover:text-accent">{p.title}</h2>
                  <p className="mt-2 text-muted">{p.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <CtaBand />
    </>
  );
}
