# GRAPHIX_ — testing report

Test environment: Linux container, Node.js 22, PostgreSQL 16 (local), production build
(`next build` + `next start`) on `http://localhost:3000`, headless Chromium for browser checks.

## Summary

| Check | Result |
| --- | --- |
| `npm run lint` | Pass (0 errors, 0 warnings) |
| `npm run typecheck` | Pass |
| `npm test` (unit tests) | Pass — 24 of 24 |
| `npm run build` (production) | Pass — all 20 routes compile |
| Public routes return the expected status | Pass |
| Lead capture (enquiry endpoint) | Pass — valid, invalid, bot and duplicate cases behave as specified |
| Lead access control and CSV export | Pass |
| Draft content isolation | Pass |
| Admin screens load | Pass (HTTP 200 for the main admin routes) |
| Browser checks (desktop and mobile) | Pass — no horizontal overflow, menus, intro, filters, form errors, no console errors |
| Live Supabase, Vercel, Vercel Blob, domain, email | **Not tested** — no accounts or network access to those services from the build environment |

## Issues found and fixed during testing

| Issue | Fix |
| --- | --- |
| ESLint configuration crashed (circular JSON in the compatibility wrapper) | Switched to the flat configs shipped with `eslint-config-next` |
| Five `react-hooks/set-state-in-effect` errors | Filter state now comes from the server (`searchParams`); header menus reset during render; intro overlay and export button restructured |
| Intro overlay could stay on screen if the visitor left the homepage within 2 seconds | Overlay now hides on cleanup. Verified: no overlay after navigating to `/about` mid-intro |
| Header and footer logo invisible (black wordmark on black background) | Logo links now sit on a white panel; the logo file is unchanged |
| Local media images returned HTTP 400 from the image optimizer (localhost is refused) | Images served by the app itself are rendered unoptimized; Vercel Blob URLs stay optimized |
| `aria-label` on hero headline contained literal `*` characters | Asterisks stripped; verified in the rebuilt output |
| Stale server process kept serving old build after rebuild | Restarted; verified the new build serves changed output |
| Unused import on the privacy page; generated migrations produced unused-argument warnings | Import removed; generated `src/migrations/**` excluded from lint |

## Detail

### 1. Public routes

Production server, anonymous requests:

| Route | Status |
| --- | --- |
| `/`, `/about`, `/services`, `/services/branding`, `/portfolio`, `/portfolio?category=portfolio-branding`, `/insights`, `/contact`, `/privacy-policy`, `/terms` | 200 |
| `/sitemap.xml`, `/robots.txt` | 200 |
| `/nope` | 404 (custom not-found page) |

The portfolio category filter, when opened from the URL, selects the matching chip. Clicking a
chip updates the URL to `?category=…`.

### 2. Lead capture — `POST /api/leads/enquiry`

| Case | Expected | Result |
| --- | --- | --- |
| Honeypot field (`website`) filled | Rejected, nothing saved | 400 |
| Submitted in under 2.5 seconds | Rejected, nothing saved | 400 |
| Valid enquiry | Saved with status `new`, source, page URL and UTM values | 201, record id returned, row confirmed in database |
| Missing or invalid fields | Field-level errors, nothing saved | 422 |
| Same email and service within 10 minutes | Rejected as duplicate | 409 |
| Sixth submission from one IP within 10 minutes | Rate-limited | 429 (first five succeeded) |
| Public `GET /api/leads` | Not readable | 403 |

### 3. Admin access and export

| Case | Result |
| --- | --- |
| Anonymous `GET /api/leads/export` | 403 |
| Signed-in administrator `GET /api/leads/export` | 200, `text/csv`, `Content-Disposition: attachment; filename="graphix-leads-<date>.csv"`, UTF-8 BOM, 18 columns |
| Export with filter `?status=contacted` | Only matching rows |
| Admin updates lead status and adds an internal note | Saved; note records author and time |

CSV cells beginning with `=`, `+`, `-`, `@`, tab or carriage return are prefixed with an apostrophe
to prevent spreadsheet formula injection (covered by unit tests).

### 4. Draft isolation

A draft article was created through the API as an administrator, then checked:

| Request | Result |
| --- | --- |
| Public page `/insights/<draft-slug>` | 404 |
| Public `GET /api/posts?where[slug][equals]=<draft-slug>` | 0 documents |
| Public `GET /api/posts/<draft-id>` | 404 |
| Admin `GET /api/posts?where[slug][equals]=<draft-slug>` | 1 document |
| Public `GET /api/services?where[status][equals]=draft` | 0 documents |
| Public `GET /api/testimonials` | 0 documents (demo testimonials are drafts) |

The test draft was deleted afterwards.

### 5. Admin

- The admin HTML shell is served to every request (HTTP 200), and the browser checks the session
  on load. A browser with no session is redirected to `/admin/login?redirect=…` and sees no lead
  rows. Verified with Playwright.
- The data is protected at the API: anonymous `GET /api/leads` returns 403; the signed-in
  administrator receives the two test leads.
- Signed in as an administrator, the admin routes for Leads, Services, Projects, Media, Users,
  the Homepage global and Site settings load without error. Create/edit/publish actions on
  services and projects were not clicked through in the browser in this run.

Admin users with the Editor role are not covered by automated tests; role rules are implemented
in `src/collections/Users.ts` and `src/lib/access.ts` but were not exercised as an Editor in this run.

### 6. Browser checks (Playwright, headless Chromium)

| Check | Viewport | Result |
| --- | --- | --- |
| Horizontal overflow on home, about, services, service detail, portfolio, insights, contact, privacy | 390 px and 1440 px | 0 px overflow on every page |
| Intro overlay clears after ~2 seconds on home | 1440 px | Cleared |
| Leaving home mid-intro does not block the next page | 1440 px | No overlay on `/about` |
| Mobile menu opens and shows navigation; close button works | 390 px | Pass |
| Empty contact form submission | 1440 px | Each required field shows its message and `aria-invalid`; summary line "Please check the highlighted fields and try again." |
| Console errors and page exceptions during the run | all | None after fixes |

Screenshots were reviewed for layout and brand colours. The header logo is visible on black.

## Not tested (requires accounts or services not reachable from the build environment)

- **Supabase**: connecting with the Transaction pooler URL, SSL certificate handling, running
  migrations against the hosted database. The local database was used instead.
- **Vercel**: the hosted build, environment variables set in the dashboard, serverless behaviour and
  the per-instance rate limit under real traffic.
- **Vercel Blob**: uploading media to the hosted store and serving the public URLs. Locally, uploads
  go to the `media/` folder. Without `BLOB_READ_WRITE_TOKEN` in production, uploads fail by design.
- **Custom domain, HTTPS certificate, DNS.**
- **Email**: no email provider is configured. New-lead notifications and password-reset emails are not sent.
- **Real content**: all demo content is marked `[Demo]`. No client results, testimonials, addresses, or
  biographies beyond the brief's names and roles were invented.
- **Cross-browser**: only Chromium was run. Safari and Firefox were not tested.
- **Accessibility audit**: not run with an automated tool beyond the semantic checks described above.

## Local test data left in the development database

The development database contains test records created during this run. They are not in the
repository and do not affect production:

- Administrator account `sandbox-admin@example.test` (test password only)
- Two test leads: "Ada Lovelace" and "Rate Test 1"

Delete them, or drop the local database, before using it for anything else.
