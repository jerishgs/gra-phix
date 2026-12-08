'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Logo } from '@/components/layout/Logo'

export type NavService = { title: string; slug: string }

type HeaderProps = {
  services: NavService[]
  ctaLabel: string
  ctaUrl: string
  logoSrc?: string
}

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services', hasMenu: true },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Insights', href: '/insights' },
  { label: 'Contact', href: '/contact' },
] as const

const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

export function Header({ services, ctaLabel, ctaUrl, logoSrc }: HeaderProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [mobileServices, setMobileServices] = useState(false)
  const dropdownId = useId()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close overlays on navigation. Reset during render (React's recommended pattern)
  // rather than in an effect, so the menus never flash open after a route change.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMenuOpen(false)
    setServicesOpen(false)
  }

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  // Escape closes any open menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setServicesOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ${
        scrolled || menuOpen ? 'border-b border-brand-white/10 bg-brand-black' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="container-page flex h-20 items-center justify-between gap-6 md:h-24">
        <Logo className="w-[132px] bg-brand-white px-3 py-2 md:w-[156px]" src={logoSrc} />

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            if ('hasMenu' in item && item.hasMenu) {
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setServicesOpen(false)
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={servicesOpen}
                    aria-controls={dropdownId}
                    onClick={() => setServicesOpen((v) => !v)}
                    onFocus={() => setServicesOpen(true)}
                    className="group relative inline-flex items-center gap-1.5 px-4 py-2 text-[0.9375rem] font-medium text-brand-white/85 transition-colors hover:text-brand-white"
                  >
                    {item.label}
                    <ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-300 ${servicesOpen ? 'rotate-180' : ''}`} />
                    {active && <ActiveBar />}
                  </button>
                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        id={dropdownId}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.25 }}
                        className="absolute left-0 top-full w-[360px] border border-brand-white/15 bg-brand-black p-3"
                      >
                        <ul className="grid gap-1">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link
                                href={`/services/${s.slug}`}
                                className="group flex items-center justify-between px-4 py-3 text-[0.9375rem] text-brand-white/85 transition-colors hover:bg-brand-white hover:text-brand-black"
                              >
                                {s.title}
                                <span aria-hidden className="translate-x-[-6px] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">→</span>
                              </Link>
                            </li>
                          ))}
                          <li>
                            <Link href="/services" className="block px-4 py-3 text-sm font-semibold text-brand-red hover:underline">
                              All services
                            </Link>
                          </li>
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="group relative px-4 py-2 text-[0.9375rem] font-medium text-brand-white/85 transition-colors hover:text-brand-white"
              >
                {item.label}
                <span className="absolute inset-x-4 bottom-0 h-px origin-left scale-x-0 bg-brand-red transition-transform duration-500 group-hover:scale-x-100" aria-hidden />
                {active && <ActiveBar />}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link href={ctaUrl} className="btn btn-primary hidden min-h-11 px-5 py-2.5 text-sm sm:inline-flex">
            {ctaLabel}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center border border-brand-white/25 text-brand-white lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
            className="fixed inset-0 top-20 z-40 overflow-y-auto bg-brand-black lg:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex min-h-full flex-col gap-2 py-8">
              {NAV.map((item, i) => {
                const active = isActive(pathname, item.href)
                if ('hasMenu' in item && item.hasMenu) {
                  return (
                    <motion.div key={item.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
                      <button
                        type="button"
                        aria-expanded={mobileServices}
                        onClick={() => setMobileServices((v) => !v)}
                        className="flex w-full items-center justify-between border-b border-brand-white/10 py-4 font-display text-3xl font-bold"
                      >
                        {item.label}
                        <ChevronDown aria-hidden className={`h-6 w-6 text-brand-red transition-transform ${mobileServices ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {mobileServices && (
                          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            {services.map((s) => (
                              <li key={s.slug}>
                                <Link href={`/services/${s.slug}`} className="block py-3 pl-4 text-lg text-brand-white/80 hover:text-brand-red">
                                  {s.title}
                                </Link>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                }
                return (
                  <motion.div key={item.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`block border-b border-brand-white/10 py-4 font-display text-3xl font-bold ${active ? 'text-brand-red' : ''}`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                )
              })}
              <div className="mt-8">
                <Link href={ctaUrl} className="btn btn-primary w-full">
                  {ctaLabel}
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/** Animated indicator for the current section. Slides between items via shared layoutId. */
function ActiveBar() {
  return <motion.span layoutId="nav-active" aria-hidden className="absolute inset-x-4 bottom-0 h-[2px] bg-brand-red" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
}
