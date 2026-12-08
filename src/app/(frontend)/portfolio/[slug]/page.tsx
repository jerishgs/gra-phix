import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { PageHero } from '@/components/ui/PageHero'
import { CmsImage } from '@/components/ui/CmsImage'
import { RichContent } from '@/components/ui/ArticleBody'
import { CtaBand } from '@/components/sections/CtaBand'
import { ProjectCard } from '@/components/cards/ProjectCard'
import { Reveal } from '@/components/animations/Reveal'
import { getProjectBySlug, getPublishedProjects, getSiteSettings } from '@/lib/cms'
import { projectMetadata } from '@/lib/seo'
import type { Project, Service } from '@/payload-types'

type Params = { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const [project, settings] = await Promise.all([getProjectBySlug(slug), getSiteSettings()])
  if (!project) return { title: 'Project not found', robots: { index: false } }
  return projectMetadata(project, settings)
}

const isPublished = <T extends { status?: string | null }>(v: unknown): v is T =>
  typeof v === 'object' && v !== null && (v as { status?: string | null }).status === 'published'

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  const category = typeof project.category === 'object' && project.category ? project.category : null
  const services = (project.relatedServices ?? []).filter((s): s is Service => isPublished<Service>(s))
  const objectives = (project.objectives ?? []).map((o) => o.text).filter(Boolean)
  const gallery = (project.gallery ?? []).filter((g) => typeof g.image === 'object' && g.image)
  const results = project.resultsVerified ? (project.results ?? []) : []

  // Related: same category first, then the rest, excluding this project.
  const all = await getPublishedProjects()
  const related: Project[] = all
    .filter((p) => p.id !== project.id)
    .sort((a, b) => Number(categoryMatch(b, category?.id)) - Number(categoryMatch(a, category?.id)))
    .slice(0, 3)

  return (
    <>
      <PageHero
        eyebrow={category?.name ?? 'Case study'}
        title={project.title}
        intro={project.shortDescription}
        crumbs={[{ name: 'Portfolio', path: '/portfolio' }, { name: project.title }]}
        visual={null}
      />

      <section aria-label="Project hero" className="container-page -mt-6 mb-20">
        <div className="relative aspect-[16/9] overflow-hidden bg-brand-black">
          <CmsImage media={project.featuredImage} size="hero" sizes="(min-width: 1280px) 1280px, 100vw" priority />
        </div>
      </section>

      {/* Project facts */}
      <section aria-label="Project details" className="container-page">
        <dl className="grid gap-8 border-y border-brand-white/15 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {project.clientName && <Fact label="Client" value={project.clientName} />}
          {project.industry && <Fact label="Industry" value={project.industry} />}
          {category && <Fact label="Category" value={category.name} />}
          {services.length > 0 && <Fact label="Services" value={services.map((s) => s.title).join(', ')} />}
        </dl>
      </section>

      {project.overview && (
        <section aria-labelledby="overview-title" className="py-28 md:py-36">
          <div className="container-page grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="t-eyebrow text-brand-red">Overview</p>
              <h2 id="overview-title" className="t-h2 mt-5">The project</h2>
            </div>
            <Reveal className="lg:col-span-7 lg:col-start-6">
              <RichContent data={project.overview} className="prose-graphix text-brand-white/80" />
            </Reveal>
          </div>
        </section>
      )}

      {objectives.length > 0 && (
        <section aria-labelledby="objectives-title" className="bg-brand-white py-28 text-brand-black md:py-36">
          <div className="container-page grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="t-eyebrow text-brand-red">Objectives</p>
              <h2 id="objectives-title" className="t-h2 mt-5">What we set out to do</h2>
            </div>
            <ol className="lg:col-span-7 lg:col-start-6">
              {objectives.map((text, i) => (
                <Reveal as="li" key={i} delay={i * 0.05} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-brand-black/15 py-6 last:border-b">
                  <span className="t-eyebrow pt-1 text-brand-red">{String(i + 1).padStart(2, '0')}</span>
                  <p className="t-lead text-brand-black/85">{text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {(project.strategy || project.execution) && (
        <section aria-label="Strategy and execution" className="py-28 md:py-36">
          <div className="container-page grid gap-20 md:grid-cols-2">
            {project.strategy && (
              <Reveal>
                <p className="t-eyebrow text-brand-red">Creative strategy</p>
                <div className="mt-6">
                  <RichContent data={project.strategy} className="prose-graphix text-brand-white/80" />
                </div>
              </Reveal>
            )}
            {project.execution && (
              <Reveal delay={0.1}>
                <p className="t-eyebrow text-brand-red">Execution</p>
                <div className="mt-6">
                  <RichContent data={project.execution} className="prose-graphix text-brand-white/80" />
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="container-page pb-28 md:pb-36">
          <h2 id="gallery-title" className="t-eyebrow mb-10 text-brand-white/60">Gallery</h2>
          <ul className="grid gap-6 md:grid-cols-12">
            {gallery.map((item, i) => {
              const wide = i % 3 === 0
              return (
                <Reveal as="li" key={`${i}-${typeof item.image === 'object' ? item.image?.id : i}`} delay={(i % 2) * 0.08} className={wide ? 'md:col-span-8' : 'md:col-span-4'}>
                  <figure>
                    <div className={`relative overflow-hidden bg-brand-black ${wide ? 'aspect-[16/10]' : 'aspect-[4/5]'}`}>
                      <CmsImage media={item.image as never} size="card" sizes={wide ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 100vw'} />
                    </div>
                    {item.caption && <figcaption className="t-small mt-3 text-brand-white/60">{item.caption}</figcaption>}
                  </figure>
                </Reveal>
              )
            })}
          </ul>
        </section>
      )}

      {results.length > 0 && (
        <section aria-labelledby="results-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <p className="t-eyebrow text-brand-red">Results</p>
            <h2 id="results-title" className="t-h2 mt-5">Verified outcomes</h2>
            <ul className="mt-16 grid gap-px bg-brand-white/15 md:grid-cols-3">
              {results.map((r, i) => (
                <li key={`${r.label}-${i}`} className="bg-brand-black p-8">
                  {r.value && <p className="font-display text-5xl font-extrabold text-brand-red">{r.value}</p>}
                  <p className="t-h3 mt-4">{r.label}</p>
                  {r.note && <p className="t-small mt-3 text-brand-white/65">{r.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <h2 id="related-title" className="t-h2">More work</h2>
              <Link href="/portfolio" className="link-underline inline-flex items-center gap-2 font-semibold">
                All projects <ArrowUpRight aria-hidden className="h-4 w-4 text-brand-red" />
              </Link>
            </div>
            <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-3">
              {related.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand headline="Have a project in mind? Let's talk." label="Start a Project" href="/contact" />
    </>
  )
}

function categoryMatch(p: Project, categoryId: number | string | undefined): boolean {
  if (!categoryId) return false
  return typeof p.category === 'object' && p.category?.id === categoryId
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="t-eyebrow text-brand-white/55">{label}</dt>
      <dd className="mt-2 font-display text-xl font-semibold">{value}</dd>
    </div>
  )
}
