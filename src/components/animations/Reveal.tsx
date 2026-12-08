'use client'

import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

type RevealProps = Omit<HTMLMotionProps<'div'>, 'children'> & {
  children: ReactNode
  delay?: number
  y?: number
  as?: 'div' | 'li'
}

/** Fades and lifts content into view once. Keeps layout stable (opacity + transform only). */
export function Reveal({ children, delay = 0, y = 32, className, as = 'div', ...rest }: RevealProps) {
  // Both elements accept the same motion props; cast keeps one prop type.
  const Comp = (as === 'li' ? motion.li : motion.div) as typeof motion.div
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </Comp>
  )
}
