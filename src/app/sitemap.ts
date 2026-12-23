import type { MetadataRoute } from 'next';
import { PAGES, type PageName } from '@/cms/documents';
import { publishedPages } from '@/cms/store';
import { listed as records } from '@/lib/content';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const latest = (...dates: (string | undefined)[]) => dates.filter((d) => d !== undefined).map((d) => new Date(d)).sort((a, b) => +b - +a)[0];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, services, projects, posts] = await Promise.all([publishedPages(), records('services', false), records('projects', false), records('posts', false)]);
  const names = (Object.keys(PAGES) as PageName[]).filter((name) => name !== 'not-found' && pages.has(`page/${name}`));
  // List pages also change when something they list does.
  const listed: Partial<Record<PageName, { updated_at: string }[]>> = { services, portfolio: projects, insights: posts };
  return [
    ...names.map((name) => ({ url: SITE_URL + PAGES[name].path.replace(/^\/$/, ''), lastModified: latest(pages.get(`page/${name}`), ...(listed[name] ?? []).map((r) => r.updated_at)) })),
    ...services.map((s) => ({ url: `${SITE_URL}/services/${s.slug}`, lastModified: latest(s.updated_at, pages.get(`service-page/${s.id}`)) })),
    ...projects.map((p) => ({ url: `${SITE_URL}/portfolio/${p.slug}`, lastModified: latest(p.updated_at) })),
    ...posts.map((p) => ({ url: `${SITE_URL}/insights/${p.slug}`, lastModified: latest(p.updated_at) })),
  ];
}
