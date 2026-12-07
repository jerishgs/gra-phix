# Deploying GRAPHIX_

This guide takes the project from this repository to a live website with a database,
persistent media and an admin area. It is written so that you can follow it without
prior server experience. Work through the parts in order.

You will create accounts with three services. All three have free tiers suitable for
starting out:

| Service | Used for |
| --- | --- |
| **GitHub** | Stores the code |
| **Supabase** | Stores the content, leads and admin accounts (PostgreSQL) |
| **Vercel** | Runs the website and admin, and provides media storage (Vercel Blob) |

Never share database passwords, tokens or secret keys in chat, email or screenshots.
Never commit a `.env` file to GitHub.

---

## Part A — Prepare the code on GitHub

1. Create a new **private** repository on GitHub named `graphix`.
2. On your computer, from the project folder, run:

```bash
git init -b main
git add .
git commit -m "Initial GRAPHIX_ website and admin"
git remote add origin https://github.com/YOUR-USERNAME/graphix.git
git push -u origin main
```

3. Check on GitHub that **no `.env` file** was uploaded. The included `.gitignore` excludes it.

---

## Part B — Create the database on Supabase

1. Sign in at https://supabase.com and choose **New project**.
2. Choose a name, a region close to your audience, and a **strong database password**.
   Save the password in your password manager. You will need it once for the connection string.
3. Wait for the project to finish provisioning (a few minutes).
4. Click **Connect** (top of the project page), then choose **Transaction pooler**.
   Copy the connection string. It looks like:

   ```
   postgresql://postgres.abcdefghijk:[YOUR-PASSWORD]@aws-0-eu-west-2.pooler.supabase.com:6543/postgres
   ```

   Replace `[YOUR-PASSWORD]` with your database password. This is your `DATABASE_URL`.

   Use the **Transaction pooler** (port `6543`). It is designed for serverless hosting such as
   Vercel. Do not use the direct connection (port `5432`) for the website.

5. Keep this connection string private. It is the key to all content and leads.

Supabase's own API keys (anon and service role) are **not** used by this project.
Do not add them to the website. The website talks to the database only on the server.

---

## Part C — Create media storage on Vercel Blob

Uploaded images must be stored outside the server, otherwise they disappear when the site is
redeployed.

1. Create the Vercel project first (Part D), then in the Vercel dashboard open
   **Project → Storage → Create → Blob** and connect it to the project.
2. Vercel adds a variable called `BLOB_READ_WRITE_TOKEN` automatically. You do not need to copy it.
3. Choose **Public** access for the store. Public media URLs are required for the website to show images.

---

## Part D — Deploy the website on Vercel

1. Sign in at https://vercel.com with GitHub and choose **Add New → Project**.
2. Select the `graphix` repository and click **Import**.
3. Leave the framework as **Next.js** and the build command as default.
4. Open **Environment Variables** and add the variables from the table in Part E.
   At minimum you need `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL` and
   `NEXT_PUBLIC_SERVER_URL`.
5. Click **Deploy**. The first build takes a few minutes.
6. Vercel gives you a temporary address (`graphix-xyz.vercel.app`). Open it to check the site.

### Generate the secret

`PAYLOAD_SECRET` signs admin logins. Generate a long random value, for example with:

```bash
openssl rand -base64 48
```

Paste the output as the value. Never reuse the example value from `.env.example`. The site
refuses to start in production without it.

---

## Part E — Environment variables

Set these in Vercel (**Project → Settings → Environment Variables**), or in `.env` locally.

| Variable | Public or private | Required | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | **Private** | Yes | Supabase Transaction pooler connection string |
| `DATABASE_POOL_MAX` | Private | No (default 5) | Maximum database connections per instance |
| `DATABASE_SSL_CA` | Private | Only if certificate errors appear | Supabase root certificate (PEM, with `\n` for line breaks) |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | Private | No | Set to `false` **only** as a last resort (turns off certificate checking) |
| `PAYLOAD_SECRET` | **Private** | Yes | Signs admin sessions. At least 32 random characters |
| `BLOB_READ_WRITE_TOKEN` | **Private** | Yes (added by Vercel Blob) | Writes media to Vercel Blob |
| `NEXT_PUBLIC_SITE_URL` | Public | Yes | Your public address, e.g. `https://www.example.com` (no trailing slash) |
| `NEXT_PUBLIC_SERVER_URL` | Public | Yes | Same as the site URL, used by the admin |
| `NEXT_PUBLIC_MEDIA_HOSTNAME` | Public | No | Only if media is served from a domain other than Vercel Blob |

Public variables (`NEXT_PUBLIC_…`) are visible to anyone who views the page source. Never put
a password, token or key in one.

After changing variables, redeploy (**Deployments → … → Redeploy**).

---

## Part F — Create the database tables and the first admin

Run these once, from your computer, with the production `DATABASE_URL` in your `.env`
(temporarily) or exported in the terminal:

```bash
npm install
npm run migrate
```

`npm run migrate` creates the tables in Supabase. You can check the state with `npm run migrate:status`.

Then open `https://YOUR-SITE/admin` and create the first account. The first account becomes an
**administrator**. Afterwards, only administrators can add users or change roles.

Remove the production `DATABASE_URL` from your local `.env` when you are finished.

### Demo content (optional)

`npm run seed` adds example services, projects and articles marked `[Demo]`. Use it to see the
site populated while you prepare real content. **Delete the demo items before launch.**

---

## Part G — Connect your domain

1. In Vercel: **Project → Settings → Domains**, add your domain (for example `www.example.com`).
2. Follow Vercel's instructions to point your domain's DNS records at Vercel.
3. Update `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SERVER_URL` to the final address and redeploy.
4. Confirm `https://YOUR-DOMAIN/sitemap.xml` and `https://YOUR-DOMAIN/robots.txt` load.

---

## Part H — Launch checklist

- [ ] The site loads on desktop and phone, over HTTPS
- [ ] `/admin` asks for a login; `/api/leads` returns "Forbidden" when not signed in
- [ ] Draft content does not appear on the website (set one test article to draft and check its URL)
- [ ] Submit a test enquiry from `/contact`; it appears in **Leads** with status *New*, then delete it
- [ ] Export leads to CSV from the admin
- [ ] Demo content removed; placeholder text replaced with real content
- [ ] Privacy Policy and Terms reviewed by the client or a legal adviser
- [ ] Contact details, address and social links in **Site settings** are correct (leave blank rather than guess)
- [ ] Upload one image in **Media** and confirm it displays on the site

---

## Known gaps to plan for

- **Email notifications** for new enquiries and **password-reset emails** are not configured.
  Until an email provider is added, check **Leads** in the admin regularly, and use the
  administrator account to reset passwords.
- **Rate limiting** is held in memory per server instance. It is a basic protection on Vercel.
  The honeypot, timing check and duplicate check apply on every instance.

---

## Troubleshooting

**"Database connection failed" or a timeout on first load**
Check that `DATABASE_URL` uses the **Transaction pooler** (port 6543), and that the password is
correct. Passwords containing special characters must be URL-encoded (for example `@` becomes `%40`).

**"self-signed certificate" or "unable to verify the first certificate"**
Add the Supabase SSL root certificate as `DATABASE_SSL_CA` (Supabase → Project Settings → Database →
SSL Configuration). Only if that is not possible, set `DATABASE_SSL_REJECT_UNAUTHORIZED=false`, and
plan to fix it properly later.

**The admin says "Something went wrong" on the first visit**
Run `npm run migrate` against the production database; the tables are missing.

**Images do not upload**
Confirm the Vercel Blob store is connected to the project and `BLOB_READ_WRITE_TOKEN` exists. Redeploy.

**Local command fails with "Illegal constructor" (undici / CacheStorage)**
This happens with some Node.js 22 releases when the Payload command line runs through `tsx`. The
project's `npm run migrate`, `npm run seed` and `npm run payload` bundle the configuration with esbuild
to avoid it. If you see it anyway, upgrade to the latest Node.js 22 or 24 release (`node -v`).

**Vercel build fails on `PAYLOAD_SECRET`**
The variable is missing in the Production environment. Add it and redeploy.

**Enquiries are not saved**
The form only reports success when the lead is saved. If it shows an error, check the Vercel
function logs (**Project → Logs**) for database errors.

**Sitemap or links show `localhost`**
`NEXT_PUBLIC_SITE_URL` or `NEXT_PUBLIC_SERVER_URL` is still set to `http://localhost:3000`. Change it and redeploy.
