import { Reveal } from '@/components/animations/Reveal'
import { SplitText } from '@/components/animations/SplitText'

export type WhyPoint = { title: string; text?: string | null }

/** Advantages as an asymmetric numbered list on a black field. */
export function WhyGraphix({ heading, points, tone = 'dark' }: { heading: string; points: WhyPoint[]; tone?: 'dark' | 'light' }) {
  const isLight = tone === 'light'
  return (
    <section aria-labelledby="why-title" className={`py-28 md:py-36 ${isLight ? 'bg-brand-white text-brand-black' : ''}`}>
      <div className="container-page grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="t-eyebrow text-brand-red">Why Graphix_</p>
          </Reveal>
          <SplitText id="why-title" text={heading} as="h2" className="t-h2 mt-5" onView />
        </div>
        <ol className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:col-span-7">
          {points.map((p, i) => (
            <Reveal as="li" key={`${p.title}-${i}`} delay={(i % 2) * 0.1} className={`border-t-2 pt-6 ${isLight ? 'border-brand-black' : 'border-brand-white/20'} ${i === 0 ? 'border-brand-red' : ''}`}>
              <span className="t-eyebrow text-brand-red">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="t-h3 mt-4">{p.title}</h3>
              {p.text && <p className={`t-body mt-3 ${isLight ? 'text-brand-black/70' : 'text-brand-white/65'}`}>{p.text}</p>}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
