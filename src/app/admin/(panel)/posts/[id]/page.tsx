import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPostById } from '@/lib/content';
import { deletePostAction } from '@/app/admin/actions';
import PostForm from '../PostForm';
import ConfirmDelete from '@/components/admin/ConfirmDelete';

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await getPostById((await params).id);
  if (!post) notFound();
  return (
    <>
      <Link href="/admin/posts" className="text-sm font-semibold">← All insights</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Edit article</h1>
        <ConfirmDelete action={deletePostAction.bind(null, post.id)} message={`Delete "${post.title}"? This cannot be undone.`}>Delete</ConfirmDelete>
      </div>
      <div className="mt-8">
        <PostForm
          id={post.id}
          publicPath={post.published ? `/insights/${post.slug}` : undefined}
          values={{ slug: post.slug, title: post.title, category: post.category, excerpt: post.excerpt, body: post.body, published: post.published, publishedAt: post.publishedAt ?? '' }}
        />
      </div>
    </>
  );
}
