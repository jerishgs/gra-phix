import { describe, expect, it } from 'vitest'
import { estimateReadingMinutes, extractToc, headingId, lexicalToPlainText } from './rich-text'

const doc = {
  root: {
    type: 'root',
    children: [
      { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Why Brand Strategy Matters' }] },
      { type: 'paragraph', children: [{ type: 'text', text: 'One two three four five.' }] },
      { type: 'heading', tag: 'h3', children: [{ type: 'text', text: 'Measuring impact' }] },
      { type: 'heading', tag: 'h1', children: [{ type: 'text', text: 'Ignored level' }] },
    ],
  },
}

describe('rich-text helpers', () => {
  it('extracts plain text across nested nodes', () => {
    expect(lexicalToPlainText(doc)).toContain('Why Brand Strategy Matters')
    expect(lexicalToPlainText(doc)).toContain('One two three four five.')
  })

  it('builds a table of contents from h2 and h3 only', () => {
    const toc = extractToc(doc)
    expect(toc).toEqual([
      { id: 'why-brand-strategy-matters', text: 'Why Brand Strategy Matters', level: 2 },
      { id: 'measuring-impact', text: 'Measuring impact', level: 3 },
    ])
  })

  it('reading time is at least one minute', () => {
    expect(estimateReadingMinutes(doc)).toBe(1)
    const long = { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'word '.repeat(1100) }] }] } }
    expect(estimateReadingMinutes(long)).toBe(5)
  })

  it('heading ids are URL-safe', () => {
    expect(headingId('  Café & Design: 2026!  ')).toBe('cafe-design-2026')
  })
})
