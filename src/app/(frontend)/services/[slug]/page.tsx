import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { PageHero } from '@/components/ui/PageHero'
import { CmsImage } from '@/components/ui/CmsImage'
import { RichContent } from '@/components/ui/ArticleBody'
import { ServiceCapabilities } from '@/components/sections/ServiceCapabilities'
import { GridAbstract, type AbstractVariant } from '@/components/sections/GridAbstract'
import { CtaBand } from '@/components/sections/CtaBand'
import { ProjectCard } from '@/components/cards/ProjectCard'
import { JsonLd } from '@/components/layout/JsonLd'
import { Reveal } from '@/components/animations/Reveal'
import { getPublishedServices, getServiceBySlug, getSiteSettings } from '@/lib/cms'
import { serviceJsonLd, serviceMetadata } from '@/lib/seo'
import type { Project } from '@/payload-types'

type Params = { slug: string }

const SERVICE_VARIANTS = new Set<string>([
  'graphic-design',
  'social-media-management',
  'ppc-advertising',
  'branding',
  'seo',
  'website-development',
])

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const [service, settings] = await Promise.all([getServiceBySlug(slug), getSiteSettings()])
  if (!service) return { title: 'Service not found', robots: { index: false } }
  return serviceMetadata(service, settings)
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service) notFound()

  const services = await getPublishedServices()
  const related = (service.relatedProjects ?? []).filter(
    (p): p is Project => typeof p === 'object' && p !== null && p.status === 'published',
  )
  const variant = service.layoutVariant ?? 'editorial'
  const abstractVariant: AbstractVariant = SERVICE_VARIANTS.has(service.slug)
    ? (service.slug as AbstractVariant)
    : 'default'
  const heroTitle = service.heroTitle || service.title
  const heroDescription = service.heroDescription || service.shortDescription
  const others = services.filter((s) => s.slug !== service.slug).slice(0, 3)

  // Distinct surface alternation so each of the six core services has its own visual rhythm.
  const lightOverview = service.slug === 'branding' || service.slug === 'ppc-advertising'
  const wideMediaHero = service.slug === 'social-media-management' || service.slug === 'graphic-design' || variant === 'grid'

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />

      {wideMediaHero ? (
        <>
          <PageHero
            eyebrow="Service"
            title={heroTitle}
            intro={heroDescription}
            crumbs={[{ name: 'Services', path: '/services' }, { name: service.title }]}
            visual={<GridAbstract variant={abstractVariant} />}
          />
          {service.featuredImage && (
            <div className="container-page mt-12">
              <div className="relative aspect-[21/9] overflow-hidden bg-brand-black">
                <CmsImage media={service.featuredImage} size="hero" sizes="100vw" priority />
              </div>
            </div>
          )}
        </>
      ) : (
        <PageHero
          eyebrow="Service"
          title={heroTitle}
          intro={heroDescription}
          crumbs={[{ name: 'Services', path: '/services' }, { name: service.title }]}
          visual={
            service.slug === 'seo' || service.slug === 'website-development' ? (
              <GridAbstract variant={abstractVariant} />
            ) : (
              <div className="absolute inset-0 overflow-hidden bg-brand-black">
                {service.featuredImage ? (
                  <CmsImage media={service.featuredImage} size="card" sizes="(min-width: 1024px) 33vw, 100vw" priority />
                ) : (
                  <GridAbstract variant={abstractVariant} />
                )}
              </div>
            )
          }
        />
      )}

      {service.fullDescription && (
        <section
          aria-labelledby="overview-title"
          className={lightOverview ? 'bg-brand-white py-28 text-brand-black md:py-36' : 'py-28 md:py-36'}
        >
          <div className="container-page grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="t-eyebrow text-brand-red">Service overview</p>
              <h2 id="overview-title" className="t-h2 mt-5">{service.title}</h2>
            </div>
            <Reveal className="lg:col-span-7 lg:col-start-6">
              <RichContent
                data={service.fullDescription}
                className={lightOverview ? 'prose-legal text-brand-black/85' : 'prose-graphix text-brand-white/80'}
              />
            </Reveal>
          </div>
        </section>
      )}

      <ServiceCapabilities
        variant={variant}
        items={service.capabilities ?? []}
        heading={`${service.title} capabilities`}
        intro={service.shortDescription}
      />

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <p className="t-eyebrow text-brand-red">Selected projects</p>
            <h2 id="related-title" className="t-h2 mt-5">Work in {service.title}</h2>
            <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2">
              {related.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="other-services" className="border-t border-brand-white/10 py-20">
          <div className="container-page">
            <h2 id="other-services" className="t-eyebrow text-brand-white/60">Other services</h2>
            <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {others.map((s) => (
                <li key={s.id}>
                  <Link href={`/services/${s.slug}`} className="link-underline inline-flex items-center gap-2 font-display text-2xl font-bold hover:text-brand-red">
                    {s.title} <ArrowUpRight aria-hidden className="h-5 w-5 text-brand-red" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand headline={`Ready to talk about ${service.title.toLowerCase()}?`} label="Start a Project" href={`/contact?service=${service.slug}`} />
    </>
  )
}
