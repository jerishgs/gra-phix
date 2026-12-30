import SiteShell from '@/components/SiteShell';
import { pageAt } from '@/cms/documents';
import { ArticleView, PageView, ProjectView, ServiceView } from '@/cms/render/views';
import { requireAdmin } from '@/lib/auth';

// The website with every unpublished change, for administrators only.
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ path?: string[] }>; searchParams: Promise<Record<string, unknown>> }) {
  await requireAdmin();
  const { path = [] } = await params;
  // The loading screen would get in the way, except while its own settings are edited.
  return <SiteShell draft loader={'loader' in (await searchParams)}><View path={path} /></SiteShell>;
}

const DETAILS = { services: ServiceView, portfolio: ProjectView, insights: ArticleView };

function View({ path }: { path: string[] }) {
  const [section, slug] = path;
  if (path.length === 2 && Object.hasOwn(DETAILS, section)) {
    const Detail = DETAILS[section as keyof typeof DETAILS];
    return <Detail slug={slug} draft />;
  }
  return <PageView name={pageAt(path) ?? 'not-found'} draft />;
}
