/** Splits text marked with *asterisks* into plain and highlighted segments. */
export function parseHighlight(text: string): { text: string; highlight: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('*') && part.endsWith('*') && part.length > 2
        ? { text: part.slice(1, -1), highlight: true }
        : { text: part, highlight: false },
    )
}

/** Readable date for publication labels, e.g. "7 December 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatReadingTime(minutes: number | null | undefined): string {
  const m = Math.max(1, Math.round(minutes ?? 1))
  return `${m} min read`
}

/** Phone number for wa.me links: digits only. */
export function whatsappHref(number: string | null | undefined, message = 'Hello GRAPHIX_, I would like to discuss a project.'): string | null {
  const digits = (number ?? '').replace(/\D/g, '')
  if (digits.length < 8) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
