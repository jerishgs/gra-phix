import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { JsonLd } from '@/components/layout/JsonLd'
import { breadcrumbJsonLd } from '@/lib/seo'

export type Crumb = { name: string; path?: string }

/** Visible breadcrumb trail plus matching BreadcrumbList structured data. */
export function Breadcrumbs({ items, tone = 'dark' }: { items: Crumb[]; tone?: 'dark' | 'light' }) {
  const muted = tone === 'dark' ? 'text-brand-white/60 hover:text-brand-white' : 'text-brand-black/60 hover:text-brand-black'
  const current = tone === 'dark' ? 'text-brand-white' : 'text-brand-black'
  const all = [{ name: 'Home', path: '/' }, ...items]
  const schemaItems = all.filter((i): i is { name: string; path: string } => Boolean(i.path))

  return (
    <nav aria-label="Breadcrumb" className="t-small">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {all.map((item, index) => {
          const last = index === all.length - 1
          return (
            <li key={`${item.name}-${index}`} className="flex items-center gap-2">
              {index > 0 && <ChevronRight aria-hidden className="h-3.5 w-3.5 opacity-50" />}
              {last || !item.path ? (
                <span aria-current={last ? 'page' : undefined} className={current}>{item.name}</span>
              ) : (
                <Link href={item.path} className={`${muted} transition-colors`}>{item.name}</Link>
              )}
            </li>
          )
        })}
      </ol>
      <JsonLd data={breadcrumbJsonLd(schemaItems)} />
    </nav>
  )
}
