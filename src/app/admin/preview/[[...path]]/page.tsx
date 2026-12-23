import type { Metadata } from 'next';
import SiteShell from '@/components/SiteShell';
import PreviewBridge from '@/components/admin/editor/PreviewBridge';
import { pageAt } from '@/cms/documents';
import { ArticleView, PageView, ProjectView, ServiceView } from '@/cms/render/views';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Preview' };

// The website with every unpublished change, for administrators only.
export default async function PreviewPage({ params }: { params: Promise<{ path?: string[] }> }) {
  await requireAdmin();
  const { path = [] } = await params;
  return (
    <>
      <PreviewBridge />
      <SiteShell draft><View path={path} /></SiteShell>
    </>
  );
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
