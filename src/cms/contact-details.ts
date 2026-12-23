import type { Globals } from './documents.ts';
import type { LinkValue } from './fields.ts';

const digits = (s: string) => s.replace(/\D/g, '');

export const whatsappUrl = (number: string) => `https://wa.me/${digits(number)}`;

// The ways to reach the agency that have been filled in under Site settings.
export const contactDetails = (c: Globals['contact']): { title: string; links: LinkValue[] }[] =>
  [
    { title: c.emailTitle, links: c.email ? [{ label: c.email, href: `mailto:${c.email}` }] : [] },
    { title: c.phoneTitle, links: c.phone ? [{ label: c.phone, href: `tel:+${digits(c.phone)}` }] : [] },
    { title: c.whatsappTitle, links: c.whatsapp ? [{ label: c.whatsapp, href: whatsappUrl(c.whatsapp) }] : [] },
    { title: c.socialTitle, links: c.social.map((s) => s.link).filter((l) => l.label && l.href) },
  ].filter((d) => d.links.length > 0);
