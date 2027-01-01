import type { Fields, Values } from './fields.ts';

// Services, projects and articles: one database row each. Field names match column names.

export const SEO = {
  title: { kind: 'text', label: 'Search title', max: 70, help: 'Shown in search results and the browser tab. Leave empty to use the page name and the site name.' },
  description: { kind: 'textarea', label: 'Search description', max: 170, help: 'One or two sentences for search results. Leave empty to use the page’s own summary.' },
  image: { kind: 'image', label: 'Image for social sharing', help: 'JPG or PNG, best at 1200 × 630 pixels. Leave empty to use the first picture on the page.' },
} as const satisfies Fields;
export type Seo = Values<typeof SEO>;

const seo = { kind: 'group', label: 'Search and sharing', of: SEO } as const;
const paragraphs = (label: string) => ({ kind: 'richtext', label, max: 5000 }) as const;
const slug = { kind: 'slug', label: 'Web address', required: true, help: 'The last part of the address. If you change it later, the old address keeps working.' } as const;

export const COLLECTIONS = {
  services: {
    name: 'Services',
    item: 'service',
    path: '/services',
    fields: {
      title: { kind: 'text', label: 'Name', max: 120, required: true },
      slug,
      summary: { kind: 'text', label: 'Short description', max: 200, required: true, help: 'Shown wherever services are listed.' },
      intro: { kind: 'textarea', label: 'Introduction', max: 1000, required: true, help: 'Starts off the page of a new service, and describes the service to search engines.' },
      capabilities: { kind: 'list', label: 'Capabilities on the Services page', item: 'Capability', max: 12, of: { title: { kind: 'text', label: 'Capability', max: 80, required: true } }, help: 'A short list of names. The service’s own page has its own, more detailed list.' },
      image: { kind: 'image', label: 'Image' },
      sort_order: { kind: 'number', label: 'Position in the list', min: 0, max: 999, help: 'Lower numbers come first.' },
    },
  },
  projects: {
    name: 'Portfolio',
    item: 'project',
    path: '/portfolio',
    fields: {
      title: { kind: 'text', label: 'Project name', max: 200, required: true },
      slug,
      category: { kind: 'text', label: 'Category', max: 60, required: true, suggest: ['Branding', 'Graphic Design', 'Websites', 'Digital Marketing'], help: 'Becomes a filter on the Portfolio page.' },
      client: { kind: 'text', label: 'Client', max: 150 },
      industry: { kind: 'text', label: 'Industry', max: 100 },
      project_date: { kind: 'date', label: 'Project date', help: 'Newer projects come first. The date itself is not shown.' },
      summary: { kind: 'textarea', label: 'Summary', max: 300, required: true },
      cover: { kind: 'image', label: 'Main image', help: 'Fills the top of the project’s page. A wide picture, at least 1920 pixels across, suits it best.' },
      video: { kind: 'video', label: 'Preview video', help: 'Plays silently instead of the main image where the project fills the screen. The image is shown until it loads.' },
      overview: paragraphs('Overview'),
      challenge: paragraphs('Challenge'),
      strategy: paragraphs('Strategy'),
      execution: paragraphs('Execution'),
      gallery: { kind: 'list', label: 'Gallery', item: 'Image', max: 30, of: { image: { kind: 'image', label: 'Image', required: true } }, help: 'Wide and upright pictures arrange themselves in rows, in this order.' },
      outcome: paragraphs('Outcome'),
      seo,
      featured: { kind: 'toggle', label: 'Featured', help: 'Featured projects come first in project showcases.' },
    },
  },
  posts: {
    name: 'Insights',
    item: 'article',
    path: '/insights',
    fields: {
      title: { kind: 'text', label: 'Title', max: 200, required: true },
      slug,
      category: { kind: 'text', label: 'Category', max: 60, required: true, suggest: ['Design', 'Branding', 'SEO', 'Marketing', 'Technology'], help: 'Becomes a filter on the Insights page.' },
      author: { kind: 'text', label: 'Author', max: 100, help: 'Leave empty to use the site name.' },
      published_at: { kind: 'date', label: 'Publication date', required: true, help: 'A date in the future keeps the article hidden until that day.' },
      excerpt: { kind: 'textarea', label: 'Summary', max: 300, required: true },
      cover: { kind: 'image', label: 'Main image', help: 'Shown large at the top of the article and in lists. A wide picture, at least 1920 pixels across, suits it best.' },
      body: { kind: 'richtext', label: 'Article', required: true, help: 'With two or more headings the article gets a list of contents.' },
      seo,
    },
  },
} as const satisfies Record<string, { name: string; item: string; path: string; fields: Fields }>;

export type CollectionName = keyof typeof COLLECTIONS;
export type RecordOf<C extends CollectionName> = Values<(typeof COLLECTIONS)[C]['fields']> & { id: string; published: boolean; updated_at: string };
export type Service = RecordOf<'services'>;
export type Project = RecordOf<'projects'>;
export type Post = RecordOf<'posts'>;

export const isCollection = (name: string): name is CollectionName => Object.hasOwn(COLLECTIONS, name);
