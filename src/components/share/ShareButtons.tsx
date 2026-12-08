'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'

/** Share links for an article. Opens in a new tab; copy uses the Clipboard API where available. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const encoded = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the URL remains visible in the address bar.
    }
  }

  const linkClass = 'link-underline t-small font-semibold text-brand-white/80 hover:text-brand-white'
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <span className="t-eyebrow text-brand-white/60">Share</span>
      <a className={linkClass} href={`https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`} target="_blank" rel="noopener noreferrer">
        X<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a className={linkClass} href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener noreferrer">
        LinkedIn<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <button type="button" onClick={copy} className={`${linkClass} inline-flex items-center gap-2`} aria-live="polite">
        {copied ? <Check aria-hidden className="h-4 w-4 text-brand-red" /> : <Link2 aria-hidden className="h-4 w-4" />}
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </div>
  )
}
