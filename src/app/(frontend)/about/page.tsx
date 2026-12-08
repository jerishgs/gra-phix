import type { Metadata } from 'next'
import { PageHero } from '@/components/ui/PageHero'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/animations/Reveal'
import { ApproachTimeline } from '@/components/sections/ApproachTimeline'
import { TeamGrid } from '@/components/sections/TeamGrid'
import { CtaBand } from '@/components/sections/CtaBand'
import { getHomepage, getPageContent, getPublishedServices, getPublishedTeam, getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getPageContent(), getSiteSettings()])
  return buildMetadata({
    title: 'About',
    description: content.about.heroIntro || settings.defaultSeoDescription || 'About GRAPHIX_, a creative and digital marketing agency.',
    path: '/about',
    settings,
  })
}

export default async function AboutPage() {
  const [content, homepage, team, services] = await Promise.all([
    getPageContent(),
    getHomepage(),
    getPublishedTeam(),
    getPublishedServices(),
  ])
  const about = content.about

  return (
    <>
      <PageHero
        eyebrow="About us"
        title={about.heroHeadline || 'A creative and digital marketing agency with a point of view.'}
        intro={about.heroIntro}
        crumbs={[{ name: 'About' }]}
      />

      {/* Who we are */}
      <section aria-labelledby="who-title" className="py-28 md:py-36">
        <div className="container-page grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Who we are" title={about.whoHeading || 'Who we are'} titleId="who-title" as="h2" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            {about.whoText && (
              <Reveal>
                <p className="t-lead whitespace-pre-line text-brand-white/80">{about.whoText}</p>
              </Reveal>
            )}
            <ul className="mt-14 grid gap-x-8 gap-y-3 border-t border-brand-white/15 pt-8 sm:grid-cols-2">
              {services.map((s) => (
                <li key={s.id} className="t-body text-brand-white/85">
                  <span className="mr-3 text-brand-red" aria-hidden>■</span>{s.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Mission and vision */}
      <section aria-labelledby="mission-title" className="bg-brand-white py-28 text-brand-black md:py-36">
        <div className="container-page grid gap-16 md:grid-cols-2">
          <Reveal>
            <p className="t-eyebrow text-brand-red">{about.missionHeading || 'Our Mission'}</p>
            <h2 id="mission-title" className="t-h2 mt-5">{about.missionHeading || 'Our Mission'}</h2>
            {about.missionText && <p className="t-lead mt-8 text-brand-black/80">{about.missionText}</p>}
          </Reveal>
          <Reveal delay={0.15} className="md:border-l md:border-brand-black/15 md:pl-16">
            <p className="t-eyebrow text-brand-red">{about.visionHeading || 'Our Vision'}</p>
            <h2 className="t-h2 mt-5">{about.visionHeading || 'Our Vision'}</h2>
            {about.visionText && <p className="t-lead mt-8 text-brand-black/80">{about.visionText}</p>}
          </Reveal>
        </div>
      </section>

      {/* Expertise */}
      {about.expertise && about.expertise.length > 0 && (
        <section aria-labelledby="expertise-title" className="py-28 md:py-36">
          <div className="container-page">
            <SectionHeading eyebrow="Expertise" title={about.expertiseHeading || 'Our Expertise'} titleId="expertise-title" />
            <ul className="mt-20 grid gap-x-12 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {about.expertise.map((item, i) => (
                <Reveal as="li" key={`${item.title}-${i}`} delay={(i % 3) * 0.08} className="border-t-2 border-brand-white/20 pt-6">
                  <h3 className="t-h3">{item.title}</h3>
                  {item.text && <p className="t-body mt-3 text-brand-white/65">{item.text}</p>}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Approach */}
      {homepage.approachSteps && homepage.approachSteps.length > 0 && (
        <section aria-labelledby="about-approach-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <SectionHeading eyebrow="How we work" title={about.approachHeading || 'How We Work With Clients'} titleId="about-approach-title" intro={about.approachIntro || undefined} />
            <div className="mt-20">
              <ApproachTimeline steps={homepage.approachSteps.map((s) => ({ number: s.number, title: s.title, text: s.text }))} />
            </div>
          </div>
        </section>
      )}

      {/* Team */}
      {team.length > 0 && (
        <section aria-labelledby="team-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <SectionHeading eyebrow="Team" title={about.teamHeading || 'The People'} titleId="team-title" />
            <div className="mt-20">
              <TeamGrid members={team} />
            </div>
          </div>
        </section>
      )}

      <CtaBand headline={about.ctaHeadline || "Let's Start a Project."} label="Start a Project" href="/contact" />
    </>
  )
}
