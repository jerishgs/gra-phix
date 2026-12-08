import type { CollectionConfig } from 'payload'
import { anyone, isStaff } from '@/lib/access'
import { slugify } from '@/lib/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    read: anyone,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'slug'],
    description: 'Portfolio and insights categories. Portfolio categories filter the work page; blog categories filter Insights.',
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        // Prefix slugs with the kind so "Branding" can exist in both lists without clashing.
        if (data && (!data.slug || typeof data.slug !== 'string') && data.name) {
          data.slug = `${data.kind === 'blog' ? 'blog' : 'portfolio'}-${slugify(String(data.name))}`
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    {
      name: 'kind',
      type: 'select',
      label: 'Used for',
      required: true,
      defaultValue: 'portfolio',
      options: [
        { label: 'Portfolio projects', value: 'portfolio' },
        { label: 'Insights articles', value: 'blog' },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug',
      unique: true,
      index: true,
      admin: { description: 'Created automatically from the name when left empty.' },
    },
    { name: 'description', type: 'textarea', label: 'Description' },
  ],
}
