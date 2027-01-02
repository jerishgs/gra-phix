# GRAPHIX_ redesign: audit and implementation plan

Status: phases A to E are done on the branch `redesign/v2`. The live website has only had a fix for `robots.txt`; its database has not been changed.

## 1. Audit of the site before the redesign

As found on 22 December 2026. Phase C has since closed the gaps in editing, media, drafts and preview, phase D those in the header, loading screen and movement, and phase E those on the inner pages.

**Stack:** Next.js 16 (App Router), React 19, Tailwind v4, Supabase (service-role key on the server). About 2,300 lines of TypeScript and TSX.

**Public routes:** `/`, `/about`, `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/insights`, `/insights/[slug]`, `/contact`, `robots.ts`, `sitemap.ts`, a 404 page.

**Admin (`/admin`):** login with lockout, forced password change, audit log, enquiry inbox with status and notes, and CRUD for services, insights and projects with publish/draft.

**Live content:** 6 services (all published), 2 insights (both published), 0 projects, 1 enquiry.

**What is editable today:** services, insights, projects and enquiries only. Everything else is hard-coded:
- Homepage copy, including the approach and "why Graphix" lists (`src/app/(site)/page.tsx`).
- About, contact and portfolio intro text.
- Header and footer navigation, and the footer service list (`src/content/site.ts`).
- Social links and WhatsApp number are empty placeholders.

**Gaps against the brief:**
- No section or page-block model, so the homepage, About and Services pages cannot be edited from the dashboard.
- No image upload or media library. Only text and URLs are stored.
- No tables for statistics, clients, testimonials, FAQs or global settings.
- No preview, and no separate draft state for pages.
- No mega-menu, preloader, page transitions or scroll animation. The animation system is a single `Reveal` component.
- No Privacy Policy or Terms pages, although the brief requires them in the footer.
- No newsletter integration.
- No Playwright or Lighthouse setup in the repo. Testing so far was ad hoc.

**Reference site:** webandcrafts.com could not be opened during the audit. It was studied before phase D, for structure and pacing only.

**Environment gaps:** Vercel has variables only for Production. Preview deployments have no database connection. All current data is in the production database.

## 2. Decisions

1. **Branch and testing.** All work is on `redesign/v2`. A separate Supabase project for staging was recommended, but the free plan allows two projects and both are in use. Tests therefore run against a local Supabase database (see "Tests" in `README.md`). Vercel's preview deployments have no database, so they cannot show the new pages yet.
2. **Content model.** Each page is an ordered list of sections. Every section type has a fixed set of fields, with no free-form HTML or CSS. Details are in `docs/plans/phase-c-cms.md`.
3. **Media.** Supabase Storage with a public bucket, and alt text for each image.
4. **Visuals.** Original 3D artwork made from the logo's underscore and diamond, delivered as pictures and one short video. Movement is CSS and a small script. There is no WebGL. Details are in `docs/plans/phase-d-home.md`.

Still open:

- **Newsletter.** No provider is chosen. Options: Mailchimp, Brevo, or a sign-up list in the database.
- **Content to supply:** real team or studio imagery, verified statistics (or leave them off), client logos with approval to show them, the phone and WhatsApp numbers, social profiles, and the Privacy Policy and Terms text. None of this is invented; the sections stay hidden until it is entered.

## 3. Phases

| Phase | Scope | Exit check | Status |
|---|---|---|---|
| A | Audit (this document) | Approved | Done |
| B | Design system: type scale (Manrope), spacing, colour tokens, motion rules, reduced-motion support, 100svh section rule | Style guide page renders at all breakpoints | Done |
| C | Page-block CMS: storage for pages, blocks, media, stats, clients, settings; admin editor for block order, fields, visibility, draft and publish; live preview at desktop, tablet and mobile widths | Edits in the dashboard appear on the preview | Done |
| D | Homepage built from blocks; header with mega-menu; full-screen mobile menu; preloader tied to real load state | Homepage passes Lighthouse and the responsive matrix | Done |
| E | Inner pages: About, Services and six service pages, Portfolio and project details, Insights and articles, Contact, Privacy, Terms | All routes return 200 with unique metadata | Done. Privacy and Terms are prepared and wait for their texts |
| F | Performance: remove unused code, optimise images and fonts, server components by default, client components only where interactive | Lighthouse performance target on the homepage and services page | Done. Region and caching can only be checked on the real hosting, in phase H |
| G | Testing: Playwright end-to-end suite for every route, CTA, form, admin CRUD, draft/publish, SEO files; responsive matrix (320 to 1920 px); console and hydration errors checked | Suite green | Test suite started in phase C |
| H | Production release with rollback plan (previous deployment kept, database changes additive, backup of content taken first) | Verified on gra-phix.in |  |

## 4. Rules I will follow

- Do not change existing URLs without redirects. Keep `robots.txt` and `sitemap.xml`, and keep the admin `noindex`.
- Keep existing admin features working throughout. Database changes are additive migrations.
- Do not hard-code editable copy. Public pages read from the database.
- Use the existing logo SVGs unaltered.
- Do not copy the reference site's content, images or code.

## 5. Carried over to later phases

- **H:** some things show only on the real hosting: the first visit to a page that is not in the cache, slow phones, and how long browsers keep the files there.

## 6. Release (phase H)

1. Save a copy of the live content.
2. Compare the live services with `supabase/migrations/0003_starting_content.sql`. Nothing that exists is overwritten: names, summaries and articles stay as they are on the live site. The text of the new service pages comes from this file, though, so a change made to a service's introduction or lists since the redesign began has to be copied over.
3. Run migrations 0002 and 0003 on the live database, before the new code is deployed. The live version was tested against the migrated database and keeps working.
4. Merge `redesign/v2` into `main`, which deploys it.
5. Check gra-phix.in:
   - Open every page once. The first visit builds the page and prepares its pictures, so that visitors do not wait for it.
   - The server code runs in Mumbai: in the header `x-vercel-id` of a page that is not in the cache, `bom1` comes second.
   - Browsers may keep the files: `cache-control` of `/art/hero.mp4` says 604800 seconds. Look at a resized picture as well, where Vercel has rules of its own.
   - After a few days, look at the number of resized pictures on Vercel's usage page. Its free plan has a monthly limit.

To go back, roll back to the previous deployment in Vercel. The database stays as it is.
