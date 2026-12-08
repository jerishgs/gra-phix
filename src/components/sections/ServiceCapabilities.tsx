import { Reveal } from '@/components/animations/Reveal'
import type { Service } from '@/payload-types'

type Capability = NonNullable<Service['capabilities']>[number]

/**
 * Capabilities in one of three presentations, chosen per service in the CMS:
 * editorial (numbered list), grid (tiles) or split (sticky title with stacked rows).
 */
export function ServiceCapabilities({
  variant,
  items,
  heading,
  intro,
}: {
  variant: Service['layoutVariant']
  items: Capability[]
  heading: string
  intro?: string
}) {
  if (items.length === 0) return null

  if (variant === 'grid') {
    return (
      <section aria-labelledby="capabilities-title" className="py-28 md:py-36">
        <div className="container-page">
          <h2 id="capabilities-title" className="t-h2 max-w-3xl">{heading}</h2>
          {intro && <p className="t-lead mt-6 max-w-2xl text-brand-white/70">{intro}</p>}
          <ul className="mt-16 grid gap-px bg-brand-white/15 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <Reveal as="li" key={`${item.title}-${i}`} delay={(i % 3) * 0.06} className="group relative flex min-h-64 flex-col justify-between bg-brand-black p-8 transition-colors duration-500 hover:bg-brand-red">
                <span className="t-eyebrow text-brand-red transition-colors group-hover:text-brand-white">{String(i + 1).padStart(2, '0')}</span>
                <div className="mt-16">
                  <h3 className="t-h3">{item.title}</h3>
                  {item.description && <p className="t-small mt-3 text-brand-white/65 transition-colors group-hover:text-brand-white/90">{item.description}</p>}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  if (variant === 'split') {
    return (
      <section aria-labelledby="capabilities-title" className="py-28 md:py-36">
        <div className="container-page grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <h2 id="capabilities-title" className="t-h2">{heading}</h2>
              {intro && <p className="t-lead mt-6 text-brand-white/70">{intro}</p>}
            </div>
          </div>
          <ul className="lg:col-span-7 lg:col-start-6">
            {items.map((item, i) => (
              <Reveal as="li" key={`${item.title}-${i}`} className="grid gap-4 border-t border-brand-white/15 py-8 last:border-b sm:grid-cols-[1fr_2fr] sm:gap-10">
                <h3 className="t-h3">{item.title}</h3>
                {item.description && <p className="t-body text-brand-white/70">{item.description}</p>}
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  // editorial (default)
  return (
    <section aria-labelledby="capabilities-title" className="border-y border-brand-white/10 py-28 md:py-36">
      <div className="container-page grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="t-eyebrow text-brand-red">Capabilities</p>
          <h2 id="capabilities-title" className="t-h2 mt-5">{heading}</h2>
          {intro && <p className="t-lead mt-6 text-brand-white/70">{intro}</p>}
        </div>
        <ol className="lg:col-span-7">
          {items.map((item, i) => (
            <Reveal as="li" key={`${item.title}-${i}`} delay={(i % 4) * 0.05} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-brand-white/15 py-7 last:border-b">
              <span className="t-eyebrow pt-1 text-brand-red">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="t-h3">{item.title}</h3>
                {item.description && <p className="t-body mt-2 text-brand-white/70">{item.description}</p>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
