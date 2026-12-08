import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/lib/access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: anyone,
    update: isStaff,
  },
  admin: {
    group: 'Settings',
    description:
      'Agency details, contact information, navigation, footer, legal pages and default SEO. Empty contact details are hidden on the website, never invented.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'agencyName', type: 'text', label: 'Agency name', defaultValue: 'GRAPHIX_', required: true },
            {
              name: 'tagline',
              type: 'text',
              label: 'Tagline',
              defaultValue: 'Premium Creative & Digital Marketing Agency',
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              label: 'Logo override (optional)',
              admin: { description: 'Leave empty to use the bundled Graphix_ logo. Upload an SVG or PNG to replace it.' },
            },
            {
              name: 'favicon',
              type: 'upload',
              relationTo: 'media',
              label: 'Favicon override (optional)',
              admin: { description: 'Square PNG, at least 512×512 px. Leave empty to use the bundled favicon.' },
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'email', label: 'Email address' },
            { name: 'phone', type: 'text', label: 'Phone number' },
            {
              name: 'whatsappNumber',
              type: 'text',
              label: 'WhatsApp number',
              admin: { description: 'International format with country code, digits only, e.g. 447700900000. Controls the floating WhatsApp button.' },
            },
            {
              name: 'address',
              type: 'textarea',
              label: 'Office address',
              admin: { description: 'Enter only the verified postal address.' },
            },
            {
              name: 'googleMapsEmbedUrl',
              type: 'text',
              label: 'Google Maps embed URL',
              admin: {
                description:
                  'In Google Maps: Share → Embed a map → copy the src="…" URL from the iframe code. Only https://www.google.com/maps/embed URLs are accepted.',
              },
              validate: (value: unknown) => {
                if (!value) return true
                return String(value).startsWith('https://www.google.com/maps/embed')
                  ? true
                  : 'Use the embed URL from Google Maps (it starts with https://www.google.com/maps/embed).'
              },
            },
          ],
        },
        {
          label: 'Social & header',
          fields: [
            {
              name: 'socialLinks',
              type: 'array',
              label: 'Social media profiles',
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  label: 'Platform',
                  required: true,
                  options: [
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'YouTube', value: 'youtube' },
                    { label: 'X', value: 'x' },
                    { label: 'TikTok', value: 'tiktok' },
                    { label: 'Behance', value: 'behance' },
                    { label: 'Dribbble', value: 'dribbble' },
                  ],
                },
                { name: 'url', type: 'text', label: 'Profile URL', required: true },
              ],
            },
            { name: 'headerCtaLabel', type: 'text', label: 'Header CTA label', defaultValue: 'Contact us' },
            { name: 'headerCtaUrl', type: 'text', label: 'Header CTA link', defaultValue: '/contact' },
          ],
        },
        {
          label: 'Footer & legal',
          fields: [
            {
              name: 'footerDescription',
              type: 'textarea',
              label: 'Footer description',
              defaultValue: 'A creative and digital marketing agency building brands, campaigns and websites that perform.',
            },
            { name: 'copyrightText', type: 'text', label: 'Copyright text', defaultValue: 'GRAPHIX_. All rights reserved.' },
            {
              name: 'privacyPolicy',
              type: 'richText',
              label: 'Privacy Policy',
              admin: { description: 'Must be reviewed by your legal adviser before publishing.' },
            },
            {
              name: 'termsAndConditions',
              type: 'richText',
              label: 'Terms and Conditions',
              admin: { description: 'Must be reviewed by your legal adviser before publishing.' },
            },
          ],
        },
        {
          label: 'Default SEO',
          fields: [
            { name: 'defaultSeoTitle', type: 'text', label: 'Default SEO title', defaultValue: 'GRAPHIX_ — Creative & Digital Marketing Agency', maxLength: 70 },
            {
              name: 'defaultSeoDescription',
              type: 'textarea',
              label: 'Default meta description',
              defaultValue: 'GRAPHIX_ is a creative and digital marketing agency offering graphic design, branding, social media, PPC, SEO and website development.',
              maxLength: 170,
            },
            { name: 'defaultOgImage', type: 'upload', relationTo: 'media', label: 'Default Open Graph image', admin: { description: 'Recommended 1200×630 px.' } },
          ],
        },
      ],
    },
  ],
}
