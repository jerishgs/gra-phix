// What can be uploaded, checked in the browser first and again on the server.
export const MEDIA_TYPES: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/svg+xml': 'svg',
  'video/mp4': 'mp4', 'video/webm': 'webm',
};
export type MediaKind = 'image' | 'video';
export const kindOf = (mime: string): MediaKind => (mime.startsWith('video/') ? 'video' : 'image');
export const typesOf = (kind?: MediaKind) => Object.keys(MEDIA_TYPES).filter((t) => !kind || kindOf(t) === kind);

const MAX_MB = { image: 15, video: 50 };

export function fileProblem(mime: string, bytes: number, kind?: MediaKind): string | null {
  if (!typesOf(kind).includes(mime)) {
    return kind === 'video' ? 'Use an MP4 or WebM video.' : kind === 'image' ? 'Use a JPG, PNG, WebP, AVIF, GIF or SVG image.' : 'Use a JPG, PNG, WebP, AVIF, GIF or SVG image, or an MP4 or WebM video.';
  }
  const max = MAX_MB[kindOf(mime)];
  return bytes > max * 1024 * 1024 ? `This file is too large. The limit for ${kindOf(mime)}s is ${max} MB.` : null;
}

export type MediaItem = { id: string; path: string; kind: MediaKind; name: string; alt: string; mime: string; size: number; width: number; height: number };
