import type { CollectionConfig } from 'payload'
import { staffOrPublished, isStaff } from '@/lib/access'
import { orderField, seoGroup, slugField, statusField } from '@/fields/shared'
import { revalidatePaths } from '@/lib/revalidate'

export const Services: CollectionConfig = {
  slug: 'services',
  defaultSort: 'order',
  access: {
    read: staffOrPublished,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'order', 'updatedAt'],
    description: 'The six core services. Each published service gets its own page at /services/[slug].',
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidatePaths(['/', '/services', `/services/${doc.slug}`, '/sitemap.xml'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Service name', required: true },
    slugField('title'),
    statusField,
    orderField,
    {
      name: 'shortDescription',
      type: 'textarea',
      label: 'Short description',
      required: true,
      maxLength: 220,
      admin: { description: 'Shown on cards and in search results (under 220 characters).' },
    },
    { name: 'heroTitle', type: 'text', label: 'Hero title', admin: { description: 'Large headline at the top of the service page. Falls back to the service name.' } },
    { name: 'heroDescription', type: 'textarea', label: 'Hero description', maxLength: 320 },
    { name: 'featuredImage', type: 'upload', label: 'Featured image', relationTo: 'media' },
    {
      name: 'fullDescription',
      type: 'richText',
      label: 'Full description',
      admin: { description: 'Explain what the service is and who it helps. Avoid unverified claims.' },
    },
    {
      name: 'layoutVariant',
      type: 'select',
      label: 'Page layout',
      defaultValue: 'editorial',
      options: [
        { label: 'Editorial — numbered capability list', value: 'editorial' },
        { label: 'Grid — capability tiles', value: 'grid' },
        { label: 'Split — sticky heading with stacked list', value: 'split' },
      ],
      admin: { description: 'Changes how this service page presents its capabilities.' },
    },
    {
      name: 'capabilities',
      type: 'array',
      label: 'Capabilities',
      admin: { description: 'List what the agency delivers under this service. Include platforms or sub-services as separate items.' },
      fields: [
        { name: 'title', type: 'text', label: 'Capability', required: true },
        { name: 'description', type: 'textarea', label: 'Description', maxLength: 300 },
      ],
    },
    {
      name: 'relatedProjects',
      type: 'relationship',
      label: 'Related projects',
      relationTo: 'projects',
      hasMany: true,
      admin: { description: 'Published projects shown at the bottom of this service page.' },
    },
    seoGroup,
  ],
}
