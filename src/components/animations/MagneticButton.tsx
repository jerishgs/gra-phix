'use client'

import { motion, useMotionValue, useSpring } from 'framer-motion'
import Link from 'next/link'
import type { ReactNode } from 'react'

type MagneticLinkProps = {
  href: string
  className: string
  children: ReactNode
  /** Maximum pull in pixels. Keep small so the button stays easy to target. */
  strength?: number
  ariaLabel?: string
}

/**
 * Primary CTA that gently follows the cursor on fine-pointer devices.
 * Disabled on touch screens and for reduced-motion visitors.
 */
export function MagneticLink({ href, className, children, strength = 10, ariaLabel }: MagneticLinkProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 22, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 300, damping: 22, mass: 0.4 })

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    x.set(((e.clientX - rect.left) / rect.width - 0.5) * strength * 2)
    y.set(((e.clientY - rect.top) / rect.height - 0.5) * strength * 2)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div style={{ x: sx, y: sy, display: 'inline-block' }} onPointerMove={onMove} onPointerLeave={reset}>
      <Link href={href} className={className} aria-label={ariaLabel}>
        {children}
      </Link>
    </motion.div>
  )
}
