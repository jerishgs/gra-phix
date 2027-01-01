import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SITE_URL } from '@/lib/seo';
import './globals.css';
import './scenes.css';

// Manrope as one family of two files: the first is loaded with every page, the second only when
// a page uses one of its signs, such as the rupee sign.
const manrope = localFont({
  src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--font-manrope',
  declarations: [
    { prop: 'font-family', value: 'manrope' },
    { prop: 'unicode-range', value: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' },
  ],
});
const manropeMore = localFont({
  src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2',
  weight: '200 800',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-manrope-more',
  declarations: [
    { prop: 'font-family', value: 'manrope' },
    { prop: 'unicode-range', value: 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF' },
  ],
});

// Root layout: the HTML document only. The public site and the admin each add their own shell.
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), icons: { icon: '/favicon.svg' } };

export const viewport: Viewport = { themeColor: '#0b0b0b', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The loading screen puts its state here before React starts. The attribute makes a new page
    // start at its top at once; only links within a page scroll smoothly.
    <html lang="en" data-scroll-behavior="smooth" className={`${manrope.variable} ${manropeMore.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
