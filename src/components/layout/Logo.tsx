import Link from 'next/link'

/** Official Graphix_ logo (original SVG artwork; only the canvas is cropped, see scripts/generate-brand-assets.mjs). */
export function Logo({
  className = '',
  href = '/',
  src = '/logo/graphix-logo-wordmark.svg',
  priority = false,
}: {
  className?: string
  href?: string
  src?: string
  priority?: boolean
}) {
  return (
    <Link href={href} aria-label="GRAPHIX_ — home" className={`inline-block shrink-0 ${className}`} data-priority={priority || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="GRAPHIX_" width={789} height={207} className="block h-auto w-full" />
    </Link>
  )
}
