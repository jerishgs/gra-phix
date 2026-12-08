import type { Metadata } from 'next'
import { PageHero } from '@/components/ui/PageHero'
import { PortfolioExplorer } from '@/components/sections/PortfolioExplorer'
import { getCategories, getPageContent, getPublishedProjects, getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const [settings] = await Promise.all([getSiteSettings()])
  return buildMetadata({
    title: 'Our Work',
    description: 'Selected branding, graphic design, website and digital marketing projects from GRAPHIX_.',
    path: '/portfolio',
    settings,
  })
}

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const { category } = await searchParams
  const [content, projects, categories] = await Promise.all([
    getPageContent(),
    getPublishedProjects(),
    getCategories('portfolio'),
  ])

  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title={content.workInsights.portfolioHeadline || 'Work that connects ideas with results.'}
        intro={content.workInsights.portfolioIntro}
        crumbs={[{ name: 'Portfolio' }]}
      />
      <section aria-label="Projects" className="py-20 md:py-28">
        <div className="container-page">
          <PortfolioExplorer
            projects={projects}
            categories={categories.map((c) => ({ name: c.name, slug: c.slug ?? '' }))}
            initialCategory={typeof category === 'string' ? category : undefined}
          />
        </div>
      </section>
    </>
  )
}
