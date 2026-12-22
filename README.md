# GRAPHIX_ website

Public website for GRAPHIX_, a creative and digital marketing agency. Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Pages

- `/` home, `/about`, `/services` and one page per service (`/services/graphic-design`, `/services/social-media-management`, `/services/ppc-advertising`, `/services/branding`, `/services/seo`, `/services/website-development`)
- `/portfolio` and `/portfolio/[slug]`. Lists are empty until projects are added to `src/content/site.ts`.
- `/insights` and `/insights/[slug]`
- `/contact` enquiry form (server-side validation, honeypot, time-to-submit check, rate limit)
- `/sitemap.xml`, `/robots.txt`, JSON-LD structured data, Open Graph metadata, custom 404

## Content

All copy lives in `src/content/site.ts`. Edit it and redeploy. Nothing on the site is a fabricated testimonial, rating, address or statistic. Add the WhatsApp number, social links and approved case studies there when you have them.

## Logo

`public/logo/graphix-logo-black.svg` and `graphix-logo-white.svg` are the supplied logo files. Only the canvas (`viewBox`) was cropped to the wordmark; the vector paths are unchanged. `public/favicon.svg` is a crop of the red brand mark on black.

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```

## Contact form delivery

Enquiries are sent by email through [Resend](https://resend.com) when these environment variables are set (in Vercel, or in a local `.env.local`, never committed):

| Variable | Purpose |
| --- | --- |
| `EMAIL_PROVIDER_API_KEY` | Resend API key |
| `CONTACT_TO_EMAIL` | Address that receives enquiries, e.g. `info@gra-phix.in` |
| `CONTACT_FROM_EMAIL` | Sender address on a domain verified in Resend |

If these are missing, the form shows an error asking the visitor to email directly. It never reports success for an enquiry that was not delivered.

**Not included yet:** enquiries are not stored in a database, and there is no admin dashboard or content editor. The brief asks for both. They need a database (for example Neon Postgres) and an authentication decision before they can be built.

## Deployment (Vercel)

1. Import the GitHub repository into Vercel as a Next.js project.
2. Add the environment variables above for Production and Preview.
3. Add `gra-phix.in` as the production domain in Vercel and point DNS to Vercel.
4. Redeploy. The sitemap is at `https://gra-phix.in/sitemap.xml`.
