import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import Reveal from '@/components/Reveal';

export const metadata: Metadata = {
  title: 'About',
  description: 'GRAPHIX_ is a creative and digital marketing agency. Learn who we are, what we believe and how we work.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="We make brands that are seen, remembered and chosen.">
        GRAPHIX_ brings design, content and digital marketing together, so that every piece of work supports the same goal.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:grid-cols-2 md:px-8">
        <Reveal>
          <h2 className="font-display text-3xl font-bold md:text-4xl">Who we are</h2>
        </Reveal>
        <Reveal className="space-y-5 text-lg leading-relaxed text-muted">
          <p>GRAPHIX_ is a creative and digital marketing agency. We work with businesses that want their brand to look considered and to produce results, not just to look good on a mood board.</p>
          <p>Our team covers graphic design, branding, social media, paid advertising, SEO and web development, so you have one partner who understands the whole picture.</p>
        </Reveal>
      </section>
      <section className="bg-mist py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-8">
          <Reveal>
            <h2 className="font-display text-2xl font-bold">Mission</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">To give every client work that is distinctive, clearly strategic and measurable.</p>
          </Reveal>
          <Reveal>
            <h2 className="font-display text-2xl font-bold">Vision</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">To be the agency businesses trust when they want their brand and their marketing to work together.</p>
          </Reveal>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <h2 className="mb-12 font-display text-3xl font-bold md:text-4xl">How we work</h2>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">
          We start by understanding your business, then set goals, then design and build, then launch and refine. You see progress at each stage and have a clear say in every decision.
        </p>
      </section>
      <CtaBand />
    </>
  );
}
