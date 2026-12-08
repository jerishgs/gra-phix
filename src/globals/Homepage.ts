import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/lib/access'
import { seoGroup } from '@/fields/shared'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  access: {
    read: anyone,
    update: isStaff,
  },
  admin: {
    group: 'Website',
    description: 'Every editable line on the homepage. Services and testimonials are managed in their own sections of the dashboard.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'heroHeadline', type: 'text', label: 'Headline', required: true, admin: { description: 'Use *asterisks* around a word to show it in red. Example: We build brands that *grow*.' } },
            { name: 'heroDescription', type: 'textarea', label: 'Introduction', required: true, maxLength: 300 },
            {
              name: 'heroPrimaryCta',
              type: 'group',
              label: 'Primary button',
              fields: [
                { name: 'label', type: 'text', label: 'Label', defaultValue: 'Explore Our Work' },
                { name: 'url', type: 'text', label: 'Link', defaultValue: '/portfolio' },
              ],
            },
            {
              name: 'heroSecondaryCta',
              type: 'group',
              label: 'Secondary button',
              fields: [
                { name: 'label', type: 'text', label: 'Label', defaultValue: 'Start a Project' },
                { name: 'url', type: 'text', label: 'Link', defaultValue: '/contact' },
              ],
            },
          ],
        },
        {
          label: 'Introduction',
          fields: [
            { name: 'introHeading', type: 'text', label: 'Section heading' },
            { name: 'introBody', type: 'textarea', label: 'Body text', maxLength: 800 },
            {
              name: 'introPoints',
              type: 'array',
              label: 'Key points',
              admin: { description: 'Short pillars shown beside the introduction (for example "Strategy first").' },
              fields: [
                { name: 'title', type: 'text', label: 'Title', required: true },
                { name: 'text', type: 'textarea', label: 'Text', maxLength: 240 },
              ],
            },
          ],
        },
        {
          label: 'Services & projects',
          fields: [
            { name: 'servicesHeading', type: 'text', label: 'Services heading', defaultValue: 'What we do' },
            { name: 'servicesIntro', type: 'textarea', label: 'Services intro', maxLength: 300 },
            { name: 'projectsHeading', type: 'text', label: 'Projects heading', defaultValue: 'Selected work' },
            {
              name: 'featuredProjects',
              type: 'relationship',
              label: 'Featured projects (optional)',
              relationTo: 'projects',
              hasMany: true,
              admin: { description: 'Choose the projects to show, in order. If empty, projects marked "Featured" are shown.' },
            },
          ],
        },
        {
          label: 'Why & approach',
          fields: [
            { name: 'whyHeading', type: 'text', label: 'Why Graphix_ heading', defaultValue: 'Why Graphix_' },
            {
              name: 'whyPoints',
              type: 'array',
              label: 'Advantages',
              fields: [
                { name: 'title', type: 'text', label: 'Title', required: true },
                { name: 'text', type: 'textarea', label: 'Description', maxLength: 240 },
              ],
            },
            { name: 'approachHeading', type: 'text', label: 'Approach heading', defaultValue: 'Our approach' },
            {
              name: 'approachSteps',
              type: 'array',
              label: 'Approach steps',
              admin: { description: 'Exactly four steps are displayed best: Discover, Strategize, Create, Grow.' },
              fields: [
                { name: 'number', type: 'text', label: 'Number', required: true, admin: { description: 'For example 01' } },
                { name: 'title', type: 'text', label: 'Title', required: true },
                { name: 'text', type: 'textarea', label: 'Description', maxLength: 240 },
              ],
            },
          ],
        },
        {
          label: 'Testimonials & CTA',
          fields: [
            { name: 'testimonialsHeading', type: 'text', label: 'Testimonials heading', defaultValue: 'Client voices' },
            { name: 'ctaHeadline', type: 'text', label: 'Closing headline', defaultValue: "Let's Create Something That Moves Your Business Forward." },
            { name: 'ctaButtonLabel', type: 'text', label: 'Closing button label', defaultValue: 'Start a Project' },
            { name: 'ctaButtonUrl', type: 'text', label: 'Closing button link', defaultValue: '/contact' },
          ],
        },
        {
          label: 'SEO',
          fields: [seoGroup],
        },
      ],
    },
  ],
}
