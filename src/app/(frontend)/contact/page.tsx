import type { Metadata } from 'next'
import { Mail, MapPin, Phone } from 'lucide-react'
import { PageHero } from '@/components/ui/PageHero'
import { ContactForm } from '@/components/forms/ContactForm'
import { Reveal } from '@/components/animations/Reveal'
import { getPageContent, getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'
import { SERVICE_VALUES } from '@/lib/enquiry'
import { whatsappHref } from '@/lib/text'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return buildMetadata({
    title: 'Contact',
    description: 'Start a project or ask a question. Send an enquiry to GRAPHIX_ about design, branding, marketing or web development.',
    path: '/contact',
    settings,
  })
}

const SOCIAL: Record<string, string> = {
  instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn', youtube: 'YouTube', x: 'X', tiktok: 'TikTok', behance: 'Behance', dribbble: 'Dribbble',
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const params = await searchParams
  const requested = Array.isArray(params.service) ? params.service[0] : params.service
  const defaultService = requested && SERVICE_VALUES.includes(requested) ? requested : ''

  const [content, settings] = await Promise.all([getPageContent(), getSiteSettings()])
  const c = content.contact
  const whatsapp = whatsappHref(settings.whatsappNumber)
  const mapUrl = settings.googleMapsEmbedUrl && settings.googleMapsEmbedUrl.startsWith('https://www.google.com/maps/embed')
    ? settings.googleMapsEmbedUrl
    : null

  return (
    <>
      <PageHero eyebrow="Contact" title={c.contactHeadline || "Let's Connect."} intro={c.contactIntro} crumbs={[{ name: 'Contact' }]} visual={null} />

      <section aria-labelledby="contact-details" className="py-20 md:py-28">
        <div className="container-page grid gap-20 lg:grid-cols-12">
          {/* Contact information (only fields the agency has supplied are shown) */}
          <div className="lg:col-span-4">
            <h2 id="contact-details" className="t-eyebrow text-brand-red">Contact details</h2>
            <ul className="mt-8 grid gap-8">
              {settings.email && (
                <li className="flex gap-4">
                  <Mail aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand-red" />
                  <div>
                    <p className="t-small text-brand-white/55">Email</p>
                    <a href={`mailto:${settings.email}`} className="link-underline break-all text-lg hover:text-brand-red">{settings.email}</a>
                  </div>
                </li>
              )}
              {settings.phone && (
                <li className="flex gap-4">
                  <Phone aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand-red" />
                  <div>
                    <p className="t-small text-brand-white/55">Phone</p>
                    <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="link-underline text-lg hover:text-brand-red">{settings.phone}</a>
                  </div>
                </li>
              )}
              {whatsapp && (
                <li className="flex gap-4">
                  <span aria-hidden className="mt-2 h-3 w-3 shrink-0 bg-brand-red" />
                  <div>
                    <p className="t-small text-brand-white/55">WhatsApp</p>
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="link-underline text-lg hover:text-brand-red">
                      Message us on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </li>
              )}
              {settings.address && (
                <li className="flex gap-4">
                  <MapPin aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand-red" />
                  <div>
                    <p className="t-small text-brand-white/55">Office</p>
                    <address className="whitespace-pre-line not-italic text-lg">{settings.address}</address>
                  </div>
                </li>
              )}
            </ul>

            {settings.socialLinks && settings.socialLinks.length > 0 && (
              <div className="mt-12 border-t border-brand-white/15 pt-8">
                <h3 className="t-eyebrow text-brand-white/60">Follow us</h3>
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                  {settings.socialLinks.map((s, i) => (
                    <li key={`${s.platform}-${i}`}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline font-medium hover:text-brand-red">
                        {SOCIAL[s.platform] ?? s.platform}<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Enquiry form */}
          <div className="relative lg:col-span-7 lg:col-start-6">
            <Reveal>
              <h2 className="t-h2">{c.formHeading || 'Tell us about your project'}</h2>
              {c.formNote && <p className="t-body mt-4 text-brand-white/65">{c.formNote}</p>}
            </Reveal>
            <div className="mt-12">
              <ContactForm defaultService={defaultService} />
            </div>
          </div>
        </div>
      </section>

      {mapUrl && (
        <section aria-label="Office location" className="border-t border-brand-white/10">
          <iframe
            src={mapUrl}
            title="Map showing the GRAPHIX_ office location"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[420px] w-full grayscale contrast-125 md:h-[520px]"
            allowFullScreen
          />
        </section>
      )}
    </>
  )
}
