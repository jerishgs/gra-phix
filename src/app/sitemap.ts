import type { MetadataRoute } from 'next';
import { posts, projects, services, site } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages = ['', '/about', '/services', '/portfolio', '/insights', '/contact'];
  return [
    ...staticPages.map((p) => ({ url: `${site.url}${p}`, lastModified: now, priority: p === '' ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${site.url}/services/${s.slug}`, lastModified: now, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${site.url}/portfolio/${p.slug}`, lastModified: new Date(p.date), priority: 0.6 })),
    ...posts.map((p) => ({ url: `${site.url}/insights/${p.slug}`, lastModified: new Date(p.date), priority: 0.6 })),
  ];
}
