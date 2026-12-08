'use client'

import { useState } from 'react'
import { ProjectCard } from '@/components/cards/ProjectCard'
import type { Project } from '@/payload-types'

type FilterOption = { name: string; slug: string }

/**
 * Work grid with category filtering. The chosen category is mirrored in the URL
 * (?category=portfolio-branding) so a filtered view can be shared. The initial
 * value comes from the server (searchParams) and is validated against known categories.
 */
export function PortfolioExplorer({
  projects,
  categories,
  initialCategory,
}: {
  projects: Project[]
  categories: FilterOption[]
  initialCategory?: string
}) {
  const [active, setActive] = useState<string>(() =>
    initialCategory && (initialCategory === 'all' || categories.some((c) => c.slug === initialCategory))
      ? initialCategory
      : 'all',
  )

  const choose = (slug: string) => {
    setActive(slug)
    const url = new URL(window.location.href)
    if (slug === 'all') url.searchParams.delete('category')
    else url.searchParams.set('category', slug)
    window.history.replaceState(null, '', url.toString())
  }

  const visible = active === 'all'
    ? projects
    : projects.filter((p) => typeof p.category === 'object' && p.category?.slug === active)

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-3">
        {[{ name: 'All projects', slug: 'all' }, ...categories].map((c) => {
          const pressed = active === c.slug
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(c.slug)}
              className={`min-h-11 border px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ${
                pressed ? 'border-brand-red bg-brand-red text-brand-white' : 'border-brand-white/30 text-brand-white hover:border-brand-white'
              }`}
            >
              {c.name}
            </button>
          )
        })}
      </div>

      <p className="t-small mt-8 text-brand-white/60" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
      </p>

      {visible.length === 0 ? (
        <p className="t-lead mt-12 text-brand-white/70">No projects in this category yet.</p>
      ) : (
        <div className="mt-10 grid gap-x-8 gap-y-20 lg:grid-cols-12">
          {visible.map((project, i) => {
            // Alternate 7/5 column spans in pairs for an asymmetric rhythm on large screens.
            const row = Math.floor(i / 2)
            const wide = (row % 2 === 0) === (i % 2 === 0)
            return (
              <div key={project.id} className={wide ? 'lg:col-span-7' : 'lg:col-span-5 lg:mt-24'}>
                <ProjectCard project={project} wide={wide} priority={i < 2} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
