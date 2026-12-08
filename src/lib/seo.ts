import type { Metadata } from 'next'
import type { Media, Post, Project, Service, SiteSetting } from '@/payload-types'
import { mediaUrl } from '@/lib/media'

export const SITE_NAME = 'GRAPHIX_'

/** Canonical site origin without trailing slash. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
}

export function absoluteUrl(path = '/'): string {
  return `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`
}

type SeoInput = {
  title?: string | null
  description?: string | null
  canonicalUrl?: string | null
  ogImage?: Media | number | null
}

type BuildMetadataArgs = {
  /** Page title without the site name. */
  title: string
  description: string
  path: string
  seo?: SeoInput | null
  settings?: SiteSetting | null
  type?: 'website' | 'article'
  publishedTime?: string | null
  modifiedTime?: string | null
  /** Use only for pages that must not be indexed. */
  noIndex?: boolean
}

/**
 * Builds Next.js metadata with fallbacks: page SEO fields → page content → site defaults.
 */
export function buildMetadata({ title, description, path, seo, settings, type = 'website', publishedTime, modifiedTime, noIndex }: BuildMetadataArgs): Metadata {
  const resolvedTitle = seo?.title || title
  const resolvedDescription = seo?.description || description
  const canonical = seo?.canonicalUrl || absoluteUrl(path)

  const defaultImage = settings?.defaultOgImage && typeof settings.defaultOgImage === 'object' ? settings.defaultOgImage : null
  const pageImage = seo?.ogImage && typeof seo.ogImage === 'object' ? seo.ogImage : null
  const image = mediaUrl(pageImage ?? defaultImage, undefined) ?? absoluteUrl('/logo/graphix-logo-wordmark.svg')

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    alternates: { canonical },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type,
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonical,
      siteName: SITE_NAME,
      locale: 'en_GB',
      images: [{ url: image, alt: resolvedTitle }],
      ...(type === 'article' ? { publishedTime: publishedTime ?? undefined, modifiedTime: modifiedTime ?? undefined } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description: resolvedDescription,
      images: [image],
    },
  }
}

/** Metadata for a service page, using its own SEO fields and short description as fallback. */
export function serviceMetadata(service: Service, settings: SiteSetting | null) {
  return buildMetadata({
    title: service.title,
    description: service.shortDescription,
    path: `/services/${service.slug}`,
    seo: service.seo,
    settings,
  })
}

export function projectMetadata(project: Project, settings: SiteSetting | null) {
  return buildMetadata({
    title: project.title,
    description: project.shortDescription,
    path: `/portfolio/${project.slug}`,
    seo: project.seo,
    settings,
  })
}

export function postMetadata(post: Post, settings: SiteSetting | null) {
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/insights/${post.slug}`,
    seo: post.seo,
    settings,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  })
}

/* ---------- JSON-LD builders. Only facts the agency has supplied are included. ---------- */

type Json = Record<string, unknown>

export function organizationJsonLd(settings: SiteSetting): Json {
  const sameAs = (settings.socialLinks ?? []).map((s) => s.url).filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl()}/#organization`,
    name: settings.agencyName || SITE_NAME,
    url: siteUrl(),
    logo: absoluteUrl('/logo/graphix-logo-wordmark.svg'),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
}

export function professionalServiceJsonLd(settings: SiteSetting): Json | null {
  // Only emit when the agency has supplied contact details (no invented business data).
  if (!settings.email && !settings.phone && !settings.address) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${siteUrl()}/#professional-service`,
    name: settings.agencyName || SITE_NAME,
    url: siteUrl(),
    description: settings.defaultSeoDescription ?? undefined,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.address ? { address: { '@type': 'PostalAddress', streetAddress: settings.address } } : {}),
  }
}

export function websiteJsonLd(settings: SiteSetting): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl()}/#website`,
    url: siteUrl(),
    name: settings.agencyName || SITE_NAME,
    publisher: { '@id': `${siteUrl()}/#organization` },
    inLanguage: 'en-GB',
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function articleJsonLd(post: Post, settings: SiteSetting): Json {
  const image = mediaUrl(typeof post.featuredImage === 'object' ? post.featuredImage : null, 'hero')
  const author = typeof post.author === 'object' && post.author ? post.author.name : null
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt,
    url: absoluteUrl(`/insights/${post.slug}`),
    mainEntityOfPage: absoluteUrl(`/insights/${post.slug}`),
    ...(image ? { image: [image] } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt,
    ...(author ? { author: { '@type': 'Person', name: author } } : {}),
    publisher: { '@id': `${siteUrl()}/#organization`, '@type': 'Organization', name: settings.agencyName || SITE_NAME },
  }
}

export function serviceJsonLd(service: Service): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.shortDescription,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: { '@id': `${siteUrl()}/#organization` },
    areaServed: 'Worldwide',
  }
}
