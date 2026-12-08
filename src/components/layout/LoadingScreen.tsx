'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const SEEN_KEY = 'graphix-intro-seen'

/**
 * Brand intro: logo reveal and a red accent bar. Shown once per browser session,
 * only on the homepage, so it does not repeat on every navigation.
 */
export function LoadingScreen({ src = '/logo/graphix-logo-wordmark.svg' }: { src?: string }) {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (pathname !== '/') return
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      // Storage blocked: still show the intro once for this page view.
    }
    // Deferred so the state update is not synchronous inside the effect body.
    const show = window.setTimeout(() => setVisible(true), 0)
    const hide = window.setTimeout(() => setVisible(false), reduce ? 300 : 2000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
      // Leaving the homepage mid-intro must not leave the overlay covering the new page.
      setVisible(false)
    }
  }, [pathname, reduce])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          role="status"
          aria-label="Loading GRAPHIX_"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-black"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20, transition: { duration: 0.6, ease: [0.65, 0, 0.35, 1] } }}
        >
          <div className="w-[min(70vw,520px)]">
            <div className="overflow-hidden bg-brand-white px-6 py-4 md:px-8 md:py-5">
              <motion.img
                src={src}
                alt="GRAPHIX_"
                width={789}
                height={207}
                className="block h-auto w-full"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <motion.div
              aria-hidden="true"
              className="mt-6 h-[3px] origin-left bg-brand-red"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduce ? 0 : 1.2, delay: reduce ? 0 : 0.5, ease: [0.65, 0, 0.35, 1] }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
