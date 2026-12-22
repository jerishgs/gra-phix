# GRAPHIX_ redesign: audit and implementation plan

Status: audit and plan only. No production code has changed.

## 1. Audit of the current site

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

**Reference site:** webandcrafts.com is blocked by this session's network policy, so I have not analysed it. The plan works from the brief's own descriptions. If you want the reference analysed, the host needs to be allowed.

**Environment gaps:** Vercel has variables only for Production. Preview deployments have no database connection. All current data is in the production database.

## 2. Key decisions (need your answer)

1. **Branch and preview.** Build on `redesign/v2`, push it, and test on a Vercel preview. Production is updated only after a verified review. Recommendation: a separate Supabase project for staging, so test edits never reach production content.
2. **CMS model.** Recommendation: a typed, page-block model. Each page is an ordered list of blocks (hero, statement, split, stats, services, clients, CTA and so on). Each block type has a fixed set of editable fields and no free-form HTML. This meets the brief's "no arbitrary CSS" rule and keeps the code small.
3. **Media.** Recommendation: Supabase Storage with a public bucket for approved images and videos. Alt text stored per image. This needs storage enabled on the project.
4. **Visuals.** The brief asks for 3D and WebGL. Recommendation: SVG and CSS animation, which the brief also prefers for performance. A WebGL hero can be added later as an option.
5. **Newsletter.** No provider is configured. Options: Mailchimp, Brevo, or a database-only signup list. The form stays hidden until one is chosen.
6. **Content you must supply:** real team or studio imagery, verified statistics (or leave them off), client logos with approval to display, the phone number, social profiles, and the Privacy Policy and Terms text. I will not invent any of these.

## 3. Phases

| Phase | Scope | Exit check |
|---|---|---|
| A | Audit (this document) | Approved |
| B | Design system: type scale (Manrope), spacing, colour tokens, motion rules, reduced-motion support, 100svh section rule | Style guide page renders at all breakpoints |
| C | Page-block CMS: tables for pages, blocks, media, stats, clients, settings; admin editor for block order, fields, visibility, draft and publish; live preview at desktop, tablet and mobile widths | Edits in the dashboard appear on the preview |
| D | Homepage built from blocks; header with mega-menu; full-screen mobile menu; preloader tied to real load state | Homepage passes Lighthouse and the responsive matrix |
| E | Inner pages: About, Services and six service pages, Portfolio and project details, Insights and articles, Contact, Privacy, Terms | All routes return 200 with unique metadata |
| F | Performance: remove unused code, optimise images and fonts, server components by default, client components only where interactive | Lighthouse performance target on the homepage and services page |
| G | Testing: Playwright end-to-end suite for every route, CTA, form, admin CRUD, draft/publish, SEO files; responsive matrix (320 to 1920 px); console and hydration errors checked | Suite green on the preview deployment |
| H | Production release with rollback plan (previous deployment kept, database changes additive, backup of content taken first) | Verified on gra-phix.in |

## 4. Rules I will follow

- Do not change existing URLs without redirects. Keep `robots.txt` and `sitemap.xml`, and keep the admin `noindex`.
- Keep existing admin features working throughout. Database changes are additive migrations.
- Do not hard-code editable copy. Public pages read from the database.
- Use the existing logo SVGs unaltered.
- Do not copy the reference site's content, images or code.

## 5. Scope note

This is several weeks of work. I suggest delivering phase by phase, with a preview link after each phase so you can review it. Phase C (CMS) is the largest single change and comes before most of the visual work, so the content editing requirement is met from the start.
