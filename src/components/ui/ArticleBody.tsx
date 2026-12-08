import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { headingId, lexicalToPlainText } from '@/lib/rich-text'

/**
 * Renders Lexical rich text (articles, project narratives, legal copy).
 * Headings receive stable ids so the table of contents can link to them.
 */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const tag = (node as { tag?: string }).tag
    const Tag = (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' ? tag : 'h2') as 'h2' | 'h3' | 'h4' | 'h1'
    const id = headingId(lexicalToPlainText(node))
    return <Tag id={id}>{nodesToJSX({ nodes: ((node as unknown as { children?: never[] }).children) ?? [] })}</Tag>
  },
})

export function ArticleBody({ data, className = 'prose-graphix' }: { data: unknown; className?: string }) {
  if (!data) return null
  return (
    <RichText
      data={data as Parameters<typeof RichText>[0]['data']}
      converters={converters}
      className={className}
    />
  )
}

/** Rich text for light backgrounds (legal pages, service narratives). */
export function RichContent({ data, className = 'prose-legal' }: { data: unknown; className?: string }) {
  if (!data) return null
  return <RichText data={data as Parameters<typeof RichText>[0]['data']} className={className} />
}
