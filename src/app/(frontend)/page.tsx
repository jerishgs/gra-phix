import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { HeroHome } from '@/components/sections/HeroHome'
import { ServicesIndex } from '@/components/sections/ServicesIndex'
import { WhyGraphix } from '@/components/sections/WhyGraphix'
import { ApproachTimeline } from '@/components/sections/ApproachTimeline'
import { Testimonials } from '@/components/sections/Testimonials'
import { CtaBand } from '@/components/sections/CtaBand'
import { ProjectCard } from '@/components/cards/ProjectCard'
import { Reveal } from '@/components/animations/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import {
  getHomepage,
  getHomepageProjects,
  getPublishedServices,
  getPublishedTestimonials,
  getSiteSettings,
} from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const [settings, homepage] = await Promise.all([getSiteSettings(), getHomepage()])
  return buildMetadata({
    title: settings.defaultSeoTitle || 'GRAPHIX_ — Creative & Digital Marketing Agency',
    description: homepage.seo?.description || settings.defaultSeoDescription || homepage.heroDescription,
    path: '/',
    seo: homepage.seo,
    settings,
  })
}

export default async function HomePage() {
  const homepage = await getHomepage()
  const [services, projects, testimonials] = await Promise.all([
    getPublishedServices(),
    getHomepageProjects(homepage),
    getPublishedTestimonials(),
  ])

  const primary = homepage.heroPrimaryCta ?? { label: 'Explore Our Work', url: '/portfolio' }
  const secondary = homepage.heroSecondaryCta ?? { label: 'Start a Project', url: '/contact' }
  const headline = homepage.heroHeadline || 'We build brands that *grow*.'
  const heroDescription =
    homepage.heroDescription ||
    'GRAPHIX_ combines creative design with digital marketing strategy, so your brand looks distinctive and your marketing is built to produce results.'

  return (
    <>
      <HeroHome
        headline={headline}
        description={heroDescription}
        primary={{ label: primary.label ?? 'Explore Our Work', url: primary.url ?? '/portfolio' }}
        secondary={{ label: secondary.label ?? 'Start a Project', url: secondary.url ?? '/contact' }}
      />

      {/* Introduction: who we are, what we do, what sets us apart */}
      <section id="intro" aria-labelledby="intro-title" className="border-t border-brand-white/10 py-28 md:py-36">
        <div className="container-page grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="t-eyebrow text-brand-red">Who we are</p>
            </Reveal>
            <h2 id="intro-title" className="t-h2 mt-5">{homepage.introHeading || 'A creative studio with a marketer’s focus.'}</h2>
            {homepage.introBody && (
              <Reveal delay={0.1}>
                <p className="t-lead mt-8 text-brand-white/75">{homepage.introBody}</p>
              </Reveal>
            )}
            <Reveal delay={0.2}>
              <Link href="/about" className="link-underline mt-10 inline-flex items-center gap-2 text-base font-semibold">
                Read more about us <ArrowRight aria-hidden className="h-4 w-4 text-brand-red" />
              </Link>
            </Reveal>
          </div>
          {homepage.introPoints && homepage.introPoints.length > 0 && (
            <ul className="grid gap-10 sm:grid-cols-2 lg:col-span-6 lg:pt-8">
              {homepage.introPoints.map((point, i) => (
                <Reveal as="li" key={`${point.title}-${i}`} delay={i * 0.08} className="border-t border-brand-white/20 pt-6">
                  <h3 className="t-h3">{point.title}</h3>
                  {point.text && <p className="t-body mt-3 text-brand-white/65">{point.text}</p>}
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Services overview */}
      <section aria-labelledby="services-title" className="border-t border-brand-white/10 py-28 md:py-36">
        <div className="container-page">
          <SectionHeading
            eyebrow="Services"
            title={homepage.servicesHeading || 'What we do'}
            titleId="services-title"
            intro={homepage.servicesIntro || undefined}
          />
          <div className="mt-20">
            <ServicesIndex services={services} />
          </div>
        </div>
      </section>

      {/* Why Graphix_ — light section for contrast */}
      {homepage.whyPoints && homepage.whyPoints.length > 0 && (
        <WhyGraphix heading={homepage.whyHeading || 'Why Graphix_'} points={homepage.whyPoints} tone="light" />
      )}

      {/* Featured projects */}
      {projects.length > 0 && (
        <section aria-labelledby="projects-title" className="py-28 md:py-36">
          <div className="container-page">
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <SectionHeading eyebrow="Portfolio" title={homepage.projectsHeading || 'Selected work'} titleId="projects-title" />
              <Link href="/portfolio" className="btn btn-secondary self-start md:self-auto">View all work</Link>
            </div>
            <div className="mt-20 grid gap-x-8 gap-y-20 lg:grid-cols-12">
              {projects.slice(0, 4).map((project, i) => {
                const wide = i % 3 === 0
                return (
                  <div key={project.id} className={wide ? 'lg:col-span-7' : 'lg:col-span-5 lg:mt-24'}>
                    <ProjectCard project={project} wide={wide} priority={i === 0} />
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Approach */}
      {homepage.approachSteps && homepage.approachSteps.length > 0 && (
        <section aria-labelledby="approach-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <SectionHeading eyebrow="Our approach" title={homepage.approachHeading || 'Our approach'} titleId="approach-title" as="h2" />
            <div className="mt-20">
              <ApproachTimeline
                steps={homepage.approachSteps.map((s) => ({ number: s.number, title: s.title, text: s.text }))}
              />
            </div>
          </div>
        </section>
      )}

      <Testimonials items={testimonials} heading={homepage.testimonialsHeading || 'Client voices'} />

      <CtaBand
        headline={homepage.ctaHeadline || "Let's Create Something That Moves Your Business Forward."}
        label={homepage.ctaButtonLabel || 'Start a Project'}
        href={homepage.ctaButtonUrl || '/contact'}
      />
    </>
  )
}
