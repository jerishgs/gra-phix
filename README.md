# GRAPHIX_ website

Website and content management for GRAPHIX_, a creative and digital marketing agency. Built with Next.js (App Router), TypeScript, Tailwind CSS and Supabase.

## Pages

- `/`, `/about`, `/services`, `/portfolio`, `/insights` and `/contact`
- One page for each service, project and article: `/services/[slug]`, `/portfolio/[slug]`, `/insights/[slug]`
- `/privacy-policy` and `/terms-and-conditions`, which stay hidden until their text is published
- `/robots.txt`, `/sitemap.xml` and a 404 page

## Editing the website

Everything a visitor can read or see is edited in the dashboard at `/admin`.

| Menu | What it holds |
| --- | --- |
| Pages | The sections of each page: add, reorder, duplicate, hide, delete, and change text, images, links and design |
| Services, Portfolio, Insights | Service pages, projects and articles |
| Site settings | Header and menus, footer, contact details, statistics, clients, testimonials, the site-wide call to action, the loading screen, small labels, search and sharing |
| Media | Images and videos, with their alt text. The artwork made for the website is always there |
| Enquiries | Messages from the contact form, with a status and internal notes |

**Drafts.** Changes are saved by themselves and are visible only in the preview next to the form, at desktop, tablet and phone width. **Publish** puts them on the website at once. **Discard changes** goes back to the live version.

**Scheduled articles.** An article with a date in the future appears on that day, within about an hour after midnight in India.

**Web addresses.** When the address of a published service, project or article changes, the old address forwards to the new one.

**Loading screen.** Shows once per visit, on every reload, or never. It follows the real loading of the page and ends after four seconds at the latest.

**Movement.** Each section has an entrance in its design settings. Visitors who ask their device for less motion see everything in place at once.

**Hidden while empty.** Statistics, client logos, testimonials, the phone number, WhatsApp and social profiles start empty and do not show until real values are entered. "Featured work" appears with the first published project.

**Filters.** The Portfolio and the Insights page offer the categories of what is published there. A new category is simply typed into a project or an article.

**The end of a page.** A project ends with the closing section of the Portfolio page, an article with that of the Insights page.

**Sharing.** When someone shares a page, its first picture appears with it. Another one can be chosen under "Search and sharing".

**Files.** Images can be JPG, PNG, WebP, AVIF, GIF or SVG up to 15 MB; videos MP4 or WebM up to 50 MB. A file that is still used somewhere cannot be deleted.

**Accounts.** Five wrong passwords lock an account for 15 minutes. Changing a password signs the account out everywhere.

## How it works

- `src/cms` describes every editable thing once: `fields.ts` (kinds of field), `blocks.ts` (section types), `documents.ts` (pages and site settings) and `collections.ts` (services, projects, articles). The dashboard's forms, the checks before publishing and the TypeScript types all come from it.
- To add a section type, describe its fields and give it a place in `BLOCK_GROUPS` in `src/cms/blocks.ts`, and give it a component in `src/cms/render/index.tsx`. `tests/e2e/extremes.spec.ts` then tests it with its shortest and its longest content without being changed, on the website and in the editor.
- Styles used on every page are in `src/app/globals.css`, those of single sections and pages in `src/app/scenes.css`, and the colours and sizes they share in `src/app/theme.css`. What only the dashboard needs is in `src/app/admin/admin.css`, so that visitors do not load it.
- A headline gets smaller until its widest word fits on its line (`--fit` in `globals.css`). Columns that hold headlines say how wide that line is (`--line`).
- Drafts and published pages are rows in the `documents` table. Rich text is a small set of Markdown, turned into React elements and never into raw HTML.
- Public pages are built on the first visit and served from the cache until something is published, or for an hour. If the database is down, pages that are already cached stay online.
- Publishing refreshes all pages twice, at once and five seconds later. The second time catches a page that was being built with the old content.
- Files go straight from the browser to Supabase Storage, through a link the server signs.
- The artwork is part of the code: the files are in `public/art` and listed in `src/cms/artwork.ts`.
- **A changed file in `public/art` or `public/logo` needs a new name.** Browsers keep these files for a week, and the server keeps resized pictures for 31 days (`next.config.mjs`). Uploads get a new name by themselves.
- Phones play `hero-phone.mp4`, a smaller cut of the homepage video. `PHONE_CUTS` in `src/cms/artwork.ts` says which video and which part of it the cut belongs to. With any other video, phones play the same file as everyone.
- Pictures are shown with `src/components/Img.tsx`, which needs no script in the browser. `sizes` has to say how wide a picture really is; `tests/e2e/speed.spec.ts` measures it.
- Movement is in `src/components/Motion.tsx` (what starts when a section is reached) and in the two style files (what follows the scroll position, and the change from page to page). Without it, every section shows its finished state.
- Two pictures in the browser and phone illustration show the Services page of this website (`site-wide.jpg`, `site-phone.jpg`). Take them again when that page changes visibly.
- `src/components/Loader.tsx` is the loading screen. It waits for the text, the typeface and the picture at the top, not for the scripts. Its own script runs before the page is painted, so it must not use anything from outside its own function.

## Setup

Requires Node.js 22.18 or newer, and Docker for the local database.

```bash
npm install
npx supabase start             # local database with the starting content, on port 54321
npx supabase status -o env     # shows SECRET_KEY
cp .env.example .env.local     # then paste SECRET_KEY into it
npm run dev                    # http://localhost:3000
```

Create an administrator (below) to sign in at `/admin`. `npx supabase stop` stops the database.

Do not use the live database for development. Test edits would appear on the live website.

## Tests

```bash
npm run typecheck
npm test                          # field checks, Markdown and starting content
npx playwright install chromium   # once, the browser for the next command
npx supabase db reset             # the browser tests expect a fresh database
npm run test:e2e                  # builds the site and tests it in a browser
```

The browser tests create, change and delete content. They refuse to run unless `SUPABASE_URL` points to this computer.

`tests/e2e/speed.spec.ts` keeps the website fast: it fails when the scripts or styles of a page grow beyond a limit, or when a picture is loaded much larger or smaller than it is shown.

## Administrators

Run this once for each administrator, with the values of the database the account is for:

```bash
ADMIN_EMAIL=name@example.com \
ADMIN_TEMP_PASSWORD='at-least-12-characters' \
SUPABASE_URL=... \
SUPABASE_SERVICE_ROLE_KEY=... \
npm run admin:create
```

The account has to choose a new password at the first sign-in. Share the temporary password through a secure channel, not in email or chat. Running the command again for the same email resets that password, which also helps when it is forgotten.

## Database

Supabase Postgres, project `graphix-website`, region `ap-south-1`. The files in `supabase/migrations/` are run once each, in order.

| Table | Purpose |
| --- | --- |
| `documents` | Drafts of everything, and the published pages and site settings |
| `services`, `projects`, `posts` | Published details of services, projects and articles |
| `media` | Files in the `media` storage bucket, with alt text |
| `redirects` | Old web addresses |
| `enquiries` | Contact form messages, with status and notes |
| `admin_users`, `admin_sessions`, `admin_activity_logs` | Accounts (passwords hashed with scrypt), sessions and a log of changes |

Row-level security is on for every table. With the public key, only published services, projects and articles can be read. Everything else goes through the server.

## Environment variables

Set these in Vercel. Never commit real values.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Address of the Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key that bypasses row-level security. In Supabase: Project Settings, API |

The build does not need them. The running site does.

## Contact form

Messages are saved in the database; no email is sent. If a message cannot be saved, the visitor sees an error instead of a confirmation. Against spam there is a hidden field, a minimum time before sending, checks on the server, and a limit of 5 messages in 10 minutes per address. The limit is counted per server instance, so it slows a flood but does not stop one.

## Deployment

Vercel deploys every push to `main` to https://gra-phix.in. Other branches get a preview address, which needs its own database before it can show any content. `vercel.json` runs the server code in Mumbai (`bom1`), next to the database; if the database ever moves, this has to move with it.

When a version comes with new migration files:

1. Run the new files on the live database first. They only add things, so the version that is live keeps working.
2. Deploy the new code.
3. To go back, roll back to the previous deployment in Vercel. Leave the database as it is.

## Logo

`public/logo/graphix-logo-black.svg` and `graphix-logo-white.svg` are the supplied files. Only the canvas (`viewBox`) was cropped to the wordmark; the shapes are unchanged. `public/favicon.svg` is a crop of the red brand mark on black. Other versions can be uploaded under Site settings, Header and navigation.

## Not built yet

The phases still to come are in `docs/REDESIGN_PLAN.md`. Email notifications for enquiries, CSV export of enquiries and a newsletter sign-up are not built either.
