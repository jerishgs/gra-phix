import Image from 'next/image';

// Uses the supplied SVG files unaltered. Black on light backgrounds, white on dark.
export default function Logo({ tone = 'dark', className = 'h-7 w-[107px]' }: { tone?: 'dark' | 'light'; className?: string }) {
  const src = tone === 'light' ? '/logo/graphix-logo-white.svg' : '/logo/graphix-logo-black.svg';
  return <Image src={src} alt="GRAPHIX_" width={786} height={206} className={className} priority />;
}
