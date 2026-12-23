# Phase C: page-block CMS

Spec: section 15 of the redesign brief, and phase C in `docs/REDESIGN_PLAN.md`.
Exit check: edits made in the dashboard appear in the preview, and on the site once published.

## Design

- **One `documents` table** holds every editable page and site-wide setting as JSON, with a `draft` and a `published` copy. The plan listed separate tables for pages, blocks, stats, clients and settings. One table gives them all the same draft, preview and publish behaviour, and lets a page and its sections publish in one step.
- **`media` table and a public Storage bucket.** Files go straight from the browser to Storage through a signed URL, because Vercel limits request bodies to 4.5 MB.
- **`redirects` table.** Changing the address of a published service, project or article keeps the old link working.
- **One schema** (`src/cms`) describes each section's fields. The admin form, the server's validation and the page renderers all use it, so they cannot drift apart.
- **Public pages are cached** and refreshed when something is published. They no longer query the database on every visit.
- **No custom HTML and no free-form CSS.** Rich text is a small Markdown subset turned into React elements, never raw HTML.

## Tasks

1. Local Supabase-compatible stack for testing (outside the repo).
2. Migration 0002 (tables and columns) and 0003 (starting content).
3. Field schema, block definitions, validation, Markdown parser, with unit tests.
4. Section renderers, site shell, public routes, robots.txt, sitemap, contact form.
5. Editor: sections, fields, drafts, publish, preview at three widths, media library.
6. Services, portfolio and insights forms on the same schema; enquiries gain the Website field.
7. End-to-end tests on the local stack; update README and the plan; push to `redesign/v2`.

## Rules

- Migrations must not break the site that is live now. Production is migrated only at release, with approval.
- Visible copy lives in the database. The code holds structure and field names only. The exceptions are messages that must work when the database is down.
- Statistics, client logos, testimonials, phone, WhatsApp and social links start empty and stay hidden until real values are entered.
