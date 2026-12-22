import type { Metadata, Viewport } from 'next';
import { site } from '@/content/site';
import './globals.css';

// Root layout: the HTML document only. The public site and the admin each add their own shell.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'GRAPHIX_ | Creative & Digital Marketing Agency', template: '%s | GRAPHIX_' },
  description: site.description,
  icons: { icon: '/favicon.svg' },
  openGraph: { siteName: site.name, type: 'website', locale: 'en_IN', url: site.url },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#0b0b0b', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
