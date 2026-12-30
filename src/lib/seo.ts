import 'server-only';
import type { Metadata } from 'next';
import type { Seo } from '@/cms/collections';
import type { Globals } from '@/cms/documents';
import type { ImageValue } from '@/cms/fields';
import { mediaUrl } from './media-url';

export const SITE_URL = 'https://gra-phix.in';

type Input = {
  path: string;
  globals: Globals;
  seo: Seo;
  // Used where the SEO fields are left empty.
  name?: string;
  description?: string;
  image?: ImageValue | null;
  article?: { publishedTime: string; modifiedTime: string; authors: string[] };
};

export function pageMetadata({ path, globals, seo, name, description, image, article }: Input): Metadata {
  const { siteName } = globals.seo;
  const title = seo.title || (name ? `${name} | ${siteName}` : siteName);
  const text = seo.description || description || globals.seo.description;
  const picture = seo.image ?? image ?? globals.seo.image;
  const images = picture ? [{ url: mediaUrl(picture.path), width: picture.width, height: picture.height, alt: picture.alt }] : undefined;
  const shared = { title, description: text, url: path, siteName, locale: 'en_IN', images };
  return {
    title: { absolute: title },
    description: text,
    alternates: { canonical: path },
    openGraph: article ? { ...shared, type: 'article', ...article } : { ...shared, type: 'website' },
    twitter: { card: picture ? 'summary_large_image' : 'summary', title, description: text, images },
  };
}

/* ---------- structured data ---------- */
const organisation = (globals: Globals) => ({ '@type': 'Organization', name: globals.seo.siteName, url: SITE_URL });

export const organisationData = (globals: Globals) => ({
  '@context': 'https://schema.org',
  ...organisation(globals),
  description: globals.seo.description,
  logo: `${SITE_URL}/logo/graphix-logo-black.svg`,
  email: globals.contact.email || undefined,
  telephone: globals.contact.phone || undefined,
  sameAs: globals.contact.social.map((s) => s.link.href).filter(Boolean),
});

export const serviceData = (globals: Globals, name: string, description: string, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name,
  description,
  url: SITE_URL + path,
  provider: organisation(globals),
});

export const articleData = (globals: Globals, a: { title: string; excerpt: string; author: string; published_at: string; updated_at: string; cover: ImageValue | null }, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: a.title,
  description: a.excerpt,
  image: a.cover ? new URL(mediaUrl(a.cover.path), SITE_URL).href : undefined,
  datePublished: a.published_at,
  dateModified: a.updated_at,
  author: a.author ? { '@type': 'Person', name: a.author } : organisation(globals),
  publisher: organisation(globals),
  mainEntityOfPage: SITE_URL + path,
});

export const breadcrumbData = (...items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: SITE_URL + item.path })),
});
