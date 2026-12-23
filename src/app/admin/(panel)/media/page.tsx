import type { Metadata } from 'next';
import MediaManager from '@/components/admin/MediaManager';
import { requireAdmin } from '@/lib/auth';
import { mediaBase } from '@/lib/media-url';

export const metadata: Metadata = { title: 'Media' };

export default async function MediaPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-3xl font-bold">Media</h1>
      <p className="mt-2 mb-8 text-muted">Images up to 15 MB and videos up to 50 MB. Images are resized for each screen automatically.</p>
      <MediaManager base={mediaBase()} />
    </>
  );
}
