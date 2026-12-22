import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { publicPosts } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Insights',
  description: 'Practical articles on design, branding, SEO, marketing and technology from the GRAPHIX_ team.',
  alternates: { canonical: '/insights' },
};

export default async function InsightsPage() {
  const [featured, ...rest] = await publicPosts();
  return (
    <>
      <PageHero eyebrow="Insights" title="Ideas on design, brands and marketing." />
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        {featured && (
          <Link href={`/insights/${featured.slug}`} className="group mb-16 block border-t-2 border-ink pt-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">Featured · {featured.category}</p>
            <h2 className="mt-3 font-display text-3xl font-bold group-hover:text-accent md:text-5xl">{featured.title}</h2>
            <p className="mt-4 max-w-2xl text-lg text-muted">{featured.excerpt}</p>
          </Link>
        )}
        <ul className="grid gap-10 md:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link href={`/insights/${p.slug}`} className="group block">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">{p.category}</p>
                <h3 className="mt-2 font-display text-xl font-bold group-hover:text-accent">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">{p.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
