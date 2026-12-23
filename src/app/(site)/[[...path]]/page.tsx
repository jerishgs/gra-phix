import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageView, pageMeta } from '@/cms/render/views';
import { pageAt } from '@/cms/documents';

// Built on the first visit, then served from the cache until something is published.
export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ path?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = pageAt((await params).path);
  return name && name !== 'not-found' ? pageMeta(name) : {};
}

export default async function Page({ params }: Props) {
  const name = pageAt((await params).path);
  if (!name || name === 'not-found') notFound();
  return <PageView name={name} draft={false} />;
}
