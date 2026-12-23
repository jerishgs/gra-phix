import { MEDIA_PATH, safeHref } from './fields.ts';

// Rich text is a small Markdown subset: ## and ### headings, paragraphs, **bold**, *italic*,
// [links](/address), - and 1. lists, > quotes, --- rules and ![images](media:...). It is parsed
// to plain data and rendered as React elements, so typed HTML is always shown as text.
// Underscores are never formatting, because the brand name ends in one.

export type Inline = string | { type: 'strong'; children: Inline[] } | { type: 'em'; children: Inline[] } | { type: 'link'; href: string; children: Inline[] } | { type: 'br' };
export type Node =
  | { type: 'heading'; level: 2 | 3; id: string; children: Inline[] }
  | { type: 'paragraph' | 'quote'; children: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'image'; path: string; alt: string; width: number; height: number }
  | { type: 'rule' };

const TOKEN = /\*\*(?=\S)(.+?)(?<=\S)\*\*|\*(?=\S)(.+?)(?<=\S)\*|\[([^\]\n]+)\]\(([^)\s]+)\)/;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let rest = text;
  for (let match = TOKEN.exec(rest); match; match = TOKEN.exec(rest)) {
    const [whole, bold, italic, linkText, address] = match;
    if (match.index) out.push(rest.slice(0, match.index));
    if (bold !== undefined) out.push({ type: 'strong', children: parseInline(bold) });
    else if (italic !== undefined) out.push({ type: 'em', children: parseInline(italic) });
    else {
      const href = safeHref(address);
      if (href) out.push({ type: 'link', href, children: parseInline(linkText) });
      else out.push(...parseInline(linkText));
    }
    rest = rest.slice(match.index + whole.length);
  }
  if (rest) out.push(rest);
  return out;
}

// One line break inside a paragraph is kept: people typing in a text box expect that.
const withBreaks = (lines: string[]): Inline[] => lines.flatMap((line, i) => (i ? [{ type: 'br' } as const, ...parseInline(line)] : parseInline(line)));

export const plainText = (nodes: Inline[]): string => nodes.map((n) => (typeof n === 'string' ? n : n.type === 'br' ? ' ' : plainText(n.children))).join('');

const slugify = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'section';

const HEADING = /^(#{2,3})\s+(.+)$/;
const BULLET = /^[-*]\s+(.+)$/;
const NUMBER = /^\d{1,3}[.)]\s+(.+)$/;
const QUOTE = /^>\s?(.*)$/;
const RULE = /^(-{3,}|\*{3,})$/;
const IMAGE = /^!\[([^\]]*)\]\(media:([^)?\s]+)\?w=(\d{1,5})&h=(\d{1,5})\)$/;
const starts = (line: string) => [HEADING, BULLET, NUMBER, QUOTE, RULE, IMAGE].some((r) => r.test(line));

export const imageMarkdown = (m: { path: string; alt: string; width: number; height: number }) =>
  `![${m.alt.replace(/[[\]\n]/g, ' ')}](media:${m.path}?w=${m.width}&h=${m.height})`;

export function parseMarkdown(source: string): Node[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim());
  const nodes: Node[] = [];
  const ids = new Set<string>();
  // Takes the run of lines matching a pattern, starting at i.
  const run = (from: number, pattern: RegExp) => {
    const found: string[] = [];
    for (let i = from; i < lines.length; i++) {
      const m = pattern.exec(lines[i]);
      if (!m) break;
      found.push(m[1]);
    }
    return found;
  };

  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    const heading = HEADING.exec(line);
    const image = IMAGE.exec(line);
    if (!line) i++;
    else if (heading) {
      const children = parseInline(heading[2]);
      const base = slugify(plainText(children));
      let id = base;
      for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
      ids.add(id);
      nodes.push({ type: 'heading', level: heading[1].length as 2 | 3, id, children });
      i++;
    } else if (RULE.test(line)) {
      nodes.push({ type: 'rule' });
      i++;
    } else if (image && MEDIA_PATH.test(image[2])) {
      nodes.push({ type: 'image', alt: image[1].trim(), path: image[2], width: Number(image[3]) || 1, height: Number(image[4]) || 1 });
      i++;
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const ordered = NUMBER.test(line);
      const items = run(i, ordered ? NUMBER : BULLET);
      nodes.push({ type: 'list', ordered, items: items.map(parseInline) });
      i += items.length;
    } else if (QUOTE.test(line)) {
      const quoted = run(i, QUOTE);
      nodes.push({ type: 'quote', children: withBreaks(quoted.filter(Boolean)) });
      i += quoted.length;
    } else {
      const paragraph = [line];
      for (i++; i < lines.length && lines[i] && !starts(lines[i]); i++) paragraph.push(lines[i]);
      nodes.push({ type: 'paragraph', children: withBreaks(paragraph) });
    }
  }
  return nodes;
}
