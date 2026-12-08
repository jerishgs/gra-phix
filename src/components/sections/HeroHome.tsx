import Link from 'next/link'
import { SplitText } from '@/components/animations/SplitText'
import { MagneticLink } from '@/components/animations/MagneticButton'
import { Reveal } from '@/components/animations/Reveal'
import { GridAbstract } from '@/components/sections/GridAbstract'
import { ArrowDown } from 'lucide-react'

type HeroHomeProps = {
  headline: string
  description: string
  primary: { label: string; url: string }
  secondary: { label: string; url: string }
}

/** Full-screen homepage hero: masked headline, short introduction, two CTAs and an abstract visual. */
export function HeroHome({ headline, description, primary, secondary }: HeroHomeProps) {
  return (
    <section aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden pb-12 pt-32 md:pt-36">
      <div className="container-page relative z-10 grid flex-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="t-eyebrow text-brand-red">Creative &amp; Digital Marketing Agency</p>
          </Reveal>
          <h1 id="hero-title" className="t-display mt-6">
            <SplitText text={headline} as="span" className="block" delay={0.15} stagger={0.09} />
          </h1>
          <Reveal delay={0.55}>
            <p className="t-lead mt-8 max-w-xl text-brand-white/75">{description}</p>
          </Reveal>
          <Reveal delay={0.7} className="mt-10 flex flex-wrap items-center gap-4">
            <MagneticLink href={primary.url} className="btn btn-primary">{primary.label}</MagneticLink>
            <Link href={secondary.url} className="btn btn-secondary">{secondary.label}</Link>
          </Reveal>
        </div>
        <div className="relative aspect-square w-full max-w-[560px] justify-self-center lg:col-span-5 lg:justify-self-end">
          <GridAbstract />
        </div>
      </div>
      <a href="#intro" className="container-page mt-10 inline-flex items-center gap-3 text-sm text-brand-white/60 hover:text-brand-white">
        <ArrowDown aria-hidden className="h-4 w-4 animate-bounce motion-reduce:animate-none" />
        Scroll to explore
      </a>
    </section>
  )
}
