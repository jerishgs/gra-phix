import SiteShell from '@/components/SiteShell';
import { PageView } from '@/cms/render/views';
import { requireAdmin } from '@/lib/auth';

// What visitors see at an address that does not exist, with unpublished changes.
export default async function PreviewNotFound() {
  await requireAdmin();
  return <SiteShell draft><PageView name="not-found" draft /></SiteShell>;
}
