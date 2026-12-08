import type { Media } from '@/payload-types'

type SizeName = 'thumbnail' | 'card' | 'hero'

/** Best URL for a media document at a named size, falling back to the original file. */
export function mediaUrl(media: Media | null | undefined, size?: SizeName): string | null {
  if (!media) return null
  if (size) {
    const sized = media.sizes?.[size]
    if (sized?.url) return sized.url
  }
  return media.url ?? null
}

/** Pixel dimensions for next/image, from the chosen size or the original. */
export function mediaDimensions(media: Media, size?: SizeName): { width: number; height: number } {
  const sized = size ? media.sizes?.[size] : undefined
  return {
    width: sized?.width ?? media.width ?? 1600,
    height: sized?.height ?? media.height ?? 1000,
  }
}
