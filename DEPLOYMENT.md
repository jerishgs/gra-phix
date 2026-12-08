# Deploying & Running GRAPHIX_

This guide walks you through everything needed to run **GRAPHIX_** on your computer and deploy it to production with **GitHub**, **Supabase** (PostgreSQL database), **Vercel** (website & admin hosting), and **Vercel Blob** (persistent media storage).

It is written step by step for non-backend developers. Follow the parts in order.

| Service | Used for |
| --- | --- |
| **GitHub** | Stores your source code and triggers deployments |
| **Supabase** | Stores CMS content, leads, and admin accounts (PostgreSQL) |
| **Vercel** | Hosts the Next.js website and Payload CMS `/admin` dashboard |
| **Vercel Blob** | Stores uploaded images permanently across deployments |

> **Security rule:** Never share database passwords, tokens, or `PAYLOAD_SECRET` in chat, email, or screenshots. Never commit `.env` to GitHub.

---

## Part A — Local Development

### 1. Required software
1. **Node.js 20.9 or newer** (LTS 22 recommended): download from <https://nodejs.org>. Verify in your terminal:
   ```bash
   node -v
   ```
2. **npm** comes bundled with Node.js. Verify:
   ```bash
   npm -v
   ```
   *(On Windows PowerShell, if `npm` gives a script execution error, use `npm.cmd` instead of `npm`.)*
3. **Git**: download from <https://git-scm.com>.
4. **VS Code** (optional editor): <https://code.visualstudio.com>.

### 2. Project setup & dependencies
Open the project folder in your terminal (or VS Code Terminal) and install packages:

```bash
npm install
```

### 3. Create your `.env` file
Copy `.env.example` to `.env`:

- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```

### 4. Configure `DATABASE_URL` and `PAYLOAD_SECRET`
Open `.env` and fill in:
1. `DATABASE_URL` — your PostgreSQL connection string (either your Supabase Transaction Pooler URL from Part B, or a local PostgreSQL database URL like `postgresql://postgres:password@localhost:5432/graphix`).
2. `PAYLOAD_SECRET` — a long random string (at least 32 characters). Generate one with:
   ```bash
   openssl rand -base64 48
   ```
   *(Or in Node.js: `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`)*
3. Leave `NEXT_PUBLIC_SITE_URL=http://localhost:3000` and `NEXT_PUBLIC_SERVER_URL=http://localhost:3000` for local development.

### 5. Run database migrations & optional demo seed
Create the Payload CMS tables in PostgreSQL:

```bash
npm run migrate
```

Verify migration status:

```bash
npm run migrate:status
```

*(Optional)* Load clearly labelled `[Demo]` services, portfolio items, team members (Anand & Jack), blog articles, and draft testimonials:

```bash
npm run seed
```

### 6. Start the local development server
```bash
npm run dev
```

Open:
- Website: <http://localhost:3000>
- Payload CMS Admin: <http://localhost:3000/admin>

---

## Part B — Supabase Database

1. Create an account or sign in at <https://supabase.com>.
2. Click **New project**.
3. Enter a project name (for example `graphix`), choose the region closest to your audience, and set a **strong database password**. Save the password in a password manager.
4. Wait a few minutes until the project finishes provisioning.
5. At the top of the Supabase project page, click **Connect**.
6. Under **Connection String**, choose **Method: Transaction pooler** (port `6543`).
   > **Important:** Use **Transaction pooler (port `6543`)** for Vercel serverless functions. Do not use the direct connection (port `5432`) in production.
7. Copy the URI. It looks like:
   ```text
   postgresql://postgres.YOUR_PROJECT_REF:[YOUR-PASSWORD]@aws-0-REGION.pooler.supabase.com:6543/postgres
   ```
8. Replace `[YOUR-PASSWORD]` with your database password. If your password contains special characters (`@`, `#`, `%`, `/`, `?`), URL-encode them (for example `@` → `%40`).
9. Put this URI in `DATABASE_URL`.
10. **SSL configuration:** Payload's PostgreSQL adapter connects over TLS cleanly in most setups. If you encounter certificate verification errors, copy the SSL Root Certificate from Supabase (**Project Settings → Database → SSL Configuration**) and store it in `DATABASE_SSL_CA` (with `\n` for line breaks). Only set `DATABASE_SSL_REJECT_UNAUTHORIZED=false` as a temporary last resort.
11. Run Payload migrations from your computer with `DATABASE_URL` set in `.env`:
    ```bash
    npm run migrate
    ```
12. In Supabase, open **Table Editor** to confirm tables such as `users`, `services`, `projects`, `posts`, `leads`, `media`, `team_members`, `testimonials`, and `categories` exist. Any content created in `/admin` will persist in these tables.

> Note: Supabase's `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are **not** used by this project. Payload connects directly on the server via `DATABASE_URL`.

---

## Part C — GitHub

1. Create a GitHub account at <https://github.com> if you do not have one.
2. Click **+** (top right) → **New repository**.
3. Name it `graphix`, choose **Private**, leave README/gitignore unchecked, and click **Create repository**.
4. Copy your repository URL (for example `https://github.com/YOUR-USERNAME/graphix.git`).
5. Open the project folder in VS Code and open the integrated terminal.
6. Verify `.gitignore` exists and contains `.env`, `.env.*`, `node_modules`, and `.next` (this repository already includes it — never remove `.env` from `.gitignore`).
7. Initialise Git, commit your files, and push to `main`:

```bash
git init
git add .
git commit -m "Initial Graphix website"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

8. Refresh your GitHub repository page in the browser and verify all project files are uploaded and **no `.env` file** is present.

---

## Part D — Vercel Deployment

1. Create an account or sign in at <https://vercel.com> using your GitHub account.
2. Click **Add New… → Project**.
3. Import your `graphix` GitHub repository.
4. Keep the **Framework Preset** as **Next.js** and default build/install commands (`npm run build`).
5. Expand **Environment Variables** and add the required production variables from Part E (`DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SERVER_URL`).
   *(On the very first deploy, you can temporarily set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SERVER_URL` to `https://graphix.vercel.app`, then update them after Vercel assigns your exact URL or custom domain.)*
6. Click **Deploy** and wait for the build to finish.
7. Click the assigned Vercel URL to verify the live website loads.
8. **Custom domain & HTTPS:**
   - Go to **Project → Settings → Domains**, enter your domain (e.g. `www.yourdomain.com`), and click **Add**.
   - Add the DNS records (`A` / `CNAME`) shown by Vercel at your domain registrar.
   - Vercel automatically provisions and renews the **HTTPS** SSL certificate once DNS propagates.
   - Update `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SERVER_URL` to `https://www.yourdomain.com` (no trailing slash) and trigger a **Redeploy**.

From now on, every `git push origin main` automatically triggers a new Vercel deployment.

---

## Part E — Production Environment Variables

See `.env.example` for the complete template. Never expose private variables with `NEXT_PUBLIC_`.

| Variable | Visibility | Required | Where to get it | Purpose |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | **Private** | Yes | Supabase → Connect → Transaction pooler (port `6543`) | Connects Payload CMS to PostgreSQL |
| `DATABASE_POOL_MAX` | Private | No (default `5`) | Set manually | Max DB connections per serverless instance |
| `DATABASE_SSL_CA` | Private | Optional | Supabase → Project Settings → Database → SSL Configuration | Root PEM certificate if TLS verification needs it |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | Private | Optional | Set `false` only as a last resort | Disables strict TLS check if CA is unavailable |
| `PAYLOAD_SECRET` | **Private** | Yes | Run `openssl rand -base64 48` | Signs Payload admin sessions and tokens |
| `BLOB_READ_WRITE_TOKEN` | **Private** | Yes (prod) | Auto-added when connecting Vercel Blob (Part F) | Allows Payload media uploads to Vercel Blob |
| `NEXT_PUBLIC_SITE_URL` | Public | Yes | Your live domain (e.g. `https://www.yourdomain.com`) | Canonical URLs, sitemap, Open Graph links |
| `NEXT_PUBLIC_SERVER_URL` | Public | Yes | Same as `NEXT_PUBLIC_SITE_URL` | Payload server/admin base URL |
| `NEXT_PUBLIC_MEDIA_HOSTNAME` | Public | No | Only if using a custom media CDN domain | Extra allowed `next/image` hostname |

---

## Part F — Media Storage (Vercel Blob)

Serverless platforms do not preserve files written to local disk. Production media uploads are stored in **Vercel Blob** via `@payloadcms/storage-vercel-blob` (already configured in `src/payload.config.ts`).

1. In your Vercel project dashboard, open **Storage → Create → Blob**.
2. Choose **Public** access (required so website visitors can view images) and connect the store to your project.
3. Vercel automatically adds `BLOB_READ_WRITE_TOKEN` to your project's environment variables.
4. **Redeploy** the project so the new environment variable takes effect.
5. Test uploads: sign in to `/admin` → **Media → Create New**, upload an image, add alt text, and save. Confirm the image URL starts with `https://...public.blob.vercel-storage.com/...` and displays on the website.

*(In local development, if `BLOB_READ_WRITE_TOKEN` is left empty, uploads are saved to the local `./media` folder.)*

---

## Part G — CMS Admin Access

1. Visit `https://YOUR-DOMAIN/admin`.
2. On a fresh database, Payload prompts you to **create the first user**. This first account automatically receives the **Administrator** role.
3. Sign in to the dashboard.
4. Configure your site content in order:
   - **Settings → Site Settings**: set agency name, tagline, contact email, phone, WhatsApp number, verified office address, Google Maps embed URL (`https://www.google.com/maps/embed...`), social links, footer copy, Privacy Policy, Terms & Conditions, and default SEO.
   - **Media**: upload brand assets, project photography, service visuals, team portraits, and article thumbnails (always fill in **Alt text**).
   - **Website → Homepage & Page Content**: edit hero headlines, descriptions, CTAs, and section copy.
   - **Website → Services**: review/update the 6 services (`graphic-design`, `social-media-management`, `ppc-advertising`, `branding`, `seo`, `website-development`), capabilities, layouts, and SEO fields.
   - **Website → Projects**: create portfolio case studies, select categories, upload galleries, and mark **Featured** or **Published**.
   - **Website → Posts**: write articles with the Lexical editor, assign author/category/featured image, fill SEO fields, and change status from **Draft** to **Published** when ready.
   - **Website → Team Members**: manage **Anand** (*Design Legend*), **Jack** (*Digital Strategist*), and any additional team members.
   - **Website → Testimonials**: add approved client quotes and publish them (the homepage section stays hidden automatically when none are published).
   - **Leads → Leads**: view enquiries submitted from `/contact`, filter by service/status/date, search, update lead status (`New` → `Contacted` → `Qualified` → `Proposal Sent` → `Converted` / `Lost`), add private internal notes, and click **Export CSV (current filters)** to download enquiries.

---

## Part H — Future Maintenance & Troubleshooting

### Day-to-day content updates
- Sign in at `/admin`, edit any page, project, service, or article, and click **Save**. Changes appear immediately on the live website via Next.js revalidation.
- Keep unfinished work in **Draft** — drafts are never accessible on the public site or public API.

### Updating code & deploying changes
```bash
git add .
git commit -m "Describe your update"
git push origin main
```
Vercel automatically builds and deploys the update.

### Database schema changes & migrations
If you modify any file inside `src/collections/` or `src/globals/`:
```bash
npm run generate:types
npm run migrate:create
npm run migrate
```
Commit the new migration file in `src/migrations/` and push to GitHub. Run `npm run migrate` against production before or right after deploying schema changes.

### Backups
- **Supabase:** Enable and verify automated daily backups under **Project → Database → Backups**. You can also export leads anytime as CSV from `/admin/collections/leads`.

### Known operational notes
- **Email notifications:** New leads are always stored in Payload CMS (`Leads` collection). Email notifications and password-reset emails are not enabled until a mail provider (such as Resend) is wired into `src/payload.config.ts`.
- **Rate limiting:** The contact form enforces server-side validation, a hidden honeypot, a minimum submission time check, 10-minute duplicate detection, and an in-memory per-instance rate limit (5 requests / 10 minutes per IP).

### Troubleshooting
- **"Database connection failed" / timeout:** Verify `DATABASE_URL` uses port `6543` (Transaction pooler) and special characters in the password are URL-encoded.
- **SSL certificate error:** Add Supabase's root certificate to `DATABASE_SSL_CA` in Vercel environment variables and redeploy.
- **"Something went wrong" on `/admin`:** Database tables have not been created yet — run `npm run migrate` against your production `DATABASE_URL`.
- **Images fail to upload in production:** Confirm Vercel Blob is connected, set to **Public**, and `BLOB_READ_WRITE_TOKEN` is present in Vercel → Environment Variables.
- **Build fails with `PAYLOAD_SECRET is required in production`:** Add `PAYLOAD_SECRET` in Vercel Environment Variables and redeploy.
- **Sitemap or canonical links show `localhost`:** Update `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SERVER_URL` in Vercel to your `https://...` domain and redeploy.
