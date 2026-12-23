# Phase C: page-block CMS

Spec: section 15 of the redesign brief, and phase C in `docs/REDESIGN_PLAN.md`.
Exit check: edits made in the dashboard appear in the preview, and on the site once published.
Status: done on 23 December 2026, on the branch `redesign/v2`.

## Design

- **One `documents` table** holds every editable page and site-wide setting as JSON, with a `draft` and a `published` copy. The plan listed separate tables for pages, blocks, stats, clients and settings. One table gives them all the same draft, preview and publish behaviour, and lets a page and its sections publish in one step.
- **Services, projects and articles use the same drafts.** Their published details stay in their own tables, so the live version of the site keeps working. Unpublished changes are in `documents`.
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

## Checks

- 26 unit tests and 43 browser tests, run against a local Supabase database.
- Automated accessibility scan (axe) of every admin and public page: no findings.
- With the public key, an outsider can read published services, projects and articles, and nothing else.
- The version that is live now works on the migrated database, so a rollback needs no database change.

## Known limits

- The contact form's limit of 5 messages in 10 minutes is counted per server instance.
- Anyone who knows an administrator's email can lock that account for 15 minutes with wrong passwords, and the message confirms that the account exists.
- Several wrong passwords sent at the same moment can count as fewer than they are.
- A file stays in Storage, unlisted, if the browser is closed in the middle of an upload.
- The check for files in use reads at most 1,000 rows of each table.
- A button inside a section can point to an unpublished page. The editor warns about it; menus and the footer leave such links out.
- Hiding the first section on phones leaves phones without a visible main heading.
- The dashboard counts scheduled articles as published.
- After a service is renamed in a draft, the editor of its page still shows the live name at the top.
- Clearing the small label for service links also removes those links where services are shown as panels.
- Heading links are unique within one text only. This matters once articles have a table of contents (phase E).
