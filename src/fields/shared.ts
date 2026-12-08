import type { Field, FieldHook } from 'payload'
import { slugify } from '@/lib/slug'

/** Draft / published switch used by every public content type. */
export const statusField: Field = {
  name: 'status',
  type: 'select',
  label: 'Status',
  required: true,
  defaultValue: 'draft',
  index: true,
  options: [
    { label: 'Draft (hidden from the website)', value: 'draft' },
    { label: 'Published (visible on the website)', value: 'published' },
  ],
  admin: {
    position: 'sidebar',
    description: 'Only published items appear on the public website.',
  },
}

/** Display order for lists (lower numbers first). */
export const orderField: Field = {
  name: 'order',
  type: 'number',
  label: 'Display order',
  defaultValue: 0,
  admin: {
    position: 'sidebar',
    description: 'Lower numbers appear first.',
  },
}

/**
 * Slug generated from another field when left empty. Editors can still type a custom slug.
 * `transform` lets a collection build a composite slug (e.g. categories).
 */
export function slugField(
  sourceField: string,
  transform?: (base: string, data: Record<string, unknown>) => string,
): Field {
  const beforeValidate: FieldHook = ({ value, data }) => {
    const source = String(value ?? data?.[sourceField] ?? '')
    const base = slugify(source)
    if (!base) return undefined
    return transform ? transform(base, (data ?? {}) as Record<string, unknown>) : base
  }

  return {
    name: 'slug',
    type: 'text',
    label: 'Slug (web address)',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Used in the web address. Created from the title when left empty.',
    },
    hooks: { beforeValidate: [beforeValidate] },
  }
}

/** Reusable SEO group. Every field is optional; the site falls back to global defaults. */
export const seoGroup: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  admin: { description: 'Leave empty to use the automatic title, description and default image.' },
  fields: [
    { name: 'title', type: 'text', label: 'SEO title', maxLength: 70 },
    { name: 'description', type: 'textarea', label: 'Meta description', maxLength: 170 },
    {
      name: 'canonicalUrl',
      type: 'text',
      label: 'Canonical URL',
      admin: { description: 'Only set this if the page content is published elsewhere first. Must be a full https:// URL.' },
      validate: (value: unknown) => {
        if (!value) return true
        try {
          const url = new URL(String(value))
          return url.protocol === 'https:' || url.protocol === 'http:' || 'Enter a full URL starting with https://'
        } catch {
          return 'Enter a full URL starting with https://'
        }
      },
    },
    { name: 'ogImage', type: 'upload', label: 'Open Graph image', relationTo: 'media', admin: { description: 'Recommended 1200×630 px.' } },
  ],
}
