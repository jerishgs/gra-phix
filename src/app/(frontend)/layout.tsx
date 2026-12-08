import type { Metadata } from 'next'
import '@fontsource-variable/sora/index.css'
import '@fontsource-variable/inter/index.css'
import './globals.css'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { LoadingScreen } from '@/components/layout/LoadingScreen'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { JsonLd } from '@/components/layout/JsonLd'
import { ScrollProgress } from '@/components/animations/ScrollProgress'
import { MotionProvider } from '@/components/animations/MotionProvider'
import { getPublishedServices, getSiteSettings, asMedia } from '@/lib/cms'
import { mediaUrl } from '@/lib/media'
import { organizationJsonLd, professionalServiceJsonLd, siteUrl, websiteJsonLd, SITE_NAME } from '@/lib/seo'
import { whatsappHref } from '@/lib/text'

// Content changes in the CMS must show immediately, so pages render per request.
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const title = settings.defaultSeoTitle || `${SITE_NAME} — Creative & Digital Marketing Agency`
  const description = settings.defaultSeoDescription || undefined
  const ogImage = mediaUrl(asMedia(settings.defaultOgImage)) ?? '/logo/graphix-logo-wordmark.svg'
  const customFavicon = mediaUrl(asMedia(settings.favicon))
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    icons: {
      icon: [{ url: customFavicon ?? '/icon.png', type: 'image/png', sizes: '512x512' }],
      apple: [{ url: customFavicon ?? '/apple-icon.png', sizes: '180x180' }],
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title,
      description,
      url: siteUrl(),
      locale: 'en_GB',
      images: [{ url: ogImage, alt: SITE_NAME }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
    alternates: { canonical: siteUrl() },
    formatDetection: { email: false, address: false, telephone: false },
  }
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSiteSettings(), getPublishedServices()])
  const logoSrc = mediaUrl(asMedia(settings.logo)) ?? undefined
  const navServices = services.map((s) => ({ title: s.title, slug: s.slug }))
  const professional = professionalServiceJsonLd(settings)

  return (
    <html lang="en-GB" className="bg-brand-black">
      <body className="bg-brand-black text-brand-white antialiased">
        <a
          href="#main"
          className="sr-only z-[90] bg-brand-red px-4 py-3 text-brand-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <MotionProvider>
          <LoadingScreen src={logoSrc} />
          <ScrollProgress />
          <Header
            services={navServices}
            ctaLabel={settings.headerCtaLabel || 'Contact us'}
            ctaUrl={settings.headerCtaUrl || '/contact'}
            logoSrc={logoSrc}
          />
          <main id="main" className="min-h-screen">
            {children}
          </main>
          <Footer settings={settings} services={navServices} logoSrc={logoSrc} />
          <WhatsAppButton href={whatsappHref(settings.whatsappNumber)} />
        </MotionProvider>
        <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(settings), ...(professional ? [professional] : [])]} />
      </body>
    </html>
  )
}
