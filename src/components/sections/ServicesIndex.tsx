'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { CmsImage } from '@/components/ui/CmsImage'
import type { Service } from '@/payload-types'

/**
 * Editorial services list. Desktop: hovering a row previews its image in a sticky panel.
 * Mobile: each row carries its own thumbnail.
 */
export function ServicesIndex({ services }: { services: Service[] }) {
  const [active, setActive] = useState(0)
  const current = services[active] ?? services[0]
  if (!current) return null

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="relative hidden lg:col-span-5 lg:block">
        <div className="sticky top-32">
          <div className="relative aspect-[4/5] overflow-hidden bg-brand-black">
            {services.map((s, i) => (
              <div key={s.id} className={`absolute inset-0 transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}>
                <CmsImage media={s.featuredImage} size="card" sizes="40vw" />
              </div>
            ))}
          </div>
          <p className="t-small mt-4 text-brand-white/60">Hover a service to preview it.</p>
        </div>
      </div>

      <ol className="lg:col-span-7">
        {services.map((service, index) => (
          <li key={service.id} className="border-t border-brand-white/15 last:border-b" onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)}>
            <Link href={`/services/${service.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-8 transition-colors duration-300 md:gap-8 md:py-10">
              <span className="t-eyebrow text-brand-red tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="block font-display text-3xl font-bold leading-tight transition-transform duration-500 group-hover:translate-x-2 md:text-5xl">
                  {service.title}
                </span>
                <span className="t-body mt-3 block max-w-xl text-brand-white/65">{service.shortDescription}</span>
                <span className="t-small mt-4 inline-flex items-center gap-2 font-semibold text-brand-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  Explore service <ArrowUpRight aria-hidden className="h-4 w-4 text-brand-red" />
                </span>
              </span>
              <span className="relative hidden h-20 w-20 shrink-0 overflow-hidden bg-brand-black sm:block lg:hidden">
                <CmsImage media={service.featuredImage} size="thumbnail" sizes="80px" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
