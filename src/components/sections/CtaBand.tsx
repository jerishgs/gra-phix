import Link from 'next/link'
import { SplitText } from '@/components/animations/SplitText'
import { MagneticLink } from '@/components/animations/MagneticButton'

/** Full-width closing call to action. Red block for emphasis. */
export function CtaBand({ headline, label, href }: { headline: string; label: string; href: string }) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-brand-red text-brand-white">
      <div aria-hidden className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full border-[40px] border-brand-black/20" />
      <div className="container-page relative grid items-end gap-10 py-28 md:py-36 lg:grid-cols-12">
        <h2 id="cta-title" className="t-h1 lg:col-span-8">
          <SplitText text={headline} as="span" className="block" onView stagger={0.04} />
        </h2>
        <div className="lg:col-span-4 lg:justify-self-end">
          <MagneticLink href={href} className="btn bg-brand-black text-brand-white border-brand-black hover:bg-brand-white hover:text-brand-black hover:border-brand-white">
            {label}
          </MagneticLink>
          <p className="t-small mt-4 text-brand-white/80">
            Or <Link href="/portfolio" className="font-semibold underline underline-offset-4">see our work first</Link>.
          </p>
        </div>
      </div>
    </section>
  )
}
