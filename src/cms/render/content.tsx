import type { CSSProperties } from 'react';
import { getImageProps } from 'next/image';
import LoopVideo from '@/components/LoopVideo';
import { Marker } from '@/components/Marker';
import { mediaUrl } from '@/lib/media-url';
import type { Block, BlockType } from '../blocks';
import type { Service } from '../collections';
import { PAGES, type Globals } from '../documents';
import { Backdrop, Breadcrumb, Button, Contents, Frame, Heading, Intro, Lit, Picture, RichText, Section, TextLink, below, headlineSize, isFilled, number, placeName, type Level } from './parts';

export type Context = { draft: boolean; globals: Globals; service?: Service };
export type BlockProps<T extends BlockType> = { block: Block<T>; level: Level; ctx: Context };

export function Hero({ block, level, ctx }: BlockProps<'hero'>) {
  const { label, title, text, primary, secondary, image, video } = block.data;
  const { layout, align } = block.settings;
  const cover = layout === 'cover' && (image ?? video);
  const split = layout === 'split' && image;
  const middle = align === 'center';
  const center = middle && !split;
  return (
    <Section block={block} backdrop={cover && <Backdrop image={image} video={video} settings={block.settings} labels={ctx.globals.labels} first={level === 1} />}>
      <div className={split ? 'grid gap-12 lg:grid-cols-12 lg:items-center' : ''}>
        <div className={split ? 'column lg:col-span-7' : `grid gap-8 ${center ? 'justify-items-center' : cover ? 'md:gap-10' : 'lg:grid-cols-12 lg:gap-14'}`}>
          <div className={center || split || cover ? '' : 'lg:col-span-12'}>
            {level === 1 && ctx.service && <Breadcrumb to={PAGES.services.path} name={placeName(ctx.globals, PAGES.services)} here={ctx.service.title} />}
            {label && <p className="t-label mb-6">{label}</p>}
            <Heading level={level} className={`${split ? 't-h1' : headlineSize(title)} ${cover ? 'cover-title' : ''}`}>{title}</Heading>
          </div>
          <div className={center ? 'max-w-2xl' : split ? `mt-8 max-w-xl ${middle ? 'mx-auto' : ''}` : cover ? 'max-w-lg' : 'lg:col-span-6 lg:col-start-7'}>
            {text && <p className="t-lead">{text}</p>}
            {(isFilled(primary) || isFilled(secondary)) && (
              <div className={`mt-8 flex flex-wrap gap-3 sm:gap-4 ${middle ? 'justify-center' : ''}`}>
                <Button link={primary} />
                <Button link={secondary} outline />
              </div>
            )}
          </div>
        </div>
        {split && <Picture image={split} sizes="(min-width: 64rem) 40vw, 100vw" className="h-auto max-h-[90svh] w-full object-cover lg:col-span-5" first={level === 1} />}
      </div>
    </Section>
  );
}

export function Statement({ block, level }: BlockProps<'statement'>) {
  const { label, title, text, link } = block.data;
  const { layout, align } = block.settings;
  const center = align === 'center';
  const beside = layout === 'beside' && !center;
  return (
    <Section block={block}>
      <div className={`grid gap-10 ${center ? 'justify-items-center' : `lg:grid-cols-12 ${beside ? 'lg:items-end' : 'lg:gap-y-20'}`}`}>
        <div className={center ? 'max-w-5xl' : beside ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {label && <p className="t-label mb-6">{label}</p>}
          <Heading level={level} className={beside ? 't-h2' : headlineSize(title, 48)} lit>{title}</Heading>
        </div>
        {(text || isFilled(link)) && (
          <div className={`${center ? 'max-w-2xl' : beside ? 'lg:col-span-4 lg:col-start-9' : 'lg:col-span-5 lg:col-start-8'}`}>
            <span aria-hidden className="accent-line"><Marker /></span>
            {text && <p className="t-lead">{text}</p>}
            <p className="mt-7 empty:hidden"><TextLink link={link} /></p>
          </div>
        )}
      </div>
    </Section>
  );
}

export function Split({ block, level }: BlockProps<'split'>) {
  const { label, title, text, link, image } = block.data;
  const more = <p className="mt-8 empty:hidden"><TextLink link={link} /></p>;
  // Without an image the headline takes its place and the text runs in columns, like a story in
  // a magazine.
  if (!image) {
    return (
      <Section block={block}>
        {label && <p className="t-label mb-6">{label}</p>}
        <Heading level={level} className={headlineSize(title, 48)} lit>{title}</Heading>
        <div className="mt-12 grid gap-x-8 text-left lg:mt-20 lg:grid-cols-12">
          <span aria-hidden className="accent-line lg:col-span-4 lg:mt-4"><Marker /></span>
          <div className="lg:col-span-8">
            <RichText text={text} level={below(title, level)} className="t-lead gap-x-14 md:columns-2 *:break-inside-avoid" />
            {more}
          </div>
        </div>
      </Section>
    );
  }
  return (
    <Section block={block} flush>
      <div className="split" data-side={block.settings.imageSide}>
        <Frame image={image} sizes="(min-width: 64rem) 55vw, 115vw" drift />
        <div className="split-text">
          {label && <p className="t-label mb-5">{label}</p>}
          <Heading level={level} className="t-h2">{title}</Heading>
          <RichText text={text} level={below(title, level)} className="t-lead mt-8" />
          {more}
        </div>
      </div>
    </Section>
  );
}

export function WideImage({ block }: BlockProps<'image'>) {
  const { image, caption } = block.data;
  if (!image) return null;
  const full = block.settings.width === 'full';
  const note = caption && <figcaption className={`mt-4 text-sm text-soft ${full ? 'container-page pb-6' : ''}`}>{caption}</figcaption>;
  return (
    <Section block={block} flush={full}>
      <figure>
        <span className="frame"><Picture image={image} sizes={full ? '100vw' : '(min-width: 104rem) 96rem, 100vw'} className="h-auto w-full" /></span>
        {note}
      </figure>
    </Section>
  );
}

export function VideoShowcase({ block, level, ctx }: BlockProps<'video'>) {
  const { title, text, video, poster } = block.data;
  if (!video) return null;
  // In a size for all screens: a video can name only one file.
  const still = poster && getImageProps({ src: mediaUrl(poster.path), alt: '', width: 960, height: Math.round((960 * poster.height) / poster.width) }).props.src;
  const shared = { src: mediaUrl(video.path), poster: still ?? undefined, className: 'size-full object-cover' };
  return (
    <Section block={block}>
      <Intro data={{ title, text }} level={level} center={block.settings.align === 'center'} />
      <div className="relative overflow-hidden bg-black" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
        {block.settings.playback === 'loop' ? (
          <LoopVideo {...shared} playLabel={ctx.globals.labels.play} pauseLabel={ctx.globals.labels.pause} />
        ) : (
          <video {...shared} controls playsInline preload={poster ? 'none' : 'metadata'} aria-label={video.alt || title || undefined} />
        )}
      </div>
    </Section>
  );
}

const COLUMNS: Record<number, string> = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4', 5: 'sm:grid-cols-2 lg:grid-cols-5' };

export function Features({ block, level }: BlockProps<'features'>) {
  const { items, ...intro } = block.data;
  const { layout, align } = block.settings;
  const item = below(intro.title, level);
  if (layout === 'list') {
    return (
      <Section block={block}>
        <div className="grid text-left lg:grid-cols-12">
          <div className="column lg:col-span-4"><div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]"><Intro data={intro} level={level} stacked /></div></div>
          <ul className="big-list lg:col-span-7 lg:col-start-6">
            {items.map((point, i) => (
              <li key={i}>
                <Heading level={item} className="big-list-word" lit>{point.title}</Heading>
                {point.text && <p className="mt-3 max-w-xl text-soft">{point.text}</p>}
              </li>
            ))}
          </ul>
        </div>
      </Section>
    );
  }
  return (
    <Section block={block}>
      <Intro data={intro} level={level} center={align === 'center'} />
      {items.length > 0 && layout === 'sentences' && (
        <ul className="sentences">
          {items.map((point, i) => (
            <li key={i}>
              <Heading level={item} className="t-h3 flex items-center gap-4"><Marker />{point.title}</Heading>
              {point.text && <p className="sentence"><Lit>{point.text}</Lit></p>}
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && layout === 'steps' && (
        <ul className="stairs" style={{ '--n': items.length } as CSSProperties}>
          {items.map((point, i) => (
            <li key={i} style={{ '--i': i } as CSSProperties}>
              <Heading level={item} className="t-h2">{point.title}</Heading>
              {point.text && <p className="t-lead">{point.text}</p>}
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && layout === 'rows' && (
        <ul>
          {items.map((point, i) => (
            <li key={i} className="grid gap-4 border-t border-rule py-9 text-left lg:grid-cols-12 lg:items-baseline lg:py-12">
              <Heading level={item} className="t-h2 lg:col-span-6" lit>{point.title}</Heading>
              {point.text && <p className="t-lead lg:col-span-5 lg:col-start-8">{point.text}</p>}
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && layout === 'columns' && (
        <ul className={`grid gap-x-8 gap-y-12 ${COLUMNS[items.length] ?? COLUMNS[3]}`}>
          {items.map((point, i) => (
            <li key={i} className="border-t-2 border-fg pt-5">
              <Heading level={item} className="t-h3">{point.title}</Heading>
              {point.text && <p className="mt-3 text-soft">{point.text}</p>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function Process({ block, level }: BlockProps<'process'>) {
  const { steps, ...intro } = block.data;
  const { layout, align } = block.settings;
  const item = below(intro.title, level);
  if (layout === 'journey') {
    return (
      <Section block={block}>
        <Intro data={intro} level={level} center={align === 'center'} />
        <ol className="journey">
          {steps.map((step, i) => (
            <li key={i}>
              <span aria-hidden className="journey-line"><Marker /></span>
              <Heading level={item} className="journey-word">{step.title}</Heading>
              <p className="journey-text"><strong className="mr-3 text-accent-text tabular-nums">{number(i)}</strong>{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>
    );
  }
  const down = layout === 'down';
  return (
    <Section block={block}>
      <Intro data={intro} level={level} center={align === 'center'} />
      <ol className={down ? 'space-y-14 border-l-2 border-rule text-left' : `path grid gap-y-12 text-left ${COLUMNS[steps.length] ?? 'sm:grid-cols-2 lg:grid-cols-4'}`} style={{ '--n': steps.length } as CSSProperties}>
        {steps.map((step, i) => (
          <li key={i} className={down ? 'relative grid gap-3 pl-8 lg:grid-cols-12 lg:pl-14' : 'column pt-9 pr-8'} style={{ '--i': i } as CSSProperties}>
            <span className={down ? 'absolute top-2 -left-2' : 'path-stop'}><Marker /></span>
            <Heading level={item} className={`t-h3 ${down ? 'lg:col-span-4' : ''}`}><span className="mr-3 text-accent-text tabular-nums">{i + 1}</span>{step.title}</Heading>
            {step.text && <p className={`text-soft ${down ? 'lg:col-span-6' : 'mt-3 max-w-xs'}`}>{step.text}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function CallToAction({ block, level, ctx }: BlockProps<'cta'>) {
  const shared = ctx.globals.cta;
  const title = block.data.title || shared.title;
  const text = block.data.text || shared.text;
  const link = isFilled(block.data.link) ? block.data.link : shared.link;
  const image = block.settings.picture ? block.data.image ?? shared.image : null;
  const center = block.settings.align === 'center';
  if (!title) return null;
  return (
    <Section block={block} backdrop={image && <Backdrop image={image} settings={block.settings} labels={ctx.globals.labels} />}>
      <div className={`grid gap-10 ${center ? 'justify-items-center' : image ? '' : 'lg:grid-cols-12 lg:gap-y-16'}`}>
        <Heading level={level} className={`${headlineSize(title, 36)} ${center ? 'max-w-5xl' : image ? 'max-w-[max(8em,calc(1em*var(--word)))]' : 'lg:col-span-11'}`}>{title}</Heading>
        <div className={center ? 'max-w-2xl' : image ? 'max-w-lg' : 'lg:col-span-5 lg:col-start-7'}>
          {text && <p className="t-lead">{text}</p>}
          <p className="mt-8 empty:hidden"><Button link={link} /></p>
        </div>
      </div>
    </Section>
  );
}

export function Faq({ block, level }: BlockProps<'faq'>) {
  const { items, title, text } = block.data;
  if (!items.length) return null;
  return (
    <Section block={block}>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="column space-y-6 lg:col-span-4">
          {title && <Heading level={level} className="t-h2">{title}</Heading>}
          {text && <p className="t-lead">{text}</p>}
        </div>
        <div className="text-left lg:col-span-7 lg:col-start-6">
          {items.map((item, i) => (
            <details key={i} className="group border-t border-rule last:border-b">
              <summary className="t-h3 flex cursor-pointer list-none items-start justify-between gap-6 py-7 [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden className="relative mt-2 size-4 shrink-0">
                  <span className="absolute top-1/2 h-0.75 w-full -translate-y-1/2 bg-accent" />
                  <span className="absolute left-1/2 h-full w-0.75 -translate-x-1/2 bg-accent transition-transform group-open:scale-y-0" />
                </span>
              </summary>
              <RichText text={item.answer} level={below(title, level)} className="pb-8 text-soft" />
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function LongText({ block, level, ctx }: BlockProps<'text'>) {
  const { title, body } = block.data;
  return (
    <Section block={block}>
      {title && <Heading level={level} className={`mb-12 text-left lg:mb-16 ${level === 1 ? 't-h1' : 't-h2'}`}>{title}</Heading>}
      <div className="reading text-left">
        <Contents text={body} label={ctx.globals.labels.contents} />
        <RichText text={body} level={below(title, level)} className="text-lg text-soft" />
      </div>
    </Section>
  );
}
