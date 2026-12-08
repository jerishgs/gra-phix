import 'server-only'
import type { Category, Media, PageContent, Post, Project, Service, SiteSetting, Homepage, TeamMember, Testimonial } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { isDatabaseConfigured } from '@/lib/env'
import {
  FALLBACK_CATEGORIES,
  FALLBACK_HOMEPAGE,
  FALLBACK_PAGE_CONTENT,
  FALLBACK_POSTS,
  FALLBACK_PROJECTS,
  FALLBACK_SERVICES,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_TEAM,
  FALLBACK_TESTIMONIALS,
} from '@/lib/fallback-data'

/**
 * Public data access. Every function here returns published content only.
 * Payload's Local API bypasses access rules by default, so the `status` filter is
 * applied explicitly in each query. When DATABASE_URL is not configured yet (or DB
 * is temporarily unreachable), clean fallback content keeps the live site operational.
 */

const PUBLISHED = { status: { equals: 'published' } } as const

async function withFallback<T>(query: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!isDatabaseConfigured()) return fallback()
  try {
    return await query()
  } catch (error) {
    console.warn('[cms] Falling back to static agency content because database query failed:', error instanceof Error ? error.message : error)
    return fallback()
  }
}

export async function getSiteSettings(): Promise<SiteSetting> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', depth: 2 })
  }, () => FALLBACK_SITE_SETTINGS)
}

export async function getHomepage(): Promise<Homepage> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'homepage', depth: 2 })
  }, () => FALLBACK_HOMEPAGE)
}

type PageContentGroups = {
  about: NonNullable<PageContent['about']>
  services: NonNullable<PageContent['services']>
  workInsights: NonNullable<PageContent['workInsights']>
  contact: NonNullable<PageContent['contact']>
}

/** Page copy. Each group is always returned (empty objects if never filled in). */
export async function getPageContent(): Promise<PageContentGroups> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const c = await payload.findGlobal({ slug: 'page-content', depth: 1 })
    return {
      about: (c.about ?? {}) as PageContentGroups['about'],
      services: (c.services ?? {}) as PageContentGroups['services'],
      workInsights: (c.workInsights ?? {}) as PageContentGroups['workInsights'],
      contact: (c.contact ?? {}) as PageContentGroups['contact'],
    }
  }, () => FALLBACK_PAGE_CONTENT)
}

export async function getPublishedServices(): Promise<Service[]> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'services',
      where: PUBLISHED,
      sort: 'order',
      limit: 100,
      depth: 2,
    })
    return docs
  }, () => FALLBACK_SERVICES)
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'services',
      where: { and: [PUBLISHED, { slug: { equals: slug } }] },
      limit: 1,
      depth: 2,
    })
    return docs[0] ?? null
  }, () => FALLBACK_SERVICES.find((s) => s.slug === slug) ?? null)
}

export async function getPublishedProjects(): Promise<Project[]> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      where: PUBLISHED,
      sort: 'order',
      limit: 200,
      depth: 2,
    })
    return docs
  }, () => FALLBACK_PROJECTS)
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      where: { and: [PUBLISHED, { slug: { equals: slug } }] },
      limit: 1,
      depth: 2,
    })
    return docs[0] ?? null
  }, () => FALLBACK_PROJECTS.find((p) => p.slug === slug) ?? null)
}

/** Projects chosen on the homepage, else every featured project. */
export async function getHomepageProjects(homepage: Homepage): Promise<Project[]> {
  const chosen = (homepage.featuredProjects ?? []).filter(
    (p): p is Project => typeof p === 'object' && p !== null && p.status === 'published',
  )
  if (chosen.length > 0) return chosen
  const all = await getPublishedProjects()
  return all.filter((p) => p.featured).slice(0, 4)
}

export async function getPublishedPosts(): Promise<Post[]> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      where: PUBLISHED,
      sort: '-publishedAt',
      limit: 200,
      depth: 2,
    })
    return docs
  }, () => FALLBACK_POSTS)
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      where: { and: [PUBLISHED, { slug: { equals: slug } }] },
      limit: 1,
      depth: 2,
    })
    return docs[0] ?? null
  }, () => FALLBACK_POSTS.find((p) => p.slug === slug) ?? null)
}

export async function getPublishedTeam(): Promise<TeamMember[]> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'team-members',
      where: PUBLISHED,
      sort: 'order',
      limit: 100,
      depth: 1,
    })
    return docs
  }, () => FALLBACK_TEAM)
}

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'testimonials',
      where: PUBLISHED,
      sort: 'order',
      limit: 20,
      depth: 1,
    })
    return docs
  }, () => FALLBACK_TESTIMONIALS)
}

export async function getCategories(kind: 'portfolio' | 'blog'): Promise<Category[]> {
  return withFallback(async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'categories',
      where: { kind: { equals: kind } },
      sort: 'name',
      limit: 100,
      depth: 0,
    })
    return docs
  }, () => FALLBACK_CATEGORIES.filter((c) => c.kind === kind))
}

/** Returns the media document if the value is an expanded object, otherwise null. */
export function asMedia(value: unknown): Media | null {
  return value && typeof value === 'object' && 'url' in value ? (value as Media) : null
}

export type { Media }
