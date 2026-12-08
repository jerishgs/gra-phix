import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { JsonLd } from '@/components/layout/JsonLd'
import { ArticleBody } from '@/components/ui/ArticleBody'
import { CmsImage } from '@/components/ui/CmsImage'
import { CtaBand } from '@/components/sections/CtaBand'
import { PostCard } from '@/components/cards/PostCard'
import { ShareButtons } from '@/components/share/ShareButtons'
import { Reveal } from '@/components/animations/Reveal'
import { getPostBySlug, getPublishedPosts, getSiteSettings } from '@/lib/cms'
import { absoluteUrl, articleJsonLd, postMetadata } from '@/lib/seo'
import { extractToc } from '@/lib/rich-text'
import { formatDate, formatReadingTime } from '@/lib/text'
import type { Post } from '@/payload-types'

type Params = { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const [post, settings] = await Promise.all([getPostBySlug(slug), getSiteSettings()])
  if (!post) return { title: 'Article not found', robots: { index: false } }
  return postMetadata(post, settings)
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const [post, settings] = await Promise.all([getPostBySlug(slug), getSiteSettings()])
  if (!post) notFound()

  const category = typeof post.category === 'object' && post.category ? post.category : null
  const author = typeof post.author === 'object' && post.author?.status === 'published' ? post.author : null
  const toc = extractToc(post.content)

  const published = await getPublishedPosts()
  const related: Post[] = published
    .filter((p) => p.id !== post.id)
    .sort((a, b) => Number(sameCategory(b, category?.id)) - Number(sameCategory(a, category?.id)))
    .slice(0, 3)

  const url = absoluteUrl(`/insights/${post.slug}`)

  return (
    <>
      <JsonLd data={articleJsonLd(post, settings)} />

      <header className="container-page pb-16 pt-40 md:pt-48">
        <Breadcrumbs items={[{ name: 'Insights', path: '/insights' }, { name: post.title }]} />
        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            {category && <p className="t-eyebrow text-brand-red">{category.name}</p>}
            <h1 className="t-h1 mt-5">{post.title}</h1>
            <p className="t-lead mt-8 max-w-3xl text-brand-white/75">{post.excerpt}</p>
          </div>
        </div>
        <dl className="t-small mt-12 flex flex-wrap gap-x-10 gap-y-3 border-y border-brand-white/15 py-6 text-brand-white/70">
          {author && (
            <div className="flex gap-2"><dt className="sr-only">Author</dt><dd className="font-semibold text-brand-white">{author.name}</dd></div>
          )}
          {post.publishedAt && (
            <div className="flex gap-2"><dt className="sr-only">Published</dt><dd><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time></dd></div>
          )}
          <div className="flex gap-2"><dt className="sr-only">Reading time</dt><dd>{formatReadingTime(post.readingTime)}</dd></div>
        </dl>
      </header>

      {post.featuredImage && (
        <div className="container-page mb-20">
          <div className="relative aspect-[16/9] overflow-hidden bg-brand-black">
            <CmsImage media={post.featuredImage} size="hero" sizes="(min-width: 1280px) 1280px, 100vw" priority />
          </div>
        </div>
      )}

      <div className="container-page grid gap-16 pb-24 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="Table of contents" className="lg:sticky lg:top-32">
            {toc.length > 0 && (
              <>
                <p className="t-eyebrow text-brand-white/60">In this article</p>
                <ol className="mt-5 space-y-3 border-l border-brand-white/15 pl-5">
                  {toc.map((item) => (
                    <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
                      <a href={`#${item.id}`} className="t-small text-brand-white/70 transition-colors hover:text-brand-red">{item.text}</a>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <div className="mt-10">
              <ShareButtons url={url} title={post.title} />
            </div>
          </nav>
        </aside>

        <Reveal className="lg:col-span-8 lg:col-start-5">
          {post.excerpt && <p className="t-lead mb-12 border-l-[3px] border-brand-red pl-6 text-brand-white/90">{post.excerpt}</p>}
          <ArticleBody data={post.content} />
          <div className="mt-16 border-t border-brand-white/15 pt-10 lg:hidden">
            <ShareButtons url={url} title={post.title} />
          </div>
        </Reveal>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-brand-white/10 py-28 md:py-36">
          <div className="container-page">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <h2 id="related-title" className="t-h2">Keep reading</h2>
              <Link href="/insights" className="link-underline inline-flex items-center gap-2 font-semibold">
                All insights <ArrowUpRight aria-hidden className="h-4 w-4 text-brand-red" />
              </Link>
            </div>
            <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand headline="Want this thinking applied to your brand?" label="Start a Project" href="/contact" />
    </>
  )
}

function sameCategory(p: Post, categoryId: number | string | undefined): boolean {
  if (!categoryId) return false
  return typeof p.category === 'object' && p.category?.id === categoryId
}
