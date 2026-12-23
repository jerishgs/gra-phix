import { ServiceView, serviceMeta } from '@/cms/render/views';

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => serviceMeta((await params).slug);

export default async function Page({ params }: Props) {
  return <ServiceView slug={(await params).slug} draft={false} />;
}
