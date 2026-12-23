import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageView, pageMeta } from '@/cms/render/views';
import { pageAt, type PageName } from '@/cms/documents';

// Built on the first visit, then served from the cache until something is published.
export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ path?: string[] }> };

async function pageName({ params }: Props): Promise<PageName> {
  const name = pageAt((await params).path);
  return !name || name === 'not-found' ? notFound() : name;
}

export const generateMetadata = async (props: Props): Promise<Metadata> => pageMeta(await pageName(props));

export default async function Page(props: Props) {
  return <PageView name={await pageName(props)} draft={false} />;
}
