import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { site } from '@/content/site';
import { publicPost, publicPosts } from '@/lib/content';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await publicPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/insights/${post.slug}` },
    openGraph: { type: 'article', title: post.title, description: post.excerpt, publishedTime: post.publishedAt ?? undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await publicPost((await params).slug);
  if (!post) notFound();
  const posts = await publicPosts();
  const related = posts.filter((p) => p.slug !== post.slug && p.category === post.category).slice(0, 2);
  const date = new Date(post.publishedAt ?? Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <article className="mx-auto max-w-3xl px-5 py-20 md:px-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          author: { '@type': 'Organization', name: site.name },
          publisher: { '@type': 'Organization', name: site.name, url: site.url },
          mainEntityOfPage: `${site.url}/insights/${post.slug}`,
        }}
      />
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted">
        <Link href="/insights" className="hover:text-accent">Insights</Link> / <span>{post.category}</span>
      </nav>
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{post.category}</p>
      <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
      <p className="mt-4 text-sm text-muted">By GRAPHIX_ · <time dateTime={post.publishedAt ?? undefined}>{date}</time></p>
      <div className="mt-12 space-y-6 text-lg leading-relaxed text-ink/85">
        {post.body.split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
      </div>
      {related.length > 0 && (
        <aside className="mt-20 border-t border-black/10 pt-10">
          <h2 className="mb-6 font-display text-xl font-bold">Related articles</h2>
          <ul className="space-y-4">
            {related.map((p) => (
              <li key={p.slug}><Link href={`/insights/${p.slug}`} className="font-semibold hover:text-accent">{p.title}</Link></li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
