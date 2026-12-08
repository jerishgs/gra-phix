import path from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { isDatabaseConfigured } from '@/lib/env'

import { Users } from '@/collections/Users'
import { Media } from '@/collections/Media'
import { Categories } from '@/collections/Categories'
import { Services } from '@/collections/Services'
import { Projects } from '@/collections/Projects'
import { Posts } from '@/collections/Posts'
import { TeamMembers } from '@/collections/TeamMembers'
import { Testimonials } from '@/collections/Testimonials'
import { Leads } from '@/collections/Leads'
import { SiteSettings } from '@/globals/SiteSettings'
import { Homepage } from '@/globals/Homepage'
import { PageContent } from '@/globals/PageContent'

// Paths are relative to the project root (process.cwd()) so the config also works when bundled.
const srcDir = path.resolve(process.cwd(), 'src')
const isProduction = process.env.NODE_ENV === 'production'

// ---- Secrets -------------------------------------------------------------
const hasDatabase = isDatabaseConfigured()
const payloadSecret = process.env.PAYLOAD_SECRET
if (!payloadSecret && isProduction && hasDatabase) {
  throw new Error('PAYLOAD_SECRET is required in production when DATABASE_URL is set. See DEPLOYMENT.md, Part E.')
}

// ---- Database ------------------------------------------------------------
// Supabase requires TLS. Certificate handling is controlled by env vars (see .env.example).
function databaseSsl(): { ca: string; rejectUnauthorized: boolean } | { rejectUnauthorized: false } | undefined {
  if (process.env.DATABASE_SSL_CA) {
    return { ca: process.env.DATABASE_SSL_CA.replace(/\\n/g, '\n'), rejectUnauthorized: true }
  }
  if (process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'false') {
    console.warn('[db] DATABASE_SSL_REJECT_UNAUTHORIZED=false: TLS certificate checks are disabled. Prefer DATABASE_SSL_CA.')
    return { rejectUnauthorized: false }
  }
  return undefined
}

// ---- Media storage -------------------------------------------------------
// Production uploads go to Vercel Blob (persistent). Local disk is for development only.
const blobToken = process.env.BLOB_READ_WRITE_TOKEN
if (!blobToken && isProduction) {
  console.warn('[media] BLOB_READ_WRITE_TOKEN is not set. Uploads will fail in production until Vercel Blob is connected.')
}

export default buildConfig({
  secret: payloadSecret || 'development-only-secret-change-me-0123456789',
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  csrf: [process.env.NEXT_PUBLIC_SITE_URL, process.env.NEXT_PUBLIC_SERVER_URL].filter((v): v is string => Boolean(v)),

  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' — GRAPHIX_ Admin',
      icons: [{ rel: 'icon', url: '/icon.png', type: 'image/png' }],
    },
    components: {
      graphics: {
        Logo: '@/components/admin/AdminBrand#AdminLogo',
        Icon: '@/components/admin/AdminBrand#AdminIcon',
      },
    },
    importMap: {
      baseDir: srcDir,
    },
  },

  collections: [Users, Media, Categories, Services, Projects, Posts, TeamMembers, Testimonials, Leads],
  globals: [SiteSettings, Homepage, PageContent],

  editor: lexicalEditor(),

  typescript: {
    outputFile: path.resolve(srcDir, 'payload-types.ts'),
  },

  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      max: Number(process.env.DATABASE_POOL_MAX || 5),
      ssl: databaseSsl(),
    },
    // PAYLOAD_MIGRATION_DIR points at compiled migrations when running the CLI (see scripts/payload-cli.mjs).
    migrationDir: process.env.PAYLOAD_MIGRATION_DIR || path.resolve(srcDir, 'migrations'),
  }),

  sharp,

  plugins: [
    vercelBlobStorage({
      enabled: Boolean(blobToken),
      token: blobToken || '',
      collections: {
        media: true,
      },
    }),
  ],

  // Keep background jobs and file-system writes out of serverless production.
  upload: {
    limits: { fileSize: 15 * 1024 * 1024 },
  },
})
