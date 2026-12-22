import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { publicPosts, publicProjects, publicServices } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts] = await Promise.all([publicServices(), publicProjects(), publicPosts()]);
  const now = new Date();
  const staticPages = ['', '/about', '/services', '/portfolio', '/insights', '/contact'];
  return [
    ...staticPages.map((p) => ({ url: `${site.url}${p}`, lastModified: now, priority: p === '' ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${site.url}/services/${s.slug}`, lastModified: now, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${site.url}/portfolio/${p.slug}`, lastModified: p.projectDate ? new Date(p.projectDate) : now, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${site.url}/insights/${p.slug}`, lastModified: p.publishedAt ? new Date(p.publishedAt) : now, priority: 0.6 })),
  ];
}
