import { getImageProps } from 'next/image';
import type { ReactNode } from 'react';
import { contactDetails, whatsappUrl } from '@/cms/contact-details';
import type { LinkValue } from '@/cms/fields';
import { isFilled } from '@/cms/render/parts';
import { PAGES } from '@/cms/documents';
import { getGlobals, isReachable, publishedPages } from '@/cms/store';
import { listed } from '@/lib/content';
import { mediaUrl } from '@/lib/media-url';
import Loader from './Loader';
import Logo from './Logo';
import Motion from './Motion';
import SiteHeader, { type ServicesMenu } from './SiteHeader';
import SmartLink from './SmartLink';

// Header, footer and WhatsApp button around every public page, from the site settings.
export default async function SiteShell({ draft, loader = true, children }: { draft: boolean; loader?: boolean; children: ReactNode }) {
  const [globals, services] = await Promise.all([getGlobals(draft), listed('services', draft), publishedPages()]); // the last one is for isReachable
  const { header, footer, contact, seo } = globals;

  // A link to something of our own that is not on the website is left out until it is.
  const open = async (links: { link: LinkValue }[]) => {
    const filled = links.map((l) => l.link).filter(isFilled);
    const reachable = await Promise.all(filled.map((l) => isReachable(l.href)));
    return filled.filter((_, i) => reachable[i]);
  };
  const [nav, [button], explore, legal, [menuLink]] = await Promise.all([open(header.nav), open([{ link: header.button }]), open(footer.links), open(footer.legal), open([{ link: header.menu.link }])]);

  const menu: ServicesMenu | null = header.menu.show && services.length > 0 ? {
    href: PAGES.services.path,
    title: header.menu.title,
    text: header.menu.text,
    link: menuLink ?? null,
    services: services.map(({ title, summary, slug, image }) => ({
      title, summary, href: `${PAGES.services.path}/${slug}`,
      image: header.menu.images && image ? getImageProps({ src: mediaUrl(image.path), alt: '', width: image.width, height: image.height, sizes: '24rem' }).props : null,
    })),
  } : null;
  const details = contactDetails(contact).flatMap((d) => d.links);

  const columns = [
    { title: footer.exploreTitle, links: explore },
    { title: footer.servicesTitle, links: footer.showServices ? services.map((s) => ({ label: s.title, href: `/services/${s.slug}` })) : [] },
    { title: footer.contactTitle, links: details },
  ].filter((c) => c.links.length > 0);

  return (
    <div className="site flex min-h-svh flex-col">
      {loader && <Loader settings={globals.loader} logo={header.logoLight} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <SiteHeader
        links={nav}
        button={button}
        menu={menu}
        contact={details}
        logo={
          <span className="relative block">
            <Logo image={header.logoDark} name={seo.siteName} className="logo-dark h-7 w-auto md:h-9" />
            <Logo tone="light" image={header.logoLight} name="" className="logo-light absolute inset-0 h-7 w-auto md:h-9" />
          </span>
        }
        phoneLogo={<Logo tone="light" image={header.logoLight} name={seo.siteName} className="h-7 w-auto md:h-9" />}
      />

      <main id="main" className="flex-1">{children}</main>

      <footer className="section site-footer" data-bg="charcoal">
        <div className="container-page">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
            {footer.text && <p className="t-h3 max-w-lg text-balance sm:col-span-2 lg:col-span-5">{footer.text}</p>}
            {columns.map((c, i) => (
              <nav key={i} aria-label={c.title || undefined} className="lg:col-span-2 lg:last:col-span-3">
                {c.title && <h2 className="mb-4 text-soft">{c.title}</h2>}
                <ul className="space-y-2.5">
                  {c.links.map((l, k) => <li key={k}><SmartLink href={l.href} className="font-semibold break-words decoration-accent decoration-3 underline-offset-6 hover:underline">{l.label}</SmartLink></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <Logo tone="light" image={header.logoLight} name={seo.siteName} sizes="100vw" className="mt-16 h-auto w-full lg:mt-28" />
          <div className="mt-10 flex flex-wrap justify-between gap-x-10 gap-y-4 border-t border-rule pt-7 text-sm text-soft">
            <p>{footer.copyright.replaceAll('{year}', String(new Date().getFullYear()))}</p>
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              {legal.map((l, k) => <li key={k}><SmartLink href={l.href} className="hover:text-fg hover:underline">{l.label}</SmartLink></li>)}
            </ul>
          </div>
        </div>
        {contact.whatsapp && contact.whatsappButton && contact.whatsappLabel && (
          <SmartLink href={whatsappUrl(contact.whatsapp)} className="whatsapp"><svg aria-hidden viewBox="0 0 24 24"><path d="M3 4h18v13H11.5L7 21v-4H3z" /></svg><span>{contact.whatsappLabel}</span></SmartLink>
        )}
      </footer>
      {/* Last, so that a new page has been scrolled to its top before this looks at it. */}
      <Motion />
    </div>
  );
}
