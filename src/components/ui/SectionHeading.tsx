import { Reveal } from '@/components/animations/Reveal'
import { SplitText } from '@/components/animations/SplitText'

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  titleId?: string
  intro?: string
  tone?: 'dark' | 'light'
  align?: 'left' | 'split'
  as?: 'h1' | 'h2'
  className?: string
}

/** Standard section header: eyebrow, large Sora heading, optional intro paragraph. */
export function SectionHeading({ eyebrow, title, titleId, intro, tone = 'dark', as = 'h2', className = '' }: SectionHeadingProps) {
  const muted = tone === 'dark' ? 'text-brand-white/70' : 'text-brand-black/70'
  return (
    <header className={`max-w-4xl ${className}`}>
      {eyebrow && (
        <Reveal>
          <p className="t-eyebrow text-brand-red">{eyebrow}</p>
        </Reveal>
      )}
      <SplitText id={titleId} text={title} as={as} className="t-h2 mt-5" onView />
      {intro && (
        <Reveal delay={0.1}>
          <p className={`t-lead mt-6 max-w-2xl ${muted}`}>{intro}</p>
        </Reveal>
      )}
    </header>
  )
}
