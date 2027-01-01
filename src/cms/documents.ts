import { blockProblems, cleanBlocks, isShown, type Block } from './blocks.ts';
import { COLLECTIONS, SEO, isCollection, type CollectionName, type Seo } from './collections.ts';
import { clean, problems, type Fields, type Problem, type Values } from './fields.ts';

// Everything that can be edited, addressed by a key such as page/home, global/header,
// service-page/<id> or posts/<id>. Unpublished changes are kept in the "documents" table.

export const PAGES = {
  home: { name: 'Home', path: '/' },
  about: { name: 'About', path: '/about' },
  services: { name: 'Services', path: '/services' },
  portfolio: { name: 'Portfolio', path: '/portfolio' },
  insights: { name: 'Insights', path: '/insights' },
  contact: { name: 'Contact', path: '/contact' },
  'privacy-policy': { name: 'Privacy Policy', path: '/privacy-policy' },
  'terms-and-conditions': { name: 'Terms and Conditions', path: '/terms-and-conditions' },
  'not-found': { name: 'Page not found', path: '/not-found' },
} as const;
export type PageName = keyof typeof PAGES;

// The page at an address, given as the parts between slashes.
export const pageAt = (path: string[] = []) => (Object.keys(PAGES) as PageName[]).find((name) => PAGES[name].path === `/${path.join('/')}`);

const show = { kind: 'toggle', label: 'Show on the website', default: true } as const;
const links = (label: string, item: string) => ({ kind: 'list', label, item, max: 12, of: { link: { kind: 'link', label: 'Link', required: true } } }) as const;
const small = (label: string) => ({ kind: 'text', label, max: 60 }) as const;

export const GLOBALS = {
  header: {
    name: 'Header and navigation',
    about: 'Logo, menu links, the services menu and the button in the header.',
    preview: '/',
    fields: {
      nav: links('Menu links', 'Menu link'),
      button: { kind: 'link', label: 'Header button' },
      menu: {
        kind: 'group',
        label: 'Services menu',
        of: {
          show: { kind: 'toggle', label: 'Open a menu with the services', default: true, help: 'It belongs to the menu link that leads to /services.' },
          title: { kind: 'text', label: 'Headline', max: 100 },
          text: { kind: 'textarea', label: 'Text', max: 240 },
          link: { kind: 'link', label: 'Link to all services' },
          images: { kind: 'toggle', label: 'Show the picture of the service', default: true, help: 'On wide screens only.' },
        },
      },
      logoDark: { kind: 'image', label: 'Logo for light backgrounds', help: 'Leave empty to use the supplied GRAPHIX_ logo.' },
      logoLight: { kind: 'image', label: 'Logo for dark backgrounds', help: 'Leave empty to use the supplied GRAPHIX_ logo.' },
    },
  },
  footer: {
    name: 'Footer',
    about: 'Description, link columns and the copyright line.',
    preview: '/',
    fields: {
      text: { kind: 'textarea', label: 'Agency description', max: 400 },
      exploreTitle: small('Heading above the page links'),
      links: links('Page links', 'Page link'),
      servicesTitle: small('Heading above the services'),
      showServices: { kind: 'toggle', label: 'List the services', default: true },
      contactTitle: small('Heading above the contact details'),
      copyright: { kind: 'text', label: 'Copyright line', max: 160, help: 'Write {year} where the current year should appear.' },
      legal: links('Legal links', 'Legal link'),
    },
  },
  contact: {
    name: 'Contact details',
    about: 'Email, phone, WhatsApp and social profiles, used across the site.',
    preview: '/contact',
    fields: {
      emailTitle: small('Heading above the email address'),
      email: { kind: 'text', label: 'Email address', max: 120 },
      phoneTitle: small('Heading above the phone number'),
      phone: { kind: 'text', label: 'Phone number', max: 30, help: 'With the country code, for example +91 and then the number. Hidden while empty.' },
      whatsappTitle: small('Heading above the WhatsApp number'),
      whatsapp: { kind: 'text', label: 'WhatsApp number', max: 30, help: 'With the country code. Hidden while empty.' },
      whatsappButton: { kind: 'toggle', label: 'Show the floating WhatsApp button', default: true },
      whatsappLabel: small('Text on the WhatsApp button'),
      socialTitle: small('Heading above the social profiles'),
      social: links('Social profiles', 'Profile'),
    },
  },
  stats: {
    name: 'Statistics',
    about: 'Figures shown in every Statistics section. Enter only figures you can prove.',
    preview: '/about',
    fields: {
      items: {
        kind: 'list', label: 'Statistics', item: 'Statistic', max: 12,
        of: { value: { kind: 'text', label: 'Figure', max: 20, required: true, help: 'For example 40+ or 98%.' }, label: { kind: 'text', label: 'What it counts', max: 80, required: true }, show },
      },
    },
  },
  clients: {
    name: 'Clients',
    about: 'Logos shown in every Client logos section. Add only clients who have agreed.',
    preview: '/',
    fields: {
      items: {
        kind: 'list', label: 'Clients', item: 'Client', max: 60,
        of: { name: { kind: 'text', label: 'Client name', max: 100, required: true }, logo: { kind: 'image', label: 'Logo', required: true }, href: { kind: 'href', label: 'Website address' }, show },
      },
    },
  },
  testimonials: {
    name: 'Testimonials',
    about: 'Quotes shown in every Testimonials section. Use real quotes, with permission.',
    preview: '/',
    fields: {
      items: {
        kind: 'list', label: 'Testimonials', item: 'Testimonial', max: 30,
        of: {
          quote: { kind: 'textarea', label: 'Quote', max: 800, required: true },
          name: { kind: 'text', label: 'Name', max: 100, required: true },
          role: { kind: 'text', label: 'Role and company', max: 120 },
          photo: { kind: 'image', label: 'Photo' },
          show,
        },
      },
    },
  },
  cta: {
    name: 'Site-wide call to action',
    about: 'Used by every Call to action section that has no text of its own.',
    preview: '/',
    fields: {
      title: { kind: 'text', label: 'Headline', max: 160, required: true },
      text: { kind: 'textarea', label: 'Text', max: 400 },
      link: { kind: 'link', label: 'Button', required: true },
      image: { kind: 'image', label: 'Picture behind the text' },
    },
  },
  loader: {
    name: 'Loading screen',
    about: 'The logo and the progress line at the start of a visit.',
    preview: '/?loader',
    fields: {
      show: { kind: 'select', label: 'Show the loading screen', options: { first: 'Once per visit', always: 'Whenever the website is opened or reloaded', off: 'Never' }, help: 'It ends as soon as the page, the typeface and the first picture are ready. Moving from page to page never shows it.' },
      text: { kind: 'text', label: 'Text', max: 40, help: 'Shown under the line. Leave empty for the logo and the line alone.' },
      percent: { kind: 'toggle', label: 'Show the percentage', default: true },
    },
  },
  labels: {
    name: 'Small labels',
    about: 'Short words on cards, project pages and articles.',
    preview: '/insights',
    fields: {
      service: small('Link to a service'),
      project: small('Link to a project'),
      projectTile: small('Link to a project on the Portfolio page'),
      article: small('Link to an article'),
      story: small('Link to an article on the Insights page'),
      all: { ...small('Filter that shows everything'), required: true },
      filter: small('Filter description, for screen readers'),
      by: small('Before the author’s name'),
      relatedArticles: small('Heading above related articles'),
      contents: { ...small('Heading above the list of contents'), help: 'For articles and long texts with two or more headings. Empty: no list.' },
      share: { ...small('Heading above the share links'), help: 'At the end of an article. Empty: no share links.' },
      copy: small('Copy the address of an article'),
      copied: small('Confirmation that it was copied'),
      client: small('Client'),
      industry: small('Industry'),
      overview: small('Project overview'),
      challenge: small('Challenge'),
      strategy: small('Strategy'),
      execution: small('Execution'),
      gallery: small('Gallery'),
      outcome: small('Outcome'),
      relatedProjects: small('Heading above related projects'),
      play: { ...small('Play a video'), required: true },
      pause: { ...small('Pause a video'), required: true },
    },
  },
  seo: {
    name: 'Search and sharing',
    about: 'Site name, default search description, sharing image and robots.txt.',
    preview: '/',
    fields: {
      siteName: { kind: 'text', label: 'Site name', max: 60, required: true },
      description: { kind: 'textarea', label: 'Default search description', max: 170, required: true },
      image: { kind: 'image', label: 'Default image for social sharing', help: 'For pages without a picture. JPG or PNG, best at 1200 × 630 pixels.' },
      robots: { kind: 'textarea', label: 'robots.txt', max: 3000, required: true, help: 'Rules for search engines. The sitemap address is added for you.' },
    },
  },
} as const satisfies Record<string, { name: string; about: string; preview: string; fields: Fields }>;
export type GlobalName = keyof typeof GLOBALS;
export type Globals = { [K in GlobalName]: Values<(typeof GLOBALS)[K]['fields']> };

export type PageContent = { seo: Seo; blocks: Block[] };
type Content = PageContent | Values<Fields>;

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export type DocumentRef =
  | { kind: 'page'; name: PageName }
  | { kind: 'global'; name: GlobalName }
  | { kind: 'service-page'; id: string }
  | { kind: 'record'; collection: CollectionName; id: string };

export function parseKey(key: string): DocumentRef | null {
  const [kind, name = '', ...rest] = key.split('/');
  if (rest.length) return null;
  if (kind === 'page' && Object.hasOwn(PAGES, name)) return { kind, name: name as PageName };
  if (kind === 'global' && Object.hasOwn(GLOBALS, name)) return { kind, name: name as GlobalName };
  if (!UUID.test(name)) return null;
  if (kind === 'service-page') return { kind, id: name };
  return isCollection(kind) ? { kind: 'record', collection: kind, id: name } : null;
}

// The fields of a document that is one plain form, or null for a page made of sections.
export const fieldsOf = (doc: DocumentRef): Fields | null =>
  doc.kind === 'global' ? GLOBALS[doc.name].fields : doc.kind === 'record' ? COLLECTIONS[doc.collection].fields : null;

export function cleanPage(input: unknown): PageContent {
  const source = (input && typeof input === 'object' ? input : {}) as { seo?: unknown; blocks?: unknown };
  return { seo: clean(SEO, source.seo), blocks: cleanBlocks(source.blocks) };
}

export function cleanDocument(key: string, input: unknown): Content | null {
  const doc = parseKey(key);
  if (!doc) return null;
  const fields = fieldsOf(doc);
  return fields ? clean(fields, input) : cleanPage(input);
}

// A rule that hides the whole site from every search engine is almost always a mistake.
export function blocksWholeSite(robots: string): boolean {
  let everyone = false;
  let inRules = false;
  let blocked = false;
  let allowed = false;
  for (const raw of robots.split('\n')) {
    const [name, ...rest] = raw.replace(/#.*/, '').split(':');
    const value = rest.join(':').trim();
    switch (name.trim().toLowerCase()) {
      case 'user-agent':
        if (inRules) everyone = false;
        inRules = false;
        if (value === '*') everyone = true;
        break;
      case 'disallow':
        inRules = true;
        if (everyone && /^\/?\*?$/.test(value) && value !== '') blocked = true;
        break;
      case 'allow':
        inRules = true;
        if (everyone && value === '/') allowed = true;
        break;
    }
  }
  return blocked && !allowed;
}

export type DocumentProblem = Problem & { block?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INTERNATIONAL = /^\+(\D*\d){8,15}\D*$/;

export function documentProblems(key: string, content: Content): DocumentProblem[] {
  const doc = parseKey(key);
  if (!doc) return [{ path: '', message: 'Unknown page.' }];
  const fields = fieldsOf(doc);
  if (!fields) {
    const page = content as PageContent;
    const list: DocumentProblem[] = [...blockProblems(page.blocks), ...problems(SEO, page.seo, 'seo')];
    if (!page.blocks.some(isShown)) list.push({ path: '', message: 'Show at least one section.' });
    return list;
  }
  const list: DocumentProblem[] = problems(fields, content);
  if (doc.kind === 'global' && doc.name === 'seo' && blocksWholeSite((content as Globals['seo']).robots)) {
    list.push({ path: 'robots', message: 'robots.txt: these rules would hide the whole site from search engines.' });
  }
  if (doc.kind === 'global' && doc.name === 'contact') {
    const c = content as Globals['contact'];
    if (c.email && !EMAIL.test(c.email)) list.push({ path: 'email', message: 'Email address: enter a valid address.' });
    for (const [path, name] of [['phone', 'Phone number'], ['whatsapp', 'WhatsApp number']] as const) {
      if (c[path] && !INTERNATIONAL.test(c[path])) list.push({ path, message: `${name}: start with + and the country code, for example +91.` });
    }
  }
  return list;
}
