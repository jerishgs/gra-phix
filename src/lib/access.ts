import type { Access } from 'payload'

/** Only administrators (Users.role = administrator). */
export const isAdmin: Access = ({ req }) => req.user?.role === 'administrator'

/** Any authenticated staff member (administrator or editor). */
export const isStaff: Access = ({ req }) => Boolean(req.user)

/** Anyone, including anonymous visitors. Use only for genuinely public data. */
export const anyone: Access = () => true

/**
 * Staff see every record (including drafts).
 * Anonymous visitors only see records with status = published.
 * This is the single rule that keeps draft content out of public APIs.
 */
export const staffOrPublished: Access = ({ req }) => {
  if (req.user) return true
  return { status: { equals: 'published' } }
}
