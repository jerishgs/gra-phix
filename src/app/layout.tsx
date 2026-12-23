import type { Metadata, Viewport } from 'next';
import { SITE_URL } from '@/lib/seo';
import './globals.css';

// Root layout: the HTML document only. The public site and the admin each add their own shell.
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), icons: { icon: '/favicon.svg' } };

export const viewport: Viewport = { themeColor: '#0b0b0b' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
