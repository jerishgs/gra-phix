import type { MetadataRoute } from 'next'
import { getPublishedPosts, getPublishedProjects, getPublishedServices } from '@/lib/cms'
import { absoluteUrl } from '@/lib/seo'

// Rendered per request so newly published content appears immediately.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts] = await Promise.all([getPublishedServices(), getPublishedProjects(), getPublishedPosts()])
  const staticRoutes = ['/', '/about', '/services', '/portfolio', '/insights', '/contact', '/privacy-policy', '/terms'].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: 'monthly' as const,
    priority: path === '/' ? 1 : 0.7,
  }))
  return [
    ...staticRoutes,
    ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: s.updatedAt, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: absoluteUrl(`/portfolio/${p.slug}`), lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: absoluteUrl(`/insights/${p.slug}`), lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ]
}
