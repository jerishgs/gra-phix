import { ProjectView, projectMeta } from '@/cms/render/views';

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => projectMeta((await params).slug);

export default async function Page({ params }: Props) {
  return <ProjectView slug={(await params).slug} draft={false} />;
}
