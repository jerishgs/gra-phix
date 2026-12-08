import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/lib/access'

const stepsField = (label: string) => ({
  name: 'steps',
  type: 'array' as const,
  label,
  fields: [
    { name: 'number', type: 'text' as const, label: 'Number', required: true },
    { name: 'title', type: 'text' as const, label: 'Title', required: true },
    { name: 'text', type: 'textarea' as const, label: 'Description', maxLength: 240 },
  ],
})

export const PageContent: GlobalConfig = {
  slug: 'page-content',
  label: 'Page Content',
  access: {
    read: anyone,
    update: isStaff,
  },
  admin: {
    group: 'Website',
    description: 'Headlines and introductions for the About, Services, Work, Insights and Contact pages.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'about',
          label: 'About',
          fields: [
            { name: 'heroHeadline', type: 'text', label: 'Hero headline', required: true },
            { name: 'heroIntro', type: 'textarea', label: 'Hero introduction', maxLength: 400 },
            { name: 'whoHeading', type: 'text', label: 'Who we are heading' },
            { name: 'whoText', type: 'textarea', label: 'Who we are', maxLength: 1200 },
            { name: 'missionHeading', type: 'text', label: 'Mission heading', defaultValue: 'Our Mission' },
            { name: 'missionText', type: 'textarea', label: 'Mission', maxLength: 600 },
            { name: 'visionHeading', type: 'text', label: 'Vision heading', defaultValue: 'Our Vision' },
            { name: 'visionText', type: 'textarea', label: 'Vision', maxLength: 600 },
            { name: 'expertiseHeading', type: 'text', label: 'Expertise heading', defaultValue: 'Our Expertise' },
            {
              name: 'expertise',
              type: 'array',
              label: 'Expertise areas',
              fields: [
                { name: 'title', type: 'text', label: 'Area', required: true },
                { name: 'text', type: 'textarea', label: 'Description', maxLength: 300 },
              ],
            },
            { name: 'teamHeading', type: 'text', label: 'Team heading', defaultValue: 'The People' },
            { name: 'approachHeading', type: 'text', label: 'Approach heading', defaultValue: 'How We Work With Clients' },
            { name: 'approachIntro', type: 'textarea', label: 'Approach introduction', maxLength: 400 },
            { name: 'ctaHeadline', type: 'text', label: 'Closing headline', defaultValue: "Let's Start a Project." },
          ],
        },
        {
          name: 'services',
          label: 'Services',
          fields: [
            { name: 'heroHeadline', type: 'text', label: 'Hero headline', defaultValue: 'Services built around how your business grows.' },
            { name: 'heroIntro', type: 'textarea', label: 'Hero introduction', maxLength: 400 },
            { name: 'overviewHeading', type: 'text', label: 'Overview heading', defaultValue: 'Six disciplines, one connected team' },
            { name: 'capabilitiesHeading', type: 'text', label: 'Capabilities heading', defaultValue: 'Our capabilities' },
            { name: 'whyHeading', type: 'text', label: 'Why choose heading', defaultValue: 'Why choose Graphix_' },
            {
              name: 'whyPoints',
              type: 'array',
              label: 'Reasons',
              fields: [
                { name: 'title', type: 'text', label: 'Title', required: true },
                { name: 'text', type: 'textarea', label: 'Description', maxLength: 240 },
              ],
            },
            { name: 'processHeading', type: 'text', label: 'Process heading', defaultValue: 'Our working process' },
            stepsField('Process steps'),
            { name: 'ctaHeadline', type: 'text', label: 'Closing headline', defaultValue: "Let's Create Something That Moves Your Business Forward." },
          ],
        },
        {
          name: 'workInsights',
          label: 'Work & Insights',
          fields: [
            { name: 'portfolioHeadline', type: 'text', label: 'Work page headline', defaultValue: 'Work that connects ideas with results.' },
            { name: 'portfolioIntro', type: 'textarea', label: 'Work page introduction', maxLength: 400 },
            { name: 'insightsHeadline', type: 'text', label: 'Insights headline', defaultValue: 'Insights, Ideas & Creative Thinking' },
            { name: 'insightsIntro', type: 'textarea', label: 'Insights introduction', maxLength: 400 },
          ],
        },
        {
          name: 'contact',
          label: 'Contact',
          fields: [
            { name: 'contactHeadline', type: 'text', label: 'Hero headline', defaultValue: "Let's Connect." },
            { name: 'contactIntro', type: 'textarea', label: 'Hero introduction', maxLength: 400 },
            { name: 'formHeading', type: 'text', label: 'Form heading', defaultValue: 'Tell us about your project' },
            { name: 'formNote', type: 'textarea', label: 'Note above the form', maxLength: 300 },
          ],
        },
      ],
    },
  ],
}
