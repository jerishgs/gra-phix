import Link from 'next/link'
import { Logo } from '@/components/layout/Logo'
import type { SiteSetting } from '@/payload-types'
import type { NavService } from '@/components/layout/Header'

const SOCIAL_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  x: 'X',
  tiktok: 'TikTok',
  behance: 'Behance',
  dribbble: 'Dribbble',
}

export function Footer({ settings, services, logoSrc }: { settings: SiteSetting; services: NavService[]; logoSrc?: string }) {
  const year = new Date().getFullYear()
  const copyright = settings.copyrightText || `GRAPHIX_. All rights reserved.`
  const social = settings.socialLinks ?? []
  const legalCopy = `© ${year} ${copyright.replace(/^©\s*\d{4}\s*/, '')}`

  return (
    <footer className="border-t border-brand-white/10 bg-brand-black text-brand-white">
      <div className="container-page grid gap-14 py-20 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo className="w-[180px] bg-brand-white p-3" src={logoSrc} />
          <p className="t-body mt-6 max-w-sm text-brand-white/70">{settings.footerDescription}</p>
          {social.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {social.map((s) => (
                <li key={`${s.platform}-${s.url}`}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline t-small font-medium text-brand-white/80 hover:text-brand-white">
                    {SOCIAL_LABEL[s.platform] ?? s.platform}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-2 md:col-span-8 md:grid-cols-3">
          <div>
            <h2 className="t-eyebrow text-brand-red">Explore</h2>
            <ul className="mt-5 grid gap-3">
              {[
                ['Home', '/'],
                ['About', '/about'],
                ['Portfolio', '/portfolio'],
                ['Insights', '/insights'],
                ['Contact', '/contact'],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="link-underline text-brand-white/85 hover:text-brand-white">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-eyebrow text-brand-red">Services</h2>
            <ul className="mt-5 grid gap-3">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="link-underline text-brand-white/85 hover:text-brand-white">{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-eyebrow text-brand-red">Contact</h2>
            <ul className="mt-5 grid gap-3 text-brand-white/85">
              {settings.email && (
                <li><a href={`mailto:${settings.email}`} className="link-underline break-all hover:text-brand-white">{settings.email}</a></li>
              )}
              {settings.phone && (
                <li><a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="link-underline hover:text-brand-white">{settings.phone}</a></li>
              )}
              {settings.address && <li className="whitespace-pre-line">{settings.address}</li>}
              <li>
                <Link href="/contact" className="btn btn-secondary mt-2 min-h-10 px-4 py-2 text-sm">Start a project</Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="border-t border-brand-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-brand-white/60 md:flex-row md:items-center md:justify-between">
          <p>{legalCopy}</p>
          <ul className="flex gap-6">
            <li><Link href="/privacy-policy" className="link-underline hover:text-brand-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="link-underline hover:text-brand-white">Terms and Conditions</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
