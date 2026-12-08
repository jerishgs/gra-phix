import type { CollectionConfig } from 'payload'
import { staffOrPublished, isStaff } from '@/lib/access'
import { orderField, statusField } from '@/fields/shared'
import { revalidatePaths } from '@/lib/revalidate'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  defaultSort: 'order',
  access: {
    read: staffOrPublished,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  admin: {
    group: 'Website',
    useAsTitle: 'name',
    defaultColumns: ['name', 'designation', 'status', 'order'],
    description: 'People shown on the About page. Add biographies only with the person’s approval.',
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidatePaths(['/about', '/insights'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    { name: 'designation', type: 'text', label: 'Designation', required: true },
    statusField,
    orderField,
    { name: 'profileImage', type: 'upload', label: 'Profile image', relationTo: 'media' },
    {
      name: 'biography',
      type: 'textarea',
      label: 'Short biography',
      maxLength: 600,
      admin: { description: 'Leave empty until the person has provided their biography.' },
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social profile links',
      fields: [
        {
          name: 'platform',
          type: 'select',
          label: 'Platform',
          required: true,
          options: [
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'X', value: 'x' },
            { label: 'Behance', value: 'behance' },
            { label: 'Dribbble', value: 'dribbble' },
            { label: 'Website', value: 'website' },
          ],
        },
        { name: 'url', type: 'text', label: 'URL', required: true },
      ],
    },
  ],
}
