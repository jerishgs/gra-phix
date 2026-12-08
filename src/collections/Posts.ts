import type { CollectionConfig } from 'payload'
import { staffOrPublished, isStaff } from '@/lib/access'
import { seoGroup, slugField, statusField } from '@/fields/shared'
import { revalidatePaths } from '@/lib/revalidate'
import { estimateReadingMinutes } from '@/lib/rich-text'

export const Posts: CollectionConfig = {
  slug: 'posts',
  defaultSort: '-publishedAt',
  access: {
    // Drafts are visible only to signed-in staff. Anonymous readers get published articles only.
    read: staffOrPublished,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'status', 'publishedAt'],
    description: 'Insights articles. Drafts never appear on the public website.',
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data) {
          data.readingTime = estimateReadingMinutes(data.content)
          if (data.status === 'published' && !data.publishedAt) {
            data.publishedAt = new Date().toISOString()
          }
        }
        return data
      },
    ],
    afterChange: [
      ({ doc }) => {
        revalidatePaths(['/', '/insights', `/insights/${doc.slug}`, '/sitemap.xml'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Title', required: true },
    slugField('title'),
    statusField,
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Featured article',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'The most recent featured article is highlighted on Insights.' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Published date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Filled automatically when an article is first published.',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      label: 'Category',
      relationTo: 'categories',
      filterOptions: { kind: { equals: 'blog' } },
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'relationship',
      label: 'Author',
      relationTo: 'team-members',
      admin: { position: 'sidebar', description: 'Choose a team member as the author.' },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'Excerpt / introduction',
      required: true,
      maxLength: 260,
      admin: { description: 'Short introduction shown on cards and at the top of the article.' },
    },
    { name: 'featuredImage', type: 'upload', label: 'Featured image', relationTo: 'media' },
    { name: 'content', type: 'richText', label: 'Article body', required: true },
    {
      name: 'readingTime',
      type: 'number',
      label: 'Reading time (minutes)',
      admin: { readOnly: true, position: 'sidebar', description: 'Calculated automatically from the article body.' },
    },
    seoGroup,
  ],
}
