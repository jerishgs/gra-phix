import { PageHero } from '@/components/ui/PageHero'
import { RichContent } from '@/components/ui/ArticleBody'

/** Shared layout for legal documents managed in Site Settings. */
export function LegalPage({ title, content }: { title: string; content: unknown }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} crumbs={[{ name: title }]} visual={null} />
      <section className="bg-brand-white py-24 text-brand-black md:py-32">
        <div className="container-page max-w-3xl">
          {content ? (
            <RichContent data={content} className="prose-legal" />
          ) : (
            <p className="t-lead text-brand-black/75">
              This document has not been published yet. Please contact us for a copy.
            </p>
          )}
        </div>
      </section>
    </>
  )
}
