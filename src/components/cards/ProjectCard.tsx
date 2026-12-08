import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { CmsImage } from '@/components/ui/CmsImage'
import type { Project } from '@/payload-types'

/** Portfolio tile: image zooms and the title shifts colour on hover. `wide` gives asymmetric layouts. */
export function ProjectCard({ project, wide = false, priority = false }: { project: Project; wide?: boolean; priority?: boolean }) {
  const category = typeof project.category === 'object' && project.category ? project.category.name : null
  return (
    <article className="group">
      <Link href={`/portfolio/${project.slug}`} className="block focus-visible:outline-offset-8">
        <div className={`relative overflow-hidden bg-brand-black ${wide ? 'aspect-[16/10]' : 'aspect-[4/5]'}`}>
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.06]">
            <CmsImage
              media={project.featuredImage}
              size="card"
              sizes={wide ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 40vw, 100vw'}
              priority={priority}
            />
          </div>
        </div>
        <div className="mt-6 flex items-start justify-between gap-6">
          <div>
            {category && <p className="t-eyebrow text-brand-red">{category}</p>}
            <h3 className="t-h3 mt-2 transition-colors duration-300 group-hover:text-brand-red">{project.title}</h3>
            <p className="t-body mt-2 max-w-md text-brand-white/65">{project.shortDescription}</p>
          </div>
          <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center border border-brand-white/25 transition-all duration-500 group-hover:-rotate-45 group-hover:border-brand-red group-hover:bg-brand-red">
            <ArrowUpRight aria-hidden className="h-5 w-5" />
            <span className="sr-only">View project {project.title}</span>
          </span>
        </div>
      </Link>
    </article>
  )
}
