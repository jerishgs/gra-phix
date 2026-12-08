import type { Metadata } from 'next'
import { getSiteSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'
import { LegalPage } from '@/components/sections/LegalPage'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return buildMetadata({ title: 'Terms and Conditions', description: 'The terms that apply when you use the GRAPHIX_ website and services.', path: '/terms', settings })
}

export default async function TermsPage() {
  const settings = await getSiteSettings()
  return <LegalPage title="Terms and Conditions" content={settings.termsAndConditions} />
}
