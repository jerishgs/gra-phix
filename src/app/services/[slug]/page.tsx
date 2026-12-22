import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import { getService, services, site } from '@/content/site';

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return {
    title: service.title,
    description: service.intro,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.intro,
          provider: { '@type': 'Organization', name: site.name, url: site.url },
          url: `${site.url}/services/${service.slug}`,
        }}
      />
      <PageHero eyebrow="Service" title={service.title}>{service.intro}</PageHero>
      <section className="mx-auto max-w-7xl space-y-20 px-5 py-24 md:px-8">
        {service.sections.map((sec) => (
          <Reveal key={sec.heading}>
            <h2 className="font-display text-2xl font-bold md:text-3xl">{sec.heading}</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sec.items.map((item) => (
                <li key={item} className="border-t-2 border-ink pt-4 text-lg">{item}</li>
              ))}
            </ul>
          </Reveal>
        ))}
        <Link href="/portfolio" className="inline-block font-semibold underline decoration-accent decoration-2 underline-offset-4">See our work</Link>
      </section>
      <CtaBand />
    </>
  );
}
