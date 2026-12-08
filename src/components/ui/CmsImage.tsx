import Image from 'next/image'
import type { Media } from '@/payload-types'
import { mediaUrl } from '@/lib/media'

type CmsImageProps = {
  media: Media | number | null | undefined
  size?: 'thumbnail' | 'card' | 'hero'
  /** Responsive sizes hint for next/image, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string
  className?: string
  priority?: boolean
  /** Overrides the CMS alt text when the image is purely decorative (use empty string). */
  alt?: string
}

/**
 * next/image only fetches remote hosts listed in next.config (Vercel Blob, or
 * NEXT_PUBLIC_MEDIA_HOSTNAME). Files served by this app itself (local development
 * without Blob) are rendered as-is, because the optimizer refuses localhost.
 */
function isOptimizable(src: string): boolean {
  try {
    const host = new URL(src, 'http://localhost').hostname
    if (host.endsWith('.public.blob.vercel-storage.com')) return true
    const extra = process.env.NEXT_PUBLIC_MEDIA_HOSTNAME
    return Boolean(extra) && host === extra
  } catch {
    return false
  }
}

/** Image from the Payload media library, optimised by next/image. Falls back to brand artwork. */
export function CmsImage({ media, size = 'card', sizes, className = '', priority = false, alt }: CmsImageProps) {
  const doc = media && typeof media === 'object' ? media : null
  const src = mediaUrl(doc, size)
  if (!doc || !src) return <BrandPlaceholder className={className} />
  return (
    <Image
      src={src}
      alt={alt ?? doc.alt ?? ''}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!isOptimizable(src)}
      className={`object-cover ${className}`}
    />
  )
}

/** Abstract, text-free brand fallback used when no image has been uploaded yet. */
export function BrandPlaceholder({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden bg-brand-black ${className}`}>
      <div className="grid-lines absolute inset-0 opacity-80" />
      <div className="absolute bottom-[18%] right-[14%] h-[38%] w-[38%] rounded-full bg-brand-red" />
      <div className="absolute left-[10%] top-[16%] h-[2px] w-[28%] bg-brand-white/60" />
    </div>
  )
}
