// Site content. Edit here; every page reads from this file.
// Nothing here is a client testimonial, rating, address or statistic.
// Portfolio entries are added only once real, approved projects exist.

export const site = {
  name: 'GRAPHIX_',
  url: 'https://gra-phix.in',
  description:
    'GRAPHIX_ is a creative and digital marketing agency. We design brands, graphics, websites and campaigns that are built to be seen and to perform.',
  email: 'info@gra-phix.in',
  social: [] as { label: string; href: string }[],
  whatsapp: '', // international number without +, e.g. 919999999999 — set before launch
};

export type Service = {
  slug: string;
  title: string;
  summary: string;
  intro: string;
  sections: { heading: string; items: string[] }[];
};

export const services: Service[] = [
  {
    slug: 'graphic-design',
    title: 'Graphic Design',
    summary: 'Clear, confident visuals for print and digital.',
    intro:
      'Posters, brochures, presentations, packaging and campaign visuals, designed with a strong hierarchy and a point of view.',
    sections: [
      { heading: 'Design capabilities', items: ['Print collateral', 'Digital campaign visuals', 'Presentations', 'Packaging and labels', 'Editorial layouts'] },
    ],
  },
  {
    slug: 'social-media-management',
    title: 'Social Media Management',
    summary: 'Content and community management that stays on-brand.',
    intro:
      'We plan, create and publish content, and manage day-to-day activity across the platforms your audience uses.',
    sections: [
      { heading: 'Platforms', items: ['Instagram', 'Facebook', 'LinkedIn', 'YouTube', 'X'] },
      { heading: 'Content creation', items: ['Monthly content calendars', 'Static and short-form video design', 'Captions and hashtag strategy'] },
      { heading: 'Campaign strategy', items: ['Goal-based planning', 'Audience research', 'Monthly reporting and review'] },
    ],
  },
  {
    slug: 'ppc-advertising',
    title: 'PPC Advertising',
    summary: 'Paid campaigns managed for measurable results.',
    intro:
      'Search and social advertising set up, managed and optimised against the outcomes that matter to your business.',
    sections: [
      { heading: 'Advertising platforms', items: ['Google Ads', 'Meta Ads', 'LinkedIn Ads', 'YouTube Ads'] },
      { heading: 'Campaign management', items: ['Account structure', 'Keyword and audience research', 'Ad copy and creative testing'] },
      { heading: 'Conversion optimisation', items: ['Landing page review', 'Tracking setup', 'Budget reallocation based on data'] },
    ],
  },
  {
    slug: 'branding',
    title: 'Branding',
    summary: 'Identities that are distinctive and easy to apply.',
    intro:
      'Brand strategy, identity systems and guidelines that give your business a consistent, recognisable presence.',
    sections: [
      { heading: 'Brand identity', items: ['Positioning and tone of voice', 'Colour and typography systems', 'Logo design'] },
      { heading: 'Brand guidelines', items: ['Usage rules for logo and colour', 'Templates for everyday use', 'A shared reference for your team'] },
      { heading: 'Branding process', items: ['Discover', 'Strategise', 'Design', 'Deliver and support'] },
    ],
  },
  {
    slug: 'seo',
    title: 'SEO',
    summary: 'Search visibility built on technical health and useful content.',
    intro:
      'Technical, on-page, off-page and local SEO, with a content plan that answers what your customers are searching for.',
    sections: [
      { heading: 'Technical SEO', items: ['Crawlability and indexing', 'Site speed and Core Web Vitals', 'Structured data', 'Redirects and canonicals'] },
      { heading: 'On-page and off-page SEO', items: ['Titles, descriptions and headings', 'Internal linking', 'Quality link building'] },
      { heading: 'Local SEO and content', items: ['Google Business Profile', 'Local landing pages', 'Editorial content strategy'] },
    ],
  },
  {
    slug: 'website-development',
    title: 'Website Development',
    summary: 'Fast, accessible websites built to be found and to convert.',
    intro:
      'Business sites, corporate sites, e-commerce stores and custom web applications, built with modern, maintainable technology.',
    sections: [
      { heading: 'What we build', items: ['Business websites', 'Corporate websites', 'E-commerce websites', 'Custom web applications'] },
      { heading: 'Technologies', items: ['Next.js and React', 'TypeScript', 'Tailwind CSS', 'Responsive, accessible front ends'] },
    ],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

export type Post = {
  slug: string;
  title: string;
  category: 'Design' | 'Branding' | 'SEO' | 'Marketing' | 'Technology';
  date: string; // ISO yyyy-mm-dd
  excerpt: string;
  body: string[]; // paragraphs
};

export const posts: Post[] = [
  {
    slug: 'what-makes-a-brand-recognisable',
    title: 'What makes a brand recognisable at a glance',
    category: 'Branding',
    date: '2026-11-18',
    excerpt: 'Recognition comes from a few repeated choices, applied consistently. Here is where to start.',
    body: [
      'A recognisable brand is rarely the result of one clever logo. It comes from a small set of choices, such as a colour, a typeface, a way of cropping photos and a tone of voice, repeated every time the business shows up.',
      'Start by deciding on two or three non-negotiables: one primary colour, one headline typeface and a simple rule for imagery. Write them down. Everything else can flex around them.',
      'Consistency matters more than perfection. A simple system applied everywhere beats an elaborate one applied inconsistently.',
    ],
  },
  {
    slug: 'a-practical-seo-checklist',
    title: 'A practical SEO checklist for a small business website',
    category: 'SEO',
    date: '2026-11-04',
    excerpt: 'Five things to check before spending money on content or links.',
    body: [
      'Before writing more content, make sure search engines can reach and understand the pages you already have. Check that each important page is indexable, has a unique title and description, and appears in your sitemap.',
      'Next, check speed on a phone. Slow pages lose visitors before they read anything. Compress images, avoid loading unused scripts and use modern formats where you can.',
      'Finally, make sure every service or product has its own page with a clear heading, and link to it from related pages. Internal links help both visitors and search engines.',
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export type Project = {
  slug: string;
  title: string;
  category: 'Branding' | 'Graphic Design' | 'Websites' | 'Digital Marketing';
  client: string;
  date: string;
  summary: string;
  challenge: string;
  strategy: string;
  execution: string;
  outcome: string;
  featured: boolean;
};

// Add approved case studies here. Empty until real projects are ready to publish.
export const projects: Project[] = [];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
