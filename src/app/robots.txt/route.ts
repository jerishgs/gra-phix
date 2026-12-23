import { getGlobals } from '@/cms/store';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// The rules are edited in the admin. If the database cannot be reached the site stays open to
// search engines: a failed robots.txt can make them stop crawling.
export async function GET() {
  let rules = 'User-agent: *\nAllow: /';
  try {
    rules = (await getGlobals(false)).seo.robots || rules;
  } catch {
    // already logged
  }
  return new Response(`${rules}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
