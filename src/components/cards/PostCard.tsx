import Link from 'next/link'
import { CmsImage } from '@/components/ui/CmsImage'
import { formatDate, formatReadingTime } from '@/lib/text'
import type { Post } from '@/payload-types'

/** Article card: thumbnail, category, title, excerpt, author, date and reading time. */
export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  const category = typeof post.category === 'object' && post.category ? post.category.name : null
  // Relationships are returned regardless of status, so only show published authors.
  const author = typeof post.author === 'object' && post.author?.status === 'published' ? post.author.name : null
  return (
    <article className="group flex h-full flex-col">
      <Link href={`/insights/${post.slug}`} className="block">
        <div className={`relative overflow-hidden bg-brand-black ${featured ? 'aspect-[16/9]' : 'aspect-[3/2]'}`}>
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
            <CmsImage media={post.featuredImage} size="card" sizes={featured ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 768px) 33vw, 100vw'} />
          </div>
        </div>
        <div className="mt-6">
          <p className="t-eyebrow flex flex-wrap gap-x-3 text-brand-red">
            {category && <span>{category}</span>}
            {post.publishedAt && <span className="text-brand-white/50">{formatDate(post.publishedAt)}</span>}
          </p>
          <h3 className={`mt-3 font-display font-bold leading-tight transition-colors duration-300 group-hover:text-brand-red ${featured ? 'text-3xl md:text-4xl' : 'text-2xl'}`}>
            {post.title}
          </h3>
          <p className="t-body mt-3 text-brand-white/65">{post.excerpt}</p>
          <p className="t-small mt-4 flex flex-wrap gap-x-4 text-brand-white/55">
            {author && <span>By {author}</span>}
            <span>{formatReadingTime(post.readingTime)}</span>
          </p>
        </div>
      </Link>
    </article>
  )
}
