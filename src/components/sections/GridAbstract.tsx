'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

export type AbstractVariant =
  | 'default'
  | 'graphic-design'
  | 'social-media-management'
  | 'ppc-advertising'
  | 'branding'
  | 'seo'
  | 'website-development'

/**
 * Layered geometric composition built strictly from #000000, #F40008 and #FFFFFF.
 * Subtly follows the pointer on desktop; static for touch and reduced-motion visitors.
 */
export function GridAbstract({
  className = '',
  variant = 'default',
}: {
  className?: string
  variant?: AbstractVariant | string
}) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 80, damping: 20 })
  const sy = useSpring(my, { stiffness: 80, damping: 20 })
  const primaryX = useTransform(sx, [-0.5, 0.5], [-18, 18])
  const primaryY = useTransform(sy, [-0.5, 0.5], [-18, 18])
  const secondaryX = useTransform(sx, [-0.5, 0.5], [12, -12])
  const secondaryY = useTransform(sy, [-0.5, 0.5], [10, -10])

  return (
    <div
      className={`absolute inset-0 overflow-hidden border border-brand-white/15 bg-brand-black ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      aria-hidden="true"
    >
      <div className="grid-lines absolute inset-0" />

      {variant === 'graphic-design' && (
        <>
          <motion.div
            className="absolute left-[14%] top-[14%] h-[54%] w-[54%] border-2 border-brand-white"
            style={{ x: secondaryX, y: secondaryY }}
          />
          <motion.div
            className="absolute bottom-[14%] right-[14%] h-[48%] w-[48%] bg-brand-red"
            style={{ x: primaryX, y: primaryY }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.div className="absolute left-[14%] top-[68%] h-[2px] w-[72%] bg-brand-white" style={{ x: secondaryX }} />
          <div className="absolute left-[8%] top-[8%] h-3 w-3 bg-brand-red" />
        </>
      )}

      {variant === 'social-media-management' && (
        <>
          <motion.div className="absolute left-[14%] top-[14%] h-[72%] w-[20%] border border-brand-white/40" style={{ y: secondaryY }} />
          <motion.div className="absolute left-[40%] top-[22%] h-[56%] w-[20%] bg-brand-red" style={{ y: primaryY }} />
          <motion.div className="absolute left-[66%] top-[14%] h-[72%] w-[20%] border border-brand-white/40" style={{ y: secondaryY }} />
          <motion.div
            className="absolute left-[46%] top-[12%] h-5 w-5 rounded-full bg-brand-white"
            style={{ x: primaryX }}
          />
        </>
      )}

      {variant === 'ppc-advertising' && (
        <>
          <motion.div
            className="absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-white/30"
            style={{ x: secondaryX, y: secondaryY }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-white"
            style={{ x: primaryX, y: primaryY }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 h-[18%] w-[18%] -translate-x-1/2 -translate-y-1/2 bg-brand-red"
            style={{ x: primaryX, y: primaryY }}
          />
          <div className="absolute inset-y-0 left-1/2 w-px bg-brand-white/25" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-brand-white/25" />
        </>
      )}

      {variant === 'branding' && (
        <>
          <motion.div
            className="absolute left-[12%] top-[16%] h-[68%] w-[36%] bg-brand-white"
            style={{ x: secondaryX, y: secondaryY }}
          />
          <motion.div
            className="absolute right-[12%] top-[26%] h-[48%] w-[48%] rounded-full bg-brand-red"
            style={{ x: primaryX, y: primaryY }}
          />
          <div className="absolute bottom-[10%] left-[12%] right-[12%] h-[2px] bg-brand-white/40" />
        </>
      )}

      {variant === 'seo' && (
        <>
          <motion.div className="absolute bottom-[14%] left-[14%] h-[24%] w-[14%] border border-brand-white/50" style={{ y: secondaryY }} />
          <motion.div className="absolute bottom-[14%] left-[33%] h-[40%] w-[14%] border border-brand-white/75" style={{ y: secondaryY }} />
          <motion.div className="absolute bottom-[14%] left-[52%] h-[56%] w-[14%] bg-brand-white" style={{ y: primaryY }} />
          <motion.div className="absolute bottom-[14%] left-[71%] h-[72%] w-[14%] bg-brand-red" style={{ y: primaryY }} />
          <div className="absolute inset-x-[10%] bottom-[14%] h-[2px] bg-brand-white" />
        </>
      )}

      {variant === 'website-development' && (
        <>
          <motion.div
            className="absolute left-[12%] top-[14%] h-[72%] w-[76%] border-2 border-brand-white"
            style={{ x: secondaryX, y: secondaryY }}
          />
          <div className="absolute left-[12%] top-[26%] h-[2px] w-[76%] bg-brand-white/40" />
          <motion.div
            className="absolute left-[20%] top-[36%] h-[38%] w-[28%] bg-brand-red"
            style={{ x: primaryX, y: primaryY }}
          />
          <motion.div
            className="absolute right-[20%] top-[36%] h-[16%] w-[26%] border border-brand-white"
            style={{ x: secondaryX }}
          />
          <motion.div
            className="absolute right-[20%] top-[58%] h-[16%] w-[26%] border border-brand-white/50"
            style={{ x: secondaryX }}
          />
        </>
      )}

      {variant === 'default' && (
        <>
          <motion.div
            className="absolute left-[18%] top-[16%] h-[64%] w-[64%] rounded-full bg-brand-red"
            style={{ x: primaryX, y: primaryY }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.div className="absolute inset-x-0 top-[72%] h-[2px] bg-brand-white" style={{ x: secondaryX }} />
          <motion.div className="absolute bottom-[10%] left-[10%] h-[14%] w-[30%] border-2 border-brand-white" style={{ x: secondaryX }} />
          <div className="absolute right-[8%] top-[8%] h-3 w-3 bg-brand-white" />
        </>
      )}
    </div>
  )
}
