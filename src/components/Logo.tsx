import type { ImageValue } from '@/cms/fields';
import { mediaUrl } from '@/lib/media-url';
import Img from './Img';

type Props = { tone?: 'dark' | 'light'; image?: ImageValue | null; name?: string; sizes?: string; className?: string };

// The supplied SVG files, unaltered: black on light backgrounds, white on dark. An administrator
// can replace either one in the header settings. A logo is fetched first: it is small, and the first
// thing there is to see.
export default function Logo({ tone = 'dark', image, name = 'GRAPHIX_', sizes = '12rem', className = 'h-7 w-auto' }: Props) {
  if (image) return <Img src={mediaUrl(image.path)} alt={name} width={image.width} height={image.height} sizes={sizes} className={`${className} object-contain object-left`} loading="eager" fetchPriority="high" />;
  const src = tone === 'light' ? '/logo/graphix-logo-white.svg' : '/logo/graphix-logo-black.svg';
  return <Img src={src} alt={name} width={786} height={206} className={className} loading="eager" fetchPriority="high" />;
}
