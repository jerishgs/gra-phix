import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs'
import { Reveal } from '@/components/animations/Reveal'
import { SplitText } from '@/components/animations/SplitText'
import { GridAbstract } from '@/components/sections/GridAbstract'

type PageHeroProps = {
  eyebrow: string
  title: string
  intro?: string | null
  crumbs: Crumb[]
  /** Optional right-hand visual. Defaults to the abstract grid composition. */
  visual?: React.ReactNode
}

/** Interior page hero: breadcrumbs, animated headline, intro and a supporting abstract visual. */
export function PageHero({ eyebrow, title, intro, crumbs, visual }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-brand-white/10 pb-20 pt-40 md:pb-28 md:pt-48">
      <div className="container-page relative z-10 grid items-end gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Reveal>
            <Breadcrumbs items={crumbs} />
          </Reveal>
          <Reveal delay={0.05}>
            <p className="t-eyebrow mt-10 text-brand-red">{eyebrow}</p>
          </Reveal>
          <SplitText text={title} as="h1" className="t-h1 mt-5 max-w-5xl" delay={0.1} />
          {intro && (
            <Reveal delay={0.3}>
              <p className="t-lead mt-8 max-w-2xl text-brand-white/75">{intro}</p>
            </Reveal>
          )}
        </div>
        <div className="relative hidden aspect-[4/5] lg:col-span-4 lg:block">
          {visual === undefined ? <GridAbstract /> : visual}
        </div>
      </div>
    </section>
  )
}
