import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  admin: {
    group: 'Settings',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    description: 'People who can sign in to this admin dashboard.',
  },
  access: {
    // Only staff may open the admin dashboard at all.
    admin: ({ req }) => Boolean(req.user),
    create: isAdmin,
    delete: isAdmin,
    read: ({ req }) => {
      if (!req.user) return false
      if (req.user.role === 'administrator') return true
      return { id: { equals: req.user.id } }
    },
    update: ({ req, id }) => req.user?.role === 'administrator' || req.user?.id === id,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // The very first account created on an empty database becomes the administrator.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) return { ...data, role: 'administrator' }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Full name', required: true },
    {
      name: 'role',
      type: 'select',
      label: 'Role',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Administrator — full access, leads, users', value: 'administrator' },
        { label: 'Editor — manages website content', value: 'editor' },
      ],
      access: {
        create: ({ req }) => req.user?.role === 'administrator',
        update: ({ req }) => req.user?.role === 'administrator',
      },
      admin: { position: 'sidebar' },
    },
  ],
}
