import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Start a project with GRAPHIX_. Send us a brief and we will reply to arrange a call.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Start a project.">
        Tell us about your business and what you need. We reply to every enquiry.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-16 px-5 py-24 md:grid-cols-12 md:px-8">
        <div className="md:col-span-4 space-y-6">
          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted">Email</h2>
            <a href={`mailto:${site.email}`} className="mt-2 block text-lg font-semibold hover:text-accent">{site.email}</a>
          </div>
        </div>
        <div className="md:col-span-8">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
