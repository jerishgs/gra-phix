import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ServicesIndex } from '@/components/sections/ServicesIndex'
import { WhyGraphix } from '@/components/sections/WhyGraphix'
import { ApproachTimeline } from '@/components/sections/ApproachTimeline'
import { CtaBand } from '@/components/sections/CtaBand'
import { Reveal } from '@/components/animations/Reveal'
import { getPageContent, getPublishedServices, getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getPageContent(), getSiteSettings()])
  return buildMetadata({
    title: 'Services',
    description: content.services.heroIntro || settings.defaultSeoDescription || 'Graphic design, social media management, PPC advertising, branding, SEO and website development.',
    path: '/services',
    settings,
  })
}

export default async function ServicesPage() {
  const [content, services] = await Promise.all([getPageContent(), getPublishedServices()])
  const s = content.services

  return (
    <>
      <PageHero
        eyebrow="Services"
        title={s.heroHeadline || 'Services built around how your business grows.'}
        intro={s.heroIntro}
        crumbs={[{ name: 'Services' }]}
      />

      <section aria-labelledby="overview-title" className="py-28 md:py-36">
        <div className="container-page">
          <SectionHeading eyebrow="Overview" title={s.overviewHeading || 'Six disciplines, one connected team'} titleId="overview-title" />
          <div className="mt-20">
            <ServicesIndex services={services} />
          </div>
        </div>
      </section>

      {/* Capabilities, grouped by service; each links to its own page */}
      <section aria-labelledby="capabilities-overview" className="border-y border-brand-white/10 py-28 md:py-36">
        <div className="container-page">
          <h2 id="capabilities-overview" className="t-h2 max-w-3xl">{s.capabilitiesHeading || 'Our capabilities'}</h2>
          <ul className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {services.map((service, i) => (
              <Reveal as="li" key={service.id} delay={(i % 2) * 0.08} className="border-t border-brand-white/15 pt-8">
                <h3 className="t-h3">
                  <Link href={`/services/${service.slug}`} className="link-underline hover:text-brand-red">{service.title}</Link>
                </h3>
                {service.capabilities && service.capabilities.length > 0 && (
                  <ul className="t-body mt-4 flex flex-wrap gap-2">
                    {service.capabilities.map((c, j) => (
                      <li key={`${c.title}-${j}`} className="border border-brand-white/25 px-3 py-1 text-sm text-brand-white/80">{c.title}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {s.whyPoints && s.whyPoints.length > 0 && (
        <WhyGraphix heading={s.whyHeading || 'Why choose Graphix_'} points={s.whyPoints} tone="light" />
      )}

      {s.steps && s.steps.length > 0 && (
        <section aria-labelledby="process-title" className="py-28 md:py-36">
          <div className="container-page">
            <SectionHeading eyebrow="Process" title={s.processHeading || 'Our working process'} titleId="process-title" />
            <div className="mt-20">
              <ApproachTimeline steps={s.steps.map((step) => ({ number: step.number, title: step.title, text: step.text }))} />
            </div>
          </div>
        </section>
      )}

      <CtaBand headline={s.ctaHeadline || "Let's Create Something That Moves Your Business Forward."} label="Start a Project" href="/contact" />
    </>
  )
}
