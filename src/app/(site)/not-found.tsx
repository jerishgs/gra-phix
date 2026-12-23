import { PageView, pageMeta } from '@/cms/render/views';

export const generateMetadata = () => pageMeta('not-found');

export default function NotFound() {
  return <PageView name="not-found" draft={false} />;
}
