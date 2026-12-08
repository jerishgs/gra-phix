import type { CollectionConfig } from 'payload'
import { staffOrPublished, isStaff } from '@/lib/access'
import { orderField, seoGroup, slugField, statusField } from '@/fields/shared'
import { revalidatePaths } from '@/lib/revalidate'

export const Projects: CollectionConfig = {
  slug: 'projects',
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
    defaultColumns: ['title', 'category', 'featured', 'status', 'order'],
    description: 'Portfolio case studies. Only add results you can verify with the client.',
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidatePaths(['/', '/portfolio', `/portfolio/${doc.slug}`, '/sitemap.xml'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Project title', required: true },
    slugField('title'),
    statusField,
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Featured project',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Featured projects appear larger on the Work page and homepage.' },
    },
    orderField,
    {
      name: 'category',
      type: 'relationship',
      label: 'Category',
      relationTo: 'categories',
      filterOptions: { kind: { equals: 'portfolio' } },
      admin: { position: 'sidebar' },
    },
    { name: 'clientName', type: 'text', label: 'Client name', admin: { description: 'Leave empty if the client must stay anonymous.' } },
    { name: 'industry', type: 'text', label: 'Client industry' },
    {
      name: 'shortDescription',
      type: 'textarea',
      label: 'Short description',
      required: true,
      maxLength: 220,
    },
    { name: 'featuredImage', type: 'upload', label: 'Featured image', relationTo: 'media', required: true },
    { name: 'overview', type: 'richText', label: 'Project overview' },
    {
      name: 'objectives',
      type: 'array',
      label: 'Project objectives',
      fields: [{ name: 'text', type: 'textarea', label: 'Objective', required: true }],
    },
    { name: 'strategy', type: 'richText', label: 'Creative strategy' },
    { name: 'execution', type: 'richText', label: 'Execution' },
    {
      name: 'gallery',
      type: 'array',
      label: 'Gallery',
      fields: [
        { name: 'image', type: 'upload', label: 'Image', relationTo: 'media', required: true },
        { name: 'caption', type: 'text', label: 'Caption' },
      ],
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      label: 'Related services',
      relationTo: 'services',
      hasMany: true,
    },
    {
      name: 'resultsVerified',
      type: 'checkbox',
      label: 'Results are verified and may be shown publicly',
      defaultValue: false,
      admin: { description: 'Results only appear on the website when this is ticked.' },
    },
    {
      name: 'results',
      type: 'array',
      label: 'Results',
      admin: { condition: (_, siblings) => Boolean(siblings?.resultsVerified) },
      fields: [
        { name: 'label', type: 'text', label: 'Result', required: true },
        { name: 'value', type: 'text', label: 'Value', admin: { description: 'For example "+35%" or "3 months". Leave empty for descriptive results.' } },
        { name: 'note', type: 'textarea', label: 'Context' },
      ],
    },
    seoGroup,
  ],
}
