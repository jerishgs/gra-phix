import { MessageCircle } from 'lucide-react'

/** Floating WhatsApp link. Rendered only when a WhatsApp number is set in Site Settings. */
export function WhatsAppButton({ href }: { href: string | null }) {
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with GRAPHIX_ on WhatsApp (opens in a new tab)"
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center bg-brand-red text-brand-white transition-colors duration-300 hover:bg-brand-black hover:shadow-[0_0_0_2px_#F40008] md:bottom-8 md:right-8"
    >
      <MessageCircle aria-hidden className="h-6 w-6" />
      <span className="sr-only">WhatsApp</span>
    </a>
  )
}
