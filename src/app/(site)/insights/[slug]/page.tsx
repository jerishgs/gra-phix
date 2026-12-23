import { ArticleView, articleMeta } from '@/cms/render/views';

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => articleMeta((await params).slug);

export default async function Page({ params }: Props) {
  return <ArticleView slug={(await params).slug} draft={false} />;
}
