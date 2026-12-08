'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export type ApproachStep = { number: string; title: string; text?: string | null }

/**
 * Scroll-driven process: the heading stays pinned while each step lights up in turn
 * and a red line fills alongside. Without JavaScript or with reduced motion, all steps
 * are simply shown in order.
 */
export function ApproachTimeline({ steps }: { steps: ApproachStep[] }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = root.current
    if (!container) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia('(max-width: 1023px)').matches) return

    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-step]', container)
      const line = container.querySelector<HTMLElement>('[data-line]')

      items.forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0.25 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: item, start: 'top 70%', end: 'top 35%', scrub: true },
          },
        )
      })

      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: container, start: 'top 60%', end: 'bottom 75%', scrub: true } },
        )
      }

      ScrollTrigger.create({
        trigger: container,
        start: 'top 120px',
        end: 'bottom bottom',
        pin: container.querySelector<HTMLElement>('[data-pin]'),
        pinSpacing: false,
        invalidateOnRefresh: true,
      })
    }, container)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="relative grid gap-16 lg:grid-cols-12 lg:gap-20">
      <div className="lg:col-span-4">
        <div data-pin className="lg:pt-6">
          <p className="t-small text-brand-white/60">Four stages, one continuous conversation with your team.</p>
        </div>
      </div>
      <div className="relative lg:col-span-8">
        <span data-line aria-hidden className="absolute bottom-0 left-0 top-0 w-[2px] origin-top bg-brand-red" />
        <ol className="space-y-20 pl-10 lg:space-y-40">
          {steps.map((step) => (
            <li key={step.number} data-step className="relative">
              <span aria-hidden className="absolute -left-10 top-3 h-3 w-3 -translate-x-[5px] bg-brand-red" />
              <p className="t-eyebrow text-brand-red">{step.number}</p>
              <h3 className="t-h2 mt-4">{step.title}</h3>
              {step.text && <p className="t-lead mt-6 max-w-xl text-brand-white/75">{step.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
