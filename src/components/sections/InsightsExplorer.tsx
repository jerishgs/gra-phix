'use client'

import { useState } from 'react'
import { PostCard } from '@/components/cards/PostCard'
import type { Post } from '@/payload-types'

type FilterOption = { name: string; slug: string }

/** Insights list with category filter (mirrored in ?category=) and a featured article at the top. */
export function InsightsExplorer({
  posts,
  categories,
  initialCategory,
}: {
  posts: Post[]
  categories: FilterOption[]
  initialCategory?: string
}) {
  const [active, setActive] = useState(() =>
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

  const filtered = active === 'all'
    ? posts
    : posts.filter((p) => typeof p.category === 'object' && p.category?.slug === active)

  const featured = filtered.find((p) => p.featured) ?? filtered[0]
  const rest = filtered.filter((p) => p.id !== featured?.id)

  return (
    <div>
      <div role="group" aria-label="Filter articles by category" className="flex flex-wrap gap-3">
        {[{ name: 'All topics', slug: 'all' }, ...categories].map((c) => {
          const pressed = active === c.slug
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(c.slug)}
              className={`min-h-11 border px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ${
                pressed ? 'border-brand-red bg-brand-red text-brand-white' : 'border-brand-white/30 hover:border-brand-white'
              }`}
            >
              {c.name}
            </button>
          )
        })}
      </div>

      {!featured ? (
        <p className="t-lead mt-16 text-brand-white/70">No articles here yet. Check back soon.</p>
      ) : (
        <>
          <div className="mt-16 border-t border-brand-white/15 pt-16">
            <PostCard post={featured} featured />
          </div>
          {rest.length > 0 && (
            <div className="mt-20 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
