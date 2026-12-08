import { CmsImage } from '@/components/ui/CmsImage'
import { Reveal } from '@/components/animations/Reveal'
import type { Testimonial } from '@/payload-types'

/** Client quotes. Renders nothing when no testimonial is published. */
export function Testimonials({ items, heading }: { items: Testimonial[]; heading: string }) {
  if (items.length === 0) return null
  return (
    <section aria-labelledby="testimonials-title" className="border-t border-brand-white/10 py-28 md:py-36">
      <div className="container-page">
        <Reveal>
          <p className="t-eyebrow text-brand-red">{heading}</p>
        </Reveal>
        <h2 id="testimonials-title" className="sr-only">{heading}</h2>
        <ul className="mt-14 grid gap-px bg-brand-white/10 md:grid-cols-2">
          {items.map((t, i) => (
            <li key={t.id} className="bg-brand-black p-8 md:p-12">
              <Reveal delay={i * 0.08}>
                <blockquote className="font-display text-2xl font-semibold leading-snug md:text-3xl">
                  <span aria-hidden className="mb-4 block text-6xl leading-none text-brand-red">“</span>
                  {t.testimonial}
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-4">
                  {typeof t.clientImage === 'object' && t.clientImage && (
                    <span className="relative block h-14 w-14 overflow-hidden bg-brand-white/10">
                      <CmsImage media={t.clientImage} size="thumbnail" sizes="56px" />
                    </span>
                  )}
                  <span>
                    <span className="block font-semibold">{t.clientName}</span>
                    <span className="t-small block text-brand-white/60">
                      {[t.designation, t.company].filter(Boolean).join(', ')}
                    </span>
                  </span>
                </figcaption>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
