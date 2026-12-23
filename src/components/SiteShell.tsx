import type { ReactNode } from 'react';
import { contactDetails, whatsappUrl } from '@/cms/contact-details';
import { PAGES } from '@/cms/documents';
import type { LinkValue } from '@/cms/fields';
import { getGlobals, publishedPages } from '@/cms/store';
import { listed } from '@/lib/content';
import Logo from './Logo';
import SiteNav from './SiteNav';
import SmartLink from './SmartLink';

// Header, footer and WhatsApp button around every public page, from the site settings.
export default async function SiteShell({ draft, children }: { draft: boolean; children: ReactNode }) {
  const [globals, services, published] = await Promise.all([getGlobals(draft), listed('services', draft), publishedPages()]);
  const { header, footer, contact, seo } = globals;

  // A link to one of our own pages stays hidden until that page has been published.
  const waiting = Object.entries(PAGES).filter(([name]) => !published.has(`page/${name}`)).map(([, p]) => p.path as string);
  const visible = (links: { link: LinkValue }[]) => links.map((l) => l.link).filter((l) => l.label && l.href && !waiting.includes(l.href));

  const columns = [
    { title: footer.exploreTitle, links: visible(footer.links) },
    { title: footer.servicesTitle, links: footer.showServices ? services.map((s) => ({ label: s.title, href: `/services/${s.slug}` })) : [] },
    { title: footer.contactTitle, links: contactDetails(contact).flatMap((d) => d.links) },
  ].filter((c) => c.links.length > 0);

  return (
    <div className="flex min-h-svh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <header className="sticky top-0 z-40 bg-white">
        <div className="container-page flex h-(--header-h) items-center justify-between gap-8">
          <SmartLink href="/" className="shrink-0"><Logo image={header.logoDark} name={seo.siteName} className="h-7 w-auto md:h-9" /></SmartLink>
          <SiteNav links={visible(header.nav)} button={header.button.label && header.button.href ? header.button : null} />
        </div>
      </header>

      <main id="main" className="flex-1">{children}</main>

      <footer className="section pb-10!" data-bg="charcoal">
        <div className="container-page">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
            <div className="sm:col-span-2 lg:col-span-5">
              <Logo tone="light" image={header.logoLight} name={seo.siteName} className="h-10 w-auto" />
              {footer.text && <p className="mt-6 max-w-md text-soft">{footer.text}</p>}
            </div>
            {columns.map((c, i) => (
              <nav key={i} aria-label={c.title || undefined} className="lg:col-span-2 lg:last:col-span-3">
                {c.title && <h2 className="mb-4 text-soft">{c.title}</h2>}
                <ul className="space-y-2.5">
                  {c.links.map((l) => <li key={l.href + l.label}><SmartLink href={l.href} className="font-semibold break-words decoration-accent decoration-3 underline-offset-6 hover:underline">{l.label}</SmartLink></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-20 flex flex-wrap justify-between gap-x-10 gap-y-4 border-t border-rule pt-7 text-sm text-soft">
            <p>{footer.copyright.replaceAll('{year}', String(new Date().getFullYear()))}</p>
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              {visible(footer.legal).map((l) => <li key={l.href}><SmartLink href={l.href} className="hover:text-fg hover:underline">{l.label}</SmartLink></li>)}
            </ul>
          </div>
        </div>
        {contact.whatsapp && contact.whatsappButton && contact.whatsappLabel && (
          <SmartLink href={whatsappUrl(contact.whatsapp)} className="fixed right-5 bottom-5 z-30 rounded-full border-2 border-white bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-accent-fill">{contact.whatsappLabel}</SmartLink>
        )}
      </footer>
    </div>
  );
}
