'use client'

import { motion } from 'framer-motion'
import { parseHighlight } from '@/lib/text'

type SplitTextProps = {
  /** Plain text. Wrap a word in *asterisks* to show it in brand red. */
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  className?: string
  id?: string
  /** Seconds before the first word starts. */
  delay?: number
  /** Seconds between words. */
  stagger?: number
  /** When false, animate on mount (hero). When true, animate once on scroll into view. */
  onView?: boolean
}

/**
 * Headline reveal: each word rises out of a clipped mask. The full text is in the
 * HTML, so search engines and screen readers read it normally.
 */
export function SplitText({ text, as = 'h2', className, id, delay = 0, stagger = 0.06, onView = false }: SplitTextProps) {
  const Tag = as
  const safeText = text ?? ''
  const words = safeText.split(' ').flatMap((segment, i, arr) => {
    const parts = parseHighlight(segment)
    const out = parts.map((p, j) => ({ ...p, key: `${i}-${j}` }))
    if (i < arr.length - 1) out.push({ text: ' ', highlight: false, key: `${i}-space` })
    return out
  })

  // Visible-word index drives the stagger; spaces do not animate.
  let wordIndex = 0
  const animateProps = onView
    ? { whileInView: 'show' as const, viewport: { once: true, margin: '-60px' } }
    : { animate: 'show' as const }

  return (
    <Tag id={id} className={className} aria-label={safeText.replace(/\*/g, '')}>
      <motion.span initial="hidden" {...animateProps} className="inline" aria-hidden="true">
        {words.map((w) => {
          if (w.text === ' ') return <span key={w.key}>&nbsp;</span>
          const index = wordIndex++
          return (
            <span key={w.key} className="mask-line">
              <motion.span
                className={w.highlight ? 'inline-block text-brand-red' : 'inline-block'}
                variants={{
                  hidden: { y: '110%', opacity: 0 },
                  show: {
                    y: '0%',
                    opacity: 1,
                    transition: { duration: 0.9, delay: delay + index * stagger, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
              >
                {w.text}
              </motion.span>
            </span>
          )
        })}
      </motion.span>
    </Tag>
  )
}
