import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { publicServices } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Graphic design, branding, social media management, PPC advertising, SEO and website development from GRAPHIX_.',
  alternates: { canonical: '/services' },
};

export default async function ServicesPage() {
  const services = await publicServices();
  return (
    <>
      <PageHero eyebrow="Services" title="Everything your brand needs to be found and remembered.">
        Six connected services, which we can deliver individually or together.
      </PageHero>
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <ul className="divide-y divide-black/10 border-y border-black/10">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="group grid gap-4 py-10 md:grid-cols-12 md:items-center">
                <h2 className="font-display text-3xl font-bold md:col-span-5 group-hover:text-accent">{s.title}</h2>
                <p className="text-muted md:col-span-6">{s.summary}</p>
                <span className="font-semibold md:col-span-1 md:text-right">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
