// Non-editable site identity. Editable copy (services, posts, projects, enquiries) lives in the database.
export const site = {
  name: 'GRAPHIX_',
  url: 'https://gra-phix.in',
  description:
    'GRAPHIX_ is a creative and digital marketing agency. We design brands, graphics, websites and campaigns that are built to be seen and to perform.',
  email: 'info@gra-phix.in',
  // Add these in src/content/site.ts when they are ready to publish.
  social: [] as { label: string; href: string }[],
  whatsapp: '', // international number without +, e.g. 919999999999
};

export const PROJECT_CATEGORIES = ['Branding', 'Graphic Design', 'Websites', 'Digital Marketing'] as const;
export const POST_CATEGORIES = ['Design', 'Branding', 'SEO', 'Marketing', 'Technology'] as const;

// Footer links. Kept in code so the footer never needs a database call.
export const serviceLinks = [
  { slug: 'graphic-design', title: 'Graphic Design' },
  { slug: 'social-media-management', title: 'Social Media Management' },
  { slug: 'ppc-advertising', title: 'PPC Advertising' },
  { slug: 'branding', title: 'Branding' },
  { slug: 'seo', title: 'SEO' },
  { slug: 'website-development', title: 'Website Development' },
];
