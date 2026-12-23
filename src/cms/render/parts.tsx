import Image from 'next/image';
import { Fragment, type ReactNode } from 'react';
import SmartLink from '@/components/SmartLink';
import { mediaUrl } from '@/lib/media-url';
import type { Block, BlockType } from '../blocks';
import type { ImageValue, LinkValue } from '../fields';
import { parseMarkdown, type Inline } from '../markdown';

export type Level = 1 | 2 | 3 | 4;
type Tag = 'h1' | 'h2' | 'h3' | 'h4';

export function Heading({ level, className, children, id }: { level: Level; className?: string; children: ReactNode; id?: string }) {
  const H = `h${level}` as Tag;
  return <H id={id} className={className}>{children}</H>;
}

// The level for headings inside a section: one below its headline, or in its place without one.
export const below = (title: string, level: Level) => (title ? level + 1 : 2) as Level;

// Long headlines step down a size so that they still fit the screen.
export const headlineSize = (title: string) => (title.length <= 34 ? 't-display' : 't-h1');

// The settings come from the admin's design controls.
export function Section({ block, children, backdrop, dark, flush }: { block: Pick<Block<BlockType>, 'id' | 'settings'>; children: ReactNode; backdrop?: ReactNode; dark?: boolean; flush?: boolean }) {
  const { background, height, align, animation, desktop, mobile } = block.settings;
  return (
    <section
      id={block.id}
      className={`section ${backdrop ? 'overflow-hidden' : ''} ${flush ? 'py-0!' : ''}`}
      data-bg={dark ? 'black' : background}
      data-height={height}
      data-align={align}
      data-hide={!desktop ? 'desktop' : !mobile ? 'mobile' : undefined}
    >
      {backdrop}
      <div className={flush ? undefined : 'container-page relative'} data-animate={animation}>
        {children}
      </div>
    </section>
  );
}

export function Picture({ image, sizes, className, preload }: { image: ImageValue; sizes: string; className?: string; preload?: boolean }) {
  return <Image src={mediaUrl(image.path)} alt={image.alt} width={image.width} height={image.height} sizes={sizes} className={className} preload={preload} />;
}

export const isFilled = (link: LinkValue) => Boolean(link.label && link.href);

export function TextLink({ link }: { link: LinkValue }) {
  return isFilled(link) ? <SmartLink href={link.href} className="link">{link.label}</SmartLink> : null;
}

export function Button({ link, outline }: { link: LinkValue; outline?: boolean }) {
  return isFilled(link) ? <SmartLink href={link.href} className={outline ? 'btn btn-outline' : 'btn'}>{link.label}</SmartLink> : null;
}

// Headline on the left, supporting text and link in a narrower column on the right.
export function Intro({ data, level, center, children }: { data: { label?: string; title: string; text?: string; link?: LinkValue }; level: Level; center?: boolean; children?: ReactNode }) {
  const aside = data.text || (data.link && isFilled(data.link)) || children;
  if (!data.label && !data.title && !aside) return null;
  return (
    <div className={`mb-12 grid gap-8 lg:mb-16 ${center ? 'justify-items-center' : 'lg:grid-cols-12 lg:items-end'}`}>
      <div className={center ? 'max-w-4xl' : aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
        {data.label && <p className="t-label mb-5">{data.label}</p>}
        {data.title && <Heading level={level} className={level === 1 ? 't-h1' : 't-h2'}>{data.title}</Heading>}
      </div>
      {aside && (
        <div className={center ? 'max-w-2xl space-y-6' : 'space-y-6 lg:col-span-4 lg:col-start-9'}>
          {data.text && <p className="t-lead">{data.text}</p>}
          {children}
          {data.link && <TextLink link={data.link} />}
        </div>
      )}
    </div>
  );
}

const inline = (nodes: Inline[]): ReactNode =>
  nodes.map((n, i) => {
    if (typeof n === 'string') return <Fragment key={i}>{n}</Fragment>;
    if (n.type === 'br') return <br key={i} />;
    if (n.type === 'strong') return <strong key={i}>{inline(n.children)}</strong>;
    if (n.type === 'em') return <em key={i}>{inline(n.children)}</em>;
    return <SmartLink key={i} href={n.href}>{inline(n.children)}</SmartLink>;
  });

// "level" is for the larger of the two heading sizes a text can have.
export function RichText({ text, level, className = '' }: { text: string; level: Level; className?: string }) {
  const nodes = parseMarkdown(text);
  if (!nodes.length) return null;
  return (
    <div className={`prose ${className}`}>
      {nodes.map((n, i) => {
        switch (n.type) {
          case 'heading':
            return <Heading key={i} id={n.id} level={Math.min(4, level + n.level - 2) as Level} className={n.level === 2 ? 'text-[1.5em] leading-tight font-extrabold tracking-tight' : 'text-[1.2em] leading-snug font-bold'}>{inline(n.children)}</Heading>;
          case 'paragraph':
            return <p key={i}>{inline(n.children)}</p>;
          case 'quote':
            return <blockquote key={i}>{inline(n.children)}</blockquote>;
          case 'list': {
            const List = n.ordered ? 'ol' : 'ul';
            return <List key={i}>{n.items.map((item, k) => <li key={k}>{inline(item)}</li>)}</List>;
          }
          case 'image':
            return <Picture key={i} image={{ id: '', ...n }} sizes="(min-width: 64rem) 48rem, 100vw" className="h-auto w-full" />;
          case 'rule':
            return <hr key={i} />;
        }
      })}
    </div>
  );
}

export const formatDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
