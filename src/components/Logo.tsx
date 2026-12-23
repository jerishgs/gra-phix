import Image from 'next/image';
import type { ImageValue } from '@/cms/fields';
import { mediaUrl } from '@/lib/media-url';

// The supplied SVG files, unaltered: black on light backgrounds, white on dark. An administrator
// can replace either one in the header settings.
export default function Logo({ tone = 'dark', image, name = 'GRAPHIX_', className = 'h-7 w-auto' }: { tone?: 'dark' | 'light'; image?: ImageValue | null; name?: string; className?: string }) {
  if (image) return <Image src={mediaUrl(image.path)} alt={name} width={image.width} height={image.height} sizes="12rem" className={`${className} object-contain object-left`} loading="eager" />;
  const src = tone === 'light' ? '/logo/graphix-logo-white.svg' : '/logo/graphix-logo-black.svg';
  return <Image src={src} alt={name} width={786} height={206} className={className} loading="eager" />;
}
