import type { CollectionConfig } from 'payload'
import { anyone, isStaff } from '@/lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: anyone,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    group: 'Content',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'category', 'updatedAt'],
    description: 'Central image library. Upload once, reuse across services, projects, articles and team pages.',
  },
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 800, position: 'centre' },
      { name: 'hero', width: 1920, position: 'centre' },
    ],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt text',
      required: true,
      admin: { description: 'Describe the image for screen readers and search engines. Do not start with "image of".' },
    },
    { name: 'caption', type: 'text', label: 'Caption' },
    {
      name: 'category',
      type: 'select',
      label: 'Category',
      defaultValue: 'general',
      options: [
        { label: 'General', value: 'general' },
        { label: 'Brand / logo', value: 'brand' },
        { label: 'Services', value: 'services' },
        { label: 'Projects', value: 'projects' },
        { label: 'Insights', value: 'insights' },
        { label: 'Team', value: 'team' },
        { label: 'Testimonials', value: 'testimonials' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
