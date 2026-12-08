/**
 * Helpers for Payload Lexical rich-text JSON. Pure functions, no React or Payload imports,
 * so they can be unit-tested and used from hooks and components alike.
 */

type LexicalNodeLike = {
  type?: string
  text?: string
  tag?: string
  children?: LexicalNodeLike[]
}

/** Collects all plain text in a Lexical tree, separated by spaces. */
export function lexicalToPlainText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  // Accept the full editor state ({ root }) as well as a bare node.
  if ('root' in node) return lexicalToPlainText((node as { root: unknown }).root)
  const n = node as LexicalNodeLike
  const own = typeof n.text === 'string' ? n.text : ''
  const childText = Array.isArray(n.children) ? n.children.map(lexicalToPlainText).join(' ') : ''
  return [own, childText].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

/** Estimated reading time in whole minutes (minimum 1), at ~220 words per minute. */
export function estimateReadingMinutes(richText: unknown): number {
  const words = lexicalToPlainText(richText).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export type TocItem = { id: string; text: string; level: 2 | 3 }

/** Builds a table of contents from h2/h3 headings. IDs match `headingId` below. */
export function extractToc(richText: unknown): TocItem[] {
  const root = (richText as { root?: LexicalNodeLike } | null)?.root
  if (!root?.children) return []
  const items: TocItem[] = []
  for (const child of root.children) {
    if (child.type === 'heading' && (child.tag === 'h2' || child.tag === 'h3')) {
      const text = lexicalToPlainText(child)
      if (!text) continue
      items.push({ id: headingId(text), text, level: child.tag === 'h2' ? 2 : 3 })
    }
  }
  return items
}

/** Stable anchor id for a heading's text. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80)
}
