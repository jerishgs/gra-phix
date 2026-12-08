import type { CollectionConfig } from 'payload'
import { staffOrPublished, isStaff } from '@/lib/access'
import { orderField, statusField } from '@/fields/shared'
import { revalidatePaths } from '@/lib/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  defaultSort: 'order',
  access: {
    read: staffOrPublished,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    group: 'Website',
    useAsTitle: 'clientName',
    defaultColumns: ['clientName', 'company', 'status', 'isDemo'],
    description:
      'Client testimonials. The homepage section is hidden automatically while no testimonial is published. Only publish quotes that clients have approved.',
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidatePaths(['/'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'clientName', type: 'text', label: 'Client name', required: true },
    { name: 'designation', type: 'text', label: 'Job title' },
    { name: 'company', type: 'text', label: 'Company' },
    { name: 'clientImage', type: 'upload', label: 'Client photo (optional)', relationTo: 'media' },
    { name: 'testimonial', type: 'textarea', label: 'Testimonial', required: true, maxLength: 800 },
    { name: 'linkedProject', type: 'relationship', label: 'Related project (optional)', relationTo: 'projects' },
    statusField,
    orderField,
    {
      name: 'isDemo',
      type: 'checkbox',
      label: 'This is demonstration content',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Demo entries are placeholders. Delete them or untick this box once real, approved testimonials exist.',
      },
    },
  ],
}
