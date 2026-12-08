import Link from 'next/link'
import { Logo } from '@/components/layout/Logo'

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70vh] flex-col justify-center py-32">
      <p className="t-eyebrow text-brand-red">Error 404</p>
      <h1 className="t-h1 mt-6 max-w-3xl">This page has moved, or never existed.</h1>
      <p className="t-lead mt-6 max-w-xl text-brand-white/70">
        Try one of the links below to find what you were looking for.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/contact" className="btn btn-secondary">Contact us</Link>
      </div>
      <Logo className="mt-20 w-[160px] bg-brand-white px-3 py-2 opacity-90" />
    </section>
  )
}
