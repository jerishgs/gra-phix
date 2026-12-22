import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import PostForm from '../PostForm';

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/posts" className="text-sm font-semibold">← All insights</Link>
      <h1 className="mt-4 font-display text-3xl font-bold">New article</h1>
      <div className="mt-8">
        <PostForm id={null} values={{ slug: '', title: '', category: '', excerpt: '', body: '', published: false, publishedAt: '' }} />
      </div>
    </>
  );
}
