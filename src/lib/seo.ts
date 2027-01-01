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

// Messengers skip large files and do not know SVG, so they get a small JPG or PNG of the picture.
const SHARED_WIDTH = 1200; // one of the sizes in next.config.mjs
const forSharing = ({ path, alt, width, height }: ImageValue) => {
  const shown = Math.min(width, SHARED_WIDTH);
  return { url: `/_next/image?url=${encodeURIComponent(mediaUrl(path))}&w=${SHARED_WIDTH}&q=75`, width: shown, height: Math.round((shown * height) / width), alt: alt || undefined };
};

export function pageMetadata({ path, globals, seo, name, description, image, article }: Input): Metadata {
  const { siteName } = globals.seo;
  const title = seo.title || (name ? `${name} | ${siteName}` : siteName);
  const text = seo.description || description || globals.seo.description;
  const picture = [seo.image, image, globals.seo.image].find((p) => p && !p.path.endsWith('.svg'));
  const images = picture ? [forSharing(picture)] : undefined;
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
