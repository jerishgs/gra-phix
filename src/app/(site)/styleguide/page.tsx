import type { Metadata } from 'next';
import Link from 'next/link';
import Reveal from '@/components/Reveal';

// Internal check page for the design system. Not linked anywhere and removed before release.
export const metadata: Metadata = {
  title: 'Style guide',
  robots: { index: false, follow: false },
};

const swatches = [
  { name: 'Ink', token: 'ink', hex: '#0B0B0B', dark: true },
  { name: 'Charcoal', token: 'ink-2', hex: '#171717', dark: true },
  { name: 'Brand red', token: 'accent', hex: '#F30007', dark: true },
  { name: 'White', token: 'white', hex: '#FFFFFF', dark: false },
  { name: 'Mist', token: 'mist', hex: '#F5F5F5', dark: false },
  { name: 'Muted grey', token: 'muted', hex: '#777777', dark: true },
];

export default function StyleGuidePage() {
  return (
    <div>
      <section className="fold bg-ink text-white">
        <div className="container-page">
          <p className="t-eyebrow">Design system</p>
          <h1 className="t-display mt-6">Ideas that move brands forward.</h1>
          <p className="t-lead mt-8 max-w-2xl text-white/70">
            One typeface, one fluid type scale, a fixed colour set and shared motion values.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <h2 className="t-h2">Colour</h2>
          <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
            {swatches.map((s) => (
              <li
                key={s.token}
                className={`flex aspect-[4/3] flex-col justify-end rounded-2xl p-5 ${s.dark ? 'text-white' : 'text-ink'}`}
                style={{ backgroundColor: s.hex, boxShadow: s.hex === '#FFFFFF' ? 'inset 0 0 0 1px rgb(11 11 11 / 0.1)' : undefined }}
              >
                <span className="font-semibold">{s.name}</span>
                <span className="text-sm opacity-70">{s.hex}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-mist">
        <div className="container-page space-y-12">
          <h2 className="t-h2">Type scale</h2>
          <div>
            <p className="t-eyebrow">Eyebrow</p>
            <p className="mt-2 text-sm text-muted">Used above headings, small caps, brand red.</p>
          </div>
          <div>
            <p className="t-display">Display headline</p>
            <p className="mt-2 text-sm text-muted">Hero and final statements only.</p>
          </div>
          <div>
            <p className="t-h2">Section heading</p>
            <p className="mt-2 text-sm text-muted">One per section.</p>
          </div>
          <div>
            <p className="t-h3">Card or sub-heading</p>
            <p className="mt-2 text-sm text-muted">Titles inside a section.</p>
          </div>
          <div>
            <p className="t-lead max-w-2xl">Lead paragraph. Used under headings to introduce a section.</p>
          </div>
          <div className="max-w-2xl">
            <p>
              Body text. Manrope at 16 pixels with a 1.6 line height. Long paragraphs stay under about 70 characters
              per line so they are easy to read on every screen size.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <h2 className="t-h2">Buttons and links</h2>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/contact" className="rounded-full bg-accent px-7 py-4 font-semibold text-white transition-transform hover:-translate-y-0.5">
              Start a Project
            </Link>
            <Link href="/portfolio" className="rounded-full border border-ink px-7 py-4 font-semibold transition-colors hover:bg-ink hover:text-white">
              Explore Our Work
            </Link>
            <Link href="/services" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
              Text link
            </Link>
          </div>
        </div>
      </section>

      <section className="fold bg-ink-2 text-white">
        <div className="container-page">
          <p className="t-eyebrow">Fold</p>
          <h2 className="t-h2 mt-6 max-w-3xl">A full-height storytelling section.</h2>
          <p className="t-lead mt-8 max-w-xl text-white/70">
            Folds use at least the full viewport height (100svh on mobile browsers) and centre their content. Content
            that is taller than the viewport makes the fold grow, so nothing is cut off.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <h2 className="t-h2">Motion</h2>
          <p className="t-lead mt-6 max-w-2xl">
            Motion is subtle and used sparingly. Durations are 200 ms for hover feedback, 600 ms for reveals, and
            1000 ms for large transitions. All motion is removed when the visitor prefers reduced motion.
          </p>
          <Reveal className="mt-12 rounded-2xl bg-mist p-10">
            <p className="font-semibold">Reveal on scroll</p>
            <p className="mt-2 text-muted">This card fades and rises into view as you scroll to it.</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
