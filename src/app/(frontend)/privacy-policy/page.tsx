import type { Metadata } from 'next'
import { LegalPage } from '@/components/sections/LegalPage'
import { getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return buildMetadata({ title: 'Privacy Policy', description: 'How GRAPHIX_ collects, uses and protects personal information.', path: '/privacy-policy', settings })
}

export default async function PrivacyPage() {
  const settings = await getSiteSettings()
  return <LegalPage title="Privacy Policy" content={settings.privacyPolicy} />
}
