import type { Metadata } from 'next';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import CtaBand from '@/components/CtaBand';
import JsonLd from '@/components/JsonLd';
import { site } from '@/content/site';
import { publicPosts, publicServices } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'GRAPHIX_ | Creative & Digital Marketing Agency',
  description: site.description,
  alternates: { canonical: '/' },
};

const approach = [
  { step: '01', title: 'Discover', text: 'We learn your business, audience and goals before we design anything.' },
  { step: '02', title: 'Strategize', text: 'We turn what we learn into a clear plan with measurable targets.' },
  { step: '03', title: 'Create', text: 'We design, build and write, with regular check-ins along the way.' },
  { step: '04', title: 'Grow', text: 'We launch, measure, and refine so results keep improving.' },
];

const why = [
  { title: 'Creativity', text: 'Distinctive ideas grounded in the brief, not trends for their own sake.' },
  { title: 'Strategy', text: 'Every decision links back to a business goal you can track.' },
  { title: 'Quality', text: 'Careful craft in typography, detail and every file we hand over.' },
  { title: 'Performance', text: 'Fast pages, clean code and campaigns measured against real outcomes.' },
  { title: 'Collaboration', text: 'Clear communication and shared ownership from the first call.' },
];

export default async function HomePage() {
  const [services, posts] = await Promise.all([publicServices(), publicPosts()]);
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: site.name,
          url: site.url,
          email: site.email,
          description: site.description,
        }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:64px_64px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-24 md:grid-cols-12 md:px-8 md:py-36">
          <div className="md:col-span-8">
            <p className="mb-6 font-display text-xs font-semibold uppercase tracking-[0.2em] text-accent">Creative &amp; digital marketing agency</p>
            <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
              Ideas that <span className="text-accent">get noticed.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70">
              GRAPHIX_ designs brands, graphics, websites and campaigns that look considered and perform in the market.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/contact" className="rounded-full bg-accent px-7 py-4 font-semibold transition-transform hover:-translate-y-0.5">Start a Project</Link>
              <Link href="/portfolio" className="rounded-full border border-white/30 px-7 py-4 font-semibold transition-colors hover:border-white">Explore Our Work</Link>
            </div>
          </div>
          <div aria-hidden className="flex items-end md:col-span-4">
            <div className="grid w-full grid-cols-2 gap-3">
              <div className="aspect-square bg-accent" />
              <div className="aspect-square border border-white/20" />
              <div className="aspect-square border border-white/20" />
              <div className="aspect-square bg-white" />
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-24 md:grid-cols-2 md:px-8">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">A creative partner for ambitious brands.</h2>
        </Reveal>
        <Reveal className="space-y-5 text-lg leading-relaxed text-muted">
          <p>We combine design, content and digital marketing under one roof, so your brand looks and sounds the same everywhere your customers meet it.</p>
          <p>Our work covers identity and design, social media, paid advertising, SEO and websites. Learn more about how we work.</p>
          <Link href="/about" className="inline-block font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">About GRAPHIX_</Link>
        </Reveal>
      </section>

      {/* Services */}
      <section className="bg-mist py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="mb-14 font-display text-3xl font-bold tracking-tight md:text-5xl">What we do</h2>
          <ul className="grid gap-px overflow-hidden border border-black/10 bg-black/10 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <li key={s.slug} className="group bg-white">
                <Reveal>
                  <Link href={`/services/${s.slug}`} className="flex h-full flex-col gap-4 p-8 transition-colors group-hover:bg-ink group-hover:text-white">
                    <span className="font-display text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="font-display text-2xl font-bold">{s.title}</h3>
                    <p className="text-muted transition-colors group-hover:text-white/70">{s.summary}</p>
                    <span className="mt-auto pt-6 text-sm font-semibold">Learn more →</span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why Graphix */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <h2 className="mb-14 font-display text-3xl font-bold tracking-tight md:text-5xl">Why GRAPHIX_</h2>
        <ul className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {why.map((w) => (
            <li key={w.title} className="border-t-2 border-ink pt-5">
              <h3 className="font-display text-xl font-bold">{w.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{w.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Approach */}
      <section className="bg-ink py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="mb-14 font-display text-3xl font-bold tracking-tight md:text-5xl">Our approach</h2>
          <ol className="grid gap-8 md:grid-cols-4">
            {approach.map((a) => (
              <li key={a.step}>
                <Reveal>
                  <p className="font-display text-sm text-accent">{a.step}</p>
                  <h3 className="mt-3 font-display text-2xl font-bold">{a.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/70">{a.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Insights preview */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <div className="mb-12 flex items-end justify-between gap-6">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">Latest insights</h2>
            <Link href="/insights" className="hidden text-sm font-semibold md:block">All insights →</Link>
          </div>
          <ul className="grid gap-8 md:grid-cols-2">
            {posts.slice(0, 2).map((p) => (
              <li key={p.slug}>
                <Link href={`/insights/${p.slug}`} className="group block border-t border-black/10 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">{p.category}</p>
                  <h3 className="mt-3 font-display text-2xl font-bold group-hover:text-accent">{p.title}</h3>
                  <p className="mt-3 text-muted">{p.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaBand />
    </>
  );
}
