# GRAPHIX_ website

Public website for GRAPHIX_, a creative and digital marketing agency. Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Pages

- `/` home, `/about`, `/services` and one page per service (`/services/graphic-design`, `/services/social-media-management`, `/services/ppc-advertising`, `/services/branding`, `/services/seo`, `/services/website-development`)
- `/portfolio` and `/portfolio/[slug]`. Lists are empty until projects are added to `src/content/site.ts`.
- `/insights` and `/insights/[slug]`
- `/contact` enquiry form (saved to the database)
- `/sitemap.xml`, `/robots.txt`, JSON-LD structured data, Open Graph metadata, custom 404

## Content

Service, insight and project copy is managed in the admin. Site identity (name, contact email, social links, WhatsApp number) is in `src/content/site.ts`. Nothing on the site is a fabricated testimonial, rating, address or statistic.

## Logo

`public/logo/graphix-logo-black.svg` and `graphix-logo-white.svg` are the supplied logo files. Only the canvas (`viewBox`) was cropped to the wordmark; the vector paths are unchanged. `public/favicon.svg` is a crop of the red brand mark on black.

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm run dev                  # http://localhost:3000, admin at /admin
npm run typecheck
npm run build
```

Public pages read from the database on each request, so `npm run build` does not need a database connection.

## Database

Content and enquiries are stored in Supabase Postgres (project `graphix-website`, region `ap-south-1`). The schema is in `supabase/migrations/` and was applied with `initial_schema`:

- `admin_users`, `admin_sessions`: administrator accounts and sessions. Passwords are hashed with scrypt.
- `services`, `posts`, `projects`: site content. Only published rows are readable publicly.
- `enquiries`: contact form submissions with status and internal notes.
- `admin_activity_logs`: audit trail of admin actions.

Row-level security is on for every table. Public visitors can read published services, posts and projects only. All other access goes through the server, using the service-role key.

## Admin

The admin is at `/admin` (same domain as the website). It is not indexed (`noindex` header).

- **Sign in** with email and password. Five failed attempts lock the account for 15 minutes.
- **Dashboard:** counts and recent enquiries.
- **Enquiries:** search and filter; change status (new, contacted, in progress, completed, archived); internal notes.
- **Services, Portfolio, Insights:** create, edit, publish or unpublish, and delete. Changes appear on the site immediately.
- **Account:** change password. Changing it signs out every session.

Insight bodies and project sections are plain text (paragraphs separated by blank lines; service sections use a heading line followed by item lines). Rich-text editing and media uploads are not built yet.

### Creating the first administrator

The password is never stored in the repository. Run this once, with values from your environment:

```bash
ADMIN_EMAIL=info@gra-phix.in \
ADMIN_TEMP_PASSWORD='choose-a-temporary-password' \
SUPABASE_URL=https://eunvczcffwmczvbzctlv.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=... \
npm run admin:create
```

The account is flagged so that the admin must choose a new password at first sign-in. Share the temporary password through a secure channel, not in email or chat.

## Environment variables

Set these in Vercel for Production and Preview (and in `.env.local` for local work). Never commit real values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only key that bypasses RLS. Find it in Supabase: Project Settings, API |
| `EMAIL_PROVIDER_API_KEY` | No | Resend API key, for enquiry notification emails |
| `CONTACT_TO_EMAIL` | No | Address that receives notifications, e.g. `info@gra-phix.in` |
| `CONTACT_FROM_EMAIL` | No | Sender on a domain verified in Resend |

Enquiries are always saved to the database first. Without the database settings, the form shows an error and asks the visitor to email directly, so no enquiry is reported as sent when it was not saved.

## Contact form protections

Honeypot field, a minimum time-to-submit check, server-side validation, and a best-effort per-IP rate limit (5 per 10 minutes per serverless instance).

## Deployment (Vercel)

1. Import the GitHub repository into Vercel as a Next.js project.
2. Add the environment variables above for Production and Preview.
3. Create the first administrator with `npm run admin:create` (see above).
4. Add `gra-phix.in` as the production domain in Vercel and point DNS to Vercel.
5. Redeploy. The sitemap is at `https://gra-phix.in/sitemap.xml`.

**Not yet built:** rich-text editor, media library and image uploads, testimonials, the navigation and SEO settings screens, CSV export of enquiries, and automated tests.
