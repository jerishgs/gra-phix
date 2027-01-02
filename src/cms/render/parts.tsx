import { Fragment, type CSSProperties, type ReactNode } from 'react';
import Img from '@/components/Img';
import LoopVideo from '@/components/LoopVideo';
import SmartLink from '@/components/SmartLink';
import { mediaUrl } from '@/lib/media-url';
import { phoneCut } from '../artwork';
import type { Block, BlockType } from '../blocks';
import type { Globals } from '../documents';
import type { ImageValue, LinkValue } from '../fields';
import { parseMarkdown, plainText, type Inline } from '../markdown';

export type Level = 1 | 2 | 3 | 4;
type Tag = 'h1' | 'h2' | 'h3' | 'h4';

// About how wide a letter is in the bold type of the headlines, in em, and rather too wide than too narrow.
const letter = (c: string) => (/[ijlI.,:;!'’]/.test(c) ? 0.28 : /[frt]/.test(c) ? 0.4 : /[aceksvxyz]/.test(c) ? 0.57 : /[mwMW]/.test(c) ? 0.9 : /\p{Lu}/u.test(c) ? 0.71 : 0.61);
const widestWord = (text: string) => 1.02 * Math.max(...text.split(/[\s\u00ad\u2013\u2014/-]+/).map((word) => [...word].reduce((sum, c) => sum + letter(c), 0)));

// "lit" lights its words up while they are scrolled into place. The width of its widest word keeps a
// headline from being larger than its line allows (--fit in globals.css).
export function Heading({ level, className, children, id, lit }: { level: Level; className?: string; children: ReactNode; id?: string; lit?: boolean }) {
  const H = `h${level}` as Tag;
  const text = [children].flat().filter((c) => typeof c === 'string').join(' ');
  return <H id={id} className={className} style={text ? { '--word': widestWord(text).toFixed(2) } as CSSProperties : undefined}>{lit ? <Lit>{children}</Lit> : children}</H>;
}

// The level for headings inside a section: one below its headline, or in its place without one.
export const below = (title: string, level: Level) => (title ? level + 1 : 2) as Level;

// Long headlines step down a size so that they still fit the screen.
export const headlineSize = (title: string, most = 34) => (title.length <= most ? 't-display' : 't-h1');

export const number = (i: number) => String(i + 1).padStart(2, '0');

export const Lit = ({ children }: { children: ReactNode }) => <span className="lit">{children}</span>;

// The settings come from the admin's design controls.
export function Section({ block, children, backdrop, flush }: { block: Pick<Block<BlockType>, 'id' | 'settings'>; children: ReactNode; backdrop?: ReactNode; flush?: boolean }) {
  const { background, height, align, animation, desktop, mobile } = block.settings;
  return (
    <section
      id={block.id}
      className="section"
      data-flush={flush || undefined}
      data-bg={background}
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

// "first" is for the picture at the top of a page, which is fetched before anything else. Where a
// very tall picture is cropped, such as one of a whole web page, its top is shown (scenes.css).
export function Picture({ image, sizes, className, first }: { image: ImageValue; sizes: string; className?: string; first?: boolean }) {
  return <Img src={mediaUrl(image.path)} alt={image.alt} width={image.width} height={image.height} sizes={sizes} className={className} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} data-tall={proportion(image) < TALLEST || undefined} />;
}

const TALLEST = 0.5;
const proportion = (image: ImageValue) => image.width / image.height;
export const frameRatio = (image: ImageValue) => Math.max(TALLEST, proportion(image));

// A picture that fills the box it is given. Its entrance and its slow drift are in Motion.tsx
// and globals.css.
export function Frame({ image, sizes, className = '', drift }: { image: ImageValue; sizes: string; className?: string; drift?: boolean }) {
  return <span className={`frame ${className}`} data-drift={drift || undefined}><Picture image={image} sizes={sizes} className="size-full object-cover" /></span>;
}

const FOCUS = { center: 'object-center', left: 'object-left', 'left-center': 'object-[33%_50%]', 'right-center': 'object-[66%_50%]', 'right-third': 'object-[88%_50%]', right: 'object-right' };

// A picture, or a silent video on top of it, behind the text of a section. Its shade has the
// colour of the section.
export function Backdrop({ image, video, settings, labels, first }: { image: ImageValue | null; video?: ImageValue | null; settings: { shade: string; focus: keyof typeof FOCUS }; labels: Globals['labels']; first?: boolean }) {
  const fill = `absolute inset-0 size-full object-cover ${FOCUS[settings.focus]}`;
  const cut = video ? phoneCut(video.path, settings.focus) : undefined;
  return (
    <div className="backdrop" data-shade={settings.shade} data-focus={settings.focus}>
      {image && <Picture image={image} sizes="(max-aspect-ratio: 1/1) 180vw, 100vw" className={fill} first={first} />}
      {video && <LoopVideo src={mediaUrl(video.path)} cut={cut && { src: `/${cut.path}`, ratio: cut.width / cut.height }} className={fill} overPicture={!!image} playLabel={labels.play} pauseLabel={labels.pause} />}
    </div>
  );
}

export const isFilled = (link: LinkValue) => Boolean(link.label && link.href);

export function TextLink({ link }: { link: LinkValue }) {
  return isFilled(link) ? <SmartLink href={link.href} className="link">{link.label}</SmartLink> : null;
}

export function Button({ link, outline }: { link: LinkValue; outline?: boolean }) {
  return isFilled(link) ? <SmartLink href={link.href} className={outline ? 'btn btn-outline' : 'btn'}>{link.label}</SmartLink> : null;
}

// The way back to a list. It is named like the list's link in the header.
export const placeName = (globals: Globals, page: { name: string; path: string }) => globals.header.nav.find((n) => n.link.href === page.path)?.link.label || page.name;

export function Breadcrumb({ to, name, here }: { to: string; name: string; here: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-x-3 font-semibold in-data-[align=center]:justify-center lg:mb-10">
      <SmartLink href={to} className="link">{name}</SmartLink>
      <span aria-hidden className="pb-[0.4rem] text-soft">/</span>
      <span className="pb-[0.4rem] text-soft">{here}</span>
    </nav>
  );
}

// Headline on the left, supporting text and link in a narrower column on the right, or all of it
// in one column.
export function Intro({ data, level, center, stacked, children }: { data: { label?: string; title: string; text?: string; link?: LinkValue }; level: Level; center?: boolean; stacked?: boolean; children?: ReactNode }) {
  const aside = data.text || (data.link && isFilled(data.link)) || children;
  if (!data.label && !data.title && !aside) return null;
  return (
    <div className={`mb-12 grid grid-cols-1 gap-8 lg:mb-16 ${center ? 'justify-items-center' : stacked ? '' : 'lg:grid-cols-12 lg:items-end'}`}>
      <div className={center ? 'max-w-4xl' : stacked ? '' : aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
        {data.label && <p className="t-label mb-5">{data.label}</p>}
        {data.title && <Heading level={level} className={level === 1 ? 't-h1' : 't-h2'}>{data.title}</Heading>}
      </div>
      {aside && (
        <div className={center || stacked ? 'max-w-2xl space-y-6' : 'space-y-6 lg:col-span-4 lg:col-start-9'}>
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
            return <Picture key={i} image={{ id: '', ...n }} sizes="(min-width: 64rem) 60rem, 100vw" className={n.width > n.height ? 'landscape' : 'upright'} />;
          case 'rule':
            return <hr key={i} />;
        }
      })}
    </div>
  );
}

// Links to the headings of a text that has several. Motion.tsx marks the one that is being read.
export function Contents({ text, label }: { text: string; label: string }) {
  const headings = parseMarkdown(text).flatMap((n) => (n.type === 'heading' && n.level === 2 ? [{ id: n.id, title: plainText(n.children) }] : []));
  if (!label || headings.length < 2) return null;
  return (
    <nav aria-label={label} className="toc">
      <p>{label}</p>
      <ol>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.title}</a></li>)}</ol>
    </nav>
  );
}

export const formatDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
