import { CmsImage } from '@/components/ui/CmsImage'
import { Reveal } from '@/components/animations/Reveal'
import type { TeamMember } from '@/payload-types'

const LABEL: Record<string, string> = {
  linkedin: 'LinkedIn', instagram: 'Instagram', x: 'X', behance: 'Behance', dribbble: 'Dribbble', website: 'Website',
}

/** Team members from the CMS. Initials are shown when no photo has been uploaded. */
export function TeamGrid({ members }: { members: TeamMember[] }) {
  if (members.length === 0) return null
  return (
    <ul className="grid gap-x-10 gap-y-20 md:grid-cols-2">
      {members.map((m, i) => (
        <Reveal as="li" key={m.id} delay={(i % 2) * 0.1} className="group grid gap-8 sm:grid-cols-[240px_1fr]">
          <div className="relative aspect-[4/5] overflow-hidden bg-brand-black">
            {m.profileImage ? (
              <CmsImage media={m.profileImage} size="card" sizes="240px" />
            ) : (
              <span className="absolute inset-0 flex items-end justify-start p-6 font-display text-6xl font-extrabold text-brand-white/90" aria-hidden>
                {m.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                <span className="absolute bottom-6 right-6 h-6 w-6 bg-brand-red" />
              </span>
            )}
          </div>
          <div className="flex flex-col justify-end">
            <h3 className="font-display text-3xl font-bold">{m.name}</h3>
            <p className="t-eyebrow mt-3 text-brand-red">{m.designation}</p>
            {m.biography && <p className="t-body mt-5 text-brand-white/70">{m.biography}</p>}
            {m.socialLinks && m.socialLinks.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                {m.socialLinks.map((s, j) => (
                  <li key={`${s.platform}-${j}`}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline t-small font-medium text-brand-white/80 hover:text-brand-white">
                      {LABEL[s.platform] ?? s.platform}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
      ))}
    </ul>
  )
}
