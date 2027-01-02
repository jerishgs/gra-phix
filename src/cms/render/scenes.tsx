import type { CSSProperties, ReactNode } from 'react';
import CampaignMixer from '@/components/CampaignMixer';
import Logo from '@/components/Logo';
import { Marker } from '@/components/Marker';
import type { BlockProps } from './content';
import { Frame, Heading, Intro, Picture, Section, TextLink, below, frameRatio, type Level } from './parts';

// Sections built around one moving picture. Their looks and movement are in scenes.css. All of
// them are complete without movement: that only decides when the visitor sees what.

type IntroData = Parameters<typeof Intro>[0]['data'];

// Above a scene that reaches the edges of the screen.
const Above = ({ data, level, center }: { data: IntroData; level: Level; center: boolean }) => (
  <div className="container-page pt-section empty:hidden"><Intro data={data} level={level} center={center} /></div>
);

export function Expand({ block, level }: BlockProps<'expand'>) {
  const { items, ...intro } = block.data;
  const item = below(intro.title, level);
  return (
    <Section block={block} flush>
      <Above data={intro} level={level} center={block.settings.align === 'center'} />
      <ul className="expand" style={{ '--n': items.length } as CSSProperties}>
        {items.map((part, i) => (
          <li key={i} className="on-dark" style={{ '--i': i } as CSSProperties} data-item>
            {part.image && <Picture image={part.image} sizes="(min-width: 64rem) 60vw, 100vw" className="expand-picture" />}
            <div className="expand-text">
              <Heading level={item} className="expand-word">{part.title}</Heading>
              {part.text && <p className="mt-3 text-pretty">{part.text}</p>}
              <p className="mt-4 empty:hidden"><TextLink link={part.link} /></p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Chain({ block, level }: BlockProps<'chain'>) {
  const { items, ...intro } = block.data;
  const item = below(intro.title, level);
  return (
    <Section block={block}>
      <Intro data={intro} level={level} center={block.settings.align === 'center'} />
      <div className="chain">
        <ul className="chain-points" style={{ '--n': items.length } as CSSProperties}>
          {items.map((point, i) => (
            <li key={i}>
              <Heading level={item} className="chain-name">{point.title}</Heading>
              {point.text && <p className="chain-text">{point.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

// In the moving row (scenes.css) a picture takes 63 % of the height of the screen, every second one 52 %.
const gallerySizes = (ratio: number, i: number) => `(min-width: 64rem) and (min-aspect-ratio: 1/1) ${Math.round((i % 2 ? 52 : 63) * ratio)}vh, (min-width: 48rem) ${Math.round(42 * ratio)}vw, ${ratio < 1 ? 76 : 100}vw`;

export function Gallery({ block, level }: BlockProps<'gallery'>) {
  const { items, ...intro } = block.data;
  const item = below(intro.title, level);
  // The moving row is one screen high, also on low screens, so a longer introduction stands above it.
  const long = intro.title.length > 30 || intro.text.length > 90;
  return (
    <Section block={block} flush>
      {long && <Above data={intro} level={level} center={block.settings.align === 'center'} />}
      <div className="gallery" style={{ '--n': items.length } as CSSProperties}>
        <div className="gallery-view">
          <div className="gallery-row">
            {!long && <div className="gallery-intro empty:hidden"><Intro data={intro} level={level} stacked /></div>}
            <ul>
              {items.map(({ image, title, text }, i) => image && (
                <li key={i} style={{ '--ratio': frameRatio(image) } as CSSProperties} data-upright={image.height > image.width || undefined}>
                  <Frame image={image} sizes={gallerySizes(frameRatio(image), i)} className="gallery-picture" />
                  <div className="gallery-text">
                    {title && <Heading level={item} className="t-h3">{title}</Heading>}
                    {text && <p className="text-soft">{text}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

export function Feed({ block, level }: BlockProps<'feed'>) {
  const { posts, profile, ...intro } = block.data;
  const shown = posts.filter((p) => p.image);
  // Each wall starts at another post, so the same one never stands beside itself. Few posts are
  // repeated until the walls are full.
  const from = (start: number) => Array.from({ length: shown.length && Math.max(shown.length, 6) }, (_, i) => shown[(i + start) % shown.length].image!);
  return (
    <Section block={block} flush>
      <Above data={intro} level={level} center={block.settings.align === 'center'} />
      <div className="feed">
        {[1, 4, 6, 3].map((start, i) => (
          <div key={i} aria-hidden className="feed-wall">
            {from(start).map((image, k) => <Picture key={k} image={{ ...image, alt: '' }} sizes="24rem" className="aspect-square object-cover" />)}
          </div>
        ))}
        <div className="feed-phone">
          <div className="feed-screen" data-scroller role="group" aria-label={profile || undefined}>
            <ul className="feed-posts">
              {shown.map(({ image, caption }, i) => (
                <li key={i}>
                  <p className="feed-author"><Marker />{profile}</p>
                  <Picture image={image!} sizes="24rem" className="aspect-square w-full object-cover" />
                  {caption && <p className="feed-caption">{caption}</p>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

export function Campaign({ block, level }: BlockProps<'campaign'>) {
  const { label, title, text, note, ...mixer } = block.data;
  return (
    <Section block={block}>
      <Intro data={{ label, title, text }} level={level} center={block.settings.align === 'center'} />
      <figure>
        <CampaignMixer {...mixer} />
        {note && <figcaption className="mt-10 text-sm text-soft">{note}</figcaption>}
      </figure>
    </Section>
  );
}

const COLOURS = ['black', 'red', 'white'] as const;

export function Identity({ block, level, ctx }: BlockProps<'identity'>) {
  const { colours, pick, parts, typeface, voice, images, ...intro } = block.data;
  const { header, seo } = ctx.globals;
  const tile = (name: string, caption: string, content: ReactNode) => (
    <figure className={`board-tile board-${name}`}>
      {content}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
  return (
    <Section block={block} flush>
      <Above data={intro} level={level} center={block.settings.align === 'center'} />
      <div className="identity">
        <fieldset className="container-page colour-pick">
          <legend>{pick}</legend>
          {COLOURS.map((c) => (
            <label key={c} data-colour={c}>
              <input type="radio" name={`${block.id}-colour`} value={c} defaultChecked={c === 'black'} />
              {colours[c]}
            </label>
          ))}
        </fieldset>
        <div className="board">
          {tile('logo', parts.logo, <><Logo tone="light" image={header.logoLight} name={seo.siteName} className="" /><Logo image={header.logoDark} name="" className="" /></>)}
          {tile('symbol', parts.symbol, (
            <svg aria-hidden viewBox="0 0 100 100">
              <path className="board-guides" d="M0 24h100M0 49h100M0 74h100M27.2 0v100M50 0v100M72.8 0v100M27.2 24l45.6 50M72.8 24L27.2 74" />
              <path className="board-mark" d="M50 24L72.8 49 50 74 27.2 49z" />
              <path className="board-line" d="M27.2 82h45.6v5H27.2z" />
            </svg>
          ))}
          {tile('type', parts.typeface, <p style={{ '--chars': typeface.length } as CSSProperties}>{[800, 600, 400, 200].map((w, i) => <span key={w} aria-hidden={i > 0 || undefined} style={{ fontWeight: w }}>{typeface}</span>)}</p>)}
          {tile('pattern', parts.pattern, null)}
          {tile('voice', parts.voice, <p>{voice}</p>)}
        </div>
        {images.length > 0 && (
          <ul className="board-uses" style={{ '--n': images.length } as CSSProperties}>
            {images.map(({ image, caption }, i) => image && (
              <li key={i}>
                <span className="frame"><Picture image={image} sizes={`(min-width: 48rem) ${Math.round(42 * frameRatio(image))}vw, 100vw`} className="size-full object-cover" /></span>
                {caption && <p className="board-caption">{caption}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}

const RESULTS = 5;

export function Search({ block, level }: BlockProps<'search'>) {
  const { items, query, result, note, ...intro } = block.data;
  const item = below(intro.title, level);
  return (
    <Section block={block}>
      <div className="search">
        <figure className="search-side">
          <div className="search-page">
            <p className="search-query"><span style={{ '--chars': query.length } as CSSProperties}><span>{query}</span></span></p>
            <div className="search-results">
              {Array.from({ length: RESULTS - 1 }, (_, i) => <div key={i} aria-hidden className="search-other" style={{ '--i': i } as CSSProperties}><i /><i /><i /></div>)}
              <div className="search-own">
                <p className="line-clamp-1 text-sm text-soft">{result.address}</p>
                <p className="search-title line-clamp-2">{result.title}</p>
                <p className="search-text line-clamp-3">{result.text}</p>
              </div>
            </div>
          </div>
          {note && <figcaption className="mt-5 text-sm text-soft">{note}</figcaption>}
        </figure>
        <div className="search-words">
          <Intro data={intro} level={level} stacked />
          <ul>
            {items.map((point, i) => (
              <li key={i}>
                <Heading level={item} className="t-h2">{point.title}</Heading>
                {point.text && <p className="t-lead mt-4">{point.text}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

export function Devices({ block, level }: BlockProps<'devices'>) {
  const { address, desktop, phone, caption, ...intro } = block.data;
  return (
    <Section block={block}>
      <Intro data={intro} level={level} center={block.settings.align === 'center'} />
      <figure>
        <div className="devices" data-phone={phone ? true : undefined}>
          {desktop && (
            <div className="browser">
              <p className="browser-bar"><Marker /><span>{address}</span></p>
              <div className="browser-page"><Picture image={desktop} sizes="(min-width: 104rem) 87rem, (min-width: 48rem) 83vw, 91vw" /></div>
            </div>
          )}
          {phone && <div className="handheld"><div className="handheld-page"><Picture image={phone} sizes="(min-width: 104rem) 19rem, (min-width: 48rem) 20vw, 30vw" /></div></div>}
        </div>
        {caption && <figcaption className="mt-8 text-sm text-soft">{caption}</figcaption>}
      </figure>
    </Section>
  );
}
