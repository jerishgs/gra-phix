import type { Metadata } from 'next'
import { PageHero } from '@/components/ui/PageHero'
import { InsightsExplorer } from '@/components/sections/InsightsExplorer'
import { getCategories, getPageContent, getPublishedPosts, getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return buildMetadata({
    title: 'Insights',
    description: 'Ideas and practical thinking on design, branding, SEO, marketing and technology from GRAPHIX_.',
    path: '/insights',
    settings,
  })
}

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const { category } = await searchParams
  const [content, posts, categories] = await Promise.all([
    getPageContent(),
    getPublishedPosts(),
    getCategories('blog'),
  ])

  return (
    <>
      <PageHero
        eyebrow="Insights"
        title={content.workInsights.insightsHeadline || 'Insights, Ideas & Creative Thinking'}
        intro={content.workInsights.insightsIntro}
        crumbs={[{ name: 'Insights' }]}
      />
      <section aria-label="Articles" className="py-20 md:py-28">
        <div className="container-page">
          <InsightsExplorer
            posts={posts}
            categories={categories.map((c) => ({ name: c.name, slug: c.slug ?? '' }))}
            initialCategory={typeof category === 'string' ? category : undefined}
          />
        </div>
      </section>
    </>
  )
}
