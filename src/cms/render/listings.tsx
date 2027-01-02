import type { CSSProperties } from 'react';
import CategoryFilter from '@/components/CategoryFilter';
import { Marker } from '@/components/Marker';
import SmartLink from '@/components/SmartLink';
import { listed, type PostSummary } from '@/lib/content';
import type { Project, Service } from '../collections';
import { isShown, type Block } from '../blocks';
import type { Globals } from '../documents';
import { getServicePages } from '../store';
import type { BlockProps, Context } from './content';
import { Backdrop, Frame, Heading, Intro, Picture, RichText, Section, below, formatDate, headlineSize, number, type Level } from './parts';

type Labels = Globals['labels'];

/* ---------- services ---------- */
export async function Services({ block, level, ctx }: BlockProps<'services'>) {
  const services = (await listed('services', ctx.draft)).filter((s) => s.id !== ctx.service?.id);
  if (!services.length) return null;
  const { layout, align } = block.settings;
  const item = below(block.data.title, level);
  const label = ctx.globals.labels.service;
  if (layout === 'stage') {
    return (
      <Section block={block} flush>
        <div className="stage" style={{ '--n': services.length } as CSSProperties}>
          <div className="stage-intro"><Intro data={block.data} level={level} stacked /></div>
          <ServiceStage services={services} level={item} label={label} />
        </div>
      </Section>
    );
  }
  if (layout === 'panels' || layout === 'wall') {
    return (
      <Section block={block} flush>
        <div className="container-page pt-section empty:hidden"><Intro data={block.data} level={level} center={align === 'center'} /></div>
        {layout === 'panels' ? <ServicePanels services={services} level={item} ctx={ctx} /> : <ServiceWall services={services} level={item} />}
      </Section>
    );
  }
  return (
    <Section block={block}>
      <Intro data={block.data} level={level} center={align === 'center'} />
      {layout === 'list' && <ServiceList services={services} level={item} />}
      {layout === 'grid' && <ServiceGrid services={services} level={item} label={label} />}
    </Section>
  );
}

// The pictures lie on top of each other and stay in view while the list moves past them.
// Motion.tsx marks the service that has been reached or is pointed at.
function ServiceStage({ services, level, label }: { services: Service[]; level: Level; label: string }) {
  return (
    <ul>
      {services.map((s, i) => (
        <li key={s.id} style={{ '--i': i } as CSSProperties}>
          <span className="stage-picture">
            {s.image ? <Picture image={s.image} sizes="(min-width: 64rem) 50vw, 100vw" className="wipe" /> : <span aria-hidden className="wipe" />}
          </span>
          <SmartLink href={`/services/${s.slug}`} className="stage-text group" data-item>
            <span className="stage-number">{number(i)}</span>
            <Heading level={level} className="t-h2">{s.title}</Heading>
            <span className="t-lead mt-4 block max-w-md">{s.summary}</span>
            {label && <span className="mt-6 block"><span className="link">{label}</span></span>}
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

function ServiceList({ services, level }: { services: Service[]; level: Level }) {
  return (
    <ul className="border-b border-rule text-left">
      {services.map((s, i) => (
        <li key={s.id} className="border-t border-rule">
          <SmartLink href={`/services/${s.slug}`} className="group relative grid items-baseline gap-x-8 gap-y-2 py-7 lg:grid-cols-12 lg:py-9">
            <span className="font-semibold text-soft tabular-nums">{number(i)}</span>
            <Heading level={level} className="t-h2 transition-transform duration-500 ease-out lg:col-span-7 lg:group-hover:translate-x-5 lg:group-focus-visible:translate-x-5">{s.title}</Heading>
            <p className="text-soft lg:col-span-4">{s.summary}</p>
            <span aria-hidden className="absolute -bottom-px left-0 h-1 w-full origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

// One service per screen, with the picture and the background that open its own page. Every second
// picture is turned round, so the text changes sides.
async function ServicePanels({ services, level, ctx }: { services: Service[]; level: Level; ctx: Context }) {
  const { labels } = ctx.globals;
  const pages = await getServicePages(services, ctx.draft);
  return (
    <ul className="scenes">
      {services.map((s, i) => {
        const opening = pages[i].blocks.find((b) => b.type === 'hero' && isShown(b) && b.settings.layout === 'cover' && b.data.image) as Block<'hero'> | undefined;
        return (
          <li key={s.id} className="section panel service-panel" data-bg={opening?.settings.background ?? 'black'} data-pin data-turned={i % 2 === 1 || undefined}>
            {opening ? <Backdrop image={opening.data.image} settings={opening.settings} labels={labels} /> : s.image && <div className="backdrop service-square" data-shade="light"><Picture image={s.image} sizes="(min-width: 64rem) 55vw, 100vw" /></div>}
            <div className="container-page relative">
              <p className="service-number">{number(i)}</p>
              <Heading level={level} className={headlineSize(s.title, 24)}>{s.title}</Heading>
              <p className="t-lead mt-6 max-w-lg lg:mt-8">{s.summary}</p>
              {s.capabilities.length > 0 && <ul className="service-parts">{s.capabilities.map((c, k) => <li key={k}>{c.title}</li>)}</ul>}
              {labels.service && <p className="mt-9"><SmartLink href={`/services/${s.slug}`} className="btn" aria-label={`${labels.service}: ${s.title}`}>{labels.service}</SmartLink></p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ServiceWall({ services, level }: { services: Service[]; level: Level }) {
  return (
    <ul className="wall" data-row={services.length < 6 || undefined} style={{ '--n': services.length } as CSSProperties}>
      {services.map((s, i) => (
        <li key={s.id}>
          <SmartLink href={`/services/${s.slug}`} className="wall-link group on-dark">
            {s.image && <Frame image={s.image} sizes={`(min-width: 64rem) ${!i && services.length > 5 ? 58 : 50}vw, 100vw`} className="wall-picture" />}
            <span className="wall-text">
              <Heading level={level} className="wall-title">{s.title}</Heading>
              <span className="mt-2 block text-soft">{s.summary}</span>
            </span>
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

function ServiceGrid({ services, level, label }: { services: Service[]; level: Level; label: string }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 text-left sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s) => (
        <li key={s.id} className="border-t-2 border-fg pt-5">
          <SmartLink href={`/services/${s.slug}`} className="group flex h-full flex-col">
            <Heading level={level} className="t-h3">{s.title}</Heading>
            <p className="mt-3 mb-6 text-soft">{s.summary}</p>
            {label && <span className="mt-auto"><span className="link">{label}</span></span>}
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

/* ---------- projects ---------- */
export async function Projects({ block, level, ctx }: BlockProps<'projects'>) {
  const { category, empty, ...intro } = block.data;
  const wanted = category.toLowerCase();
  const projects = (await listed('projects', ctx.draft)).filter((p) => !wanted || p.category.toLowerCase() === wanted);
  if (!projects.length && !empty) return null;
  const { show, align } = block.settings;
  const { labels } = ctx.globals;
  const item = below(intro.title, level);
  if (projects.length > 0 && show === 'featured') {
    return (
      <Section block={block} flush>
        <div className="container-page pt-section"><Intro data={intro} level={level} center={align === 'center'} /></div>
        <ul>{projects.slice(0, 4).map((p) => <ProjectPanel key={p.id} project={p} level={item} labels={labels} />)}</ul>
      </Section>
    );
  }
  if (!projects.length) {
    return (
      <Section block={block}>
        <Intro data={intro} level={level} center={align === 'center'} />
        <Nothing text={empty} level={item} />
      </Section>
    );
  }
  return (
    <Section block={block} flush>
      <div className="py-section">
        <div className="container-page"><Intro data={intro} level={level} center={align === 'center'} /></div>
        <CategoryFilter
          items={projects.map((p, i) => ({ key: p.id, category: p.category, node: <ProjectTile project={p} level={item} label={labels.projectTile} wide={i % 5 === 0} /> }))}
          all={labels.all}
          label={labels.filter}
          controls="container-page"
          className="tiles"
        />
      </div>
    </Section>
  );
}

// The message of an empty list. It has the place to itself, so it is large.
function Nothing({ text, level }: { text: string; level: Level }) {
  return (
    <div className="grid gap-10 text-left lg:grid-cols-12">
      <span aria-hidden className="accent-line lg:col-span-3 lg:mt-7"><Marker /></span>
      <RichText text={text} level={level} className="nothing lg:col-span-9 lg:col-start-4" />
    </div>
  );
}

// One project per screen. Each panel stays in place while the next one moves over it, if it fits
// the screen (Motion.tsx checks that).
function ProjectPanel({ project: p, level, labels }: { project: Project; level: Level; labels: Labels }) {
  return (
    <li className="section panel" data-bg="black" data-pin>
      {(p.cover || p.video) && <Backdrop image={p.cover} video={p.video} settings={{ shade: 'panel', focus: 'center' }} labels={labels} />}
      <SmartLink href={`/portfolio/${p.slug}`} className="group panel-link" data-cursor>
        <span className="container-page relative grid items-end gap-x-8 gap-y-5 lg:grid-cols-12">
          <span className="block lg:col-span-8">
            <span className="panel-label">{[p.category, p.industry].filter(Boolean).map((text) => <span key={text}>{text}</span>)}</span>
            <Heading level={level} className={`${headlineSize(p.title, 26)} mt-5`}>{p.title}</Heading>
          </span>
          <span className="block lg:col-span-4">
            <span className="t-lead block">{p.summary}</span>
            {labels.project && <span className="mt-6 block"><span className="link">{labels.project}</span></span>}
          </span>
        </span>
        <span aria-hidden className="cursor" />
      </SmartLink>
    </li>
  );
}

// One of several projects. How large it is depends on its place in the list (scenes.css); its
// picture keeps close to its own proportions.
function ProjectTile({ project: p, level, label, wide }: { project: Project; level: Level; label: string; wide?: boolean }) {
  const ratio = p.cover ? p.cover.width / p.cover.height : 1.5;
  return (
    <SmartLink href={`/portfolio/${p.slug}`} className="tile group" style={{ '--ratio': ratio } as CSSProperties} data-upright={ratio < 1.2 || undefined}>
      <span className="tile-picture frame" data-cursor>
        {p.cover ? <Picture image={p.cover} sizes={wide ? '100vw' : '(min-width: 48rem) 60vw, 100vw'} className="size-full object-cover" /> : <span className="tile-blank"><Marker /></span>}
        <span aria-hidden className="cursor" />
      </span>
      <span className="tile-text">
        <span className="tile-name">
          <span className="panel-label"><span>{p.category}</span></span>
          <Heading level={level} className="tile-title">{p.title}</Heading>
        </span>
        <span className="tile-more">
          <span className="block text-soft">{p.summary}</span>
          {label && <span className="mt-4 block"><span className="link">{label}</span></span>}
        </span>
      </span>
    </SmartLink>
  );
}

// Up to two others, first those of the same category.
const relatedTo = <R extends { id: string; category: string }>(record: R, records: R[]) => {
  const others = records.filter((r) => r.id !== record.id);
  return [...others.filter((r) => r.category === record.category), ...others.filter((r) => r.category !== record.category)].slice(0, 2);
};

export function RelatedProjects({ project, projects, labels }: { project: Project; projects: Project[]; labels: Labels }) {
  const related = relatedTo(project, projects);
  if (!related.length) return null;
  return (
    <section className="section" data-bg="mist" data-flush>
      <div className="py-section" data-animate="reveal">
        {labels.relatedProjects && <h2 className="t-h2 container-page mb-12">{labels.relatedProjects}</h2>}
        <ul className="tiles" data-related>{related.map((p) => <li key={p.id}><ProjectTile project={p} level={below(labels.relatedProjects, 2)} label={labels.project} /></li>)}</ul>
      </div>
    </section>
  );
}

/* ---------- articles ---------- */
export async function Insights({ block, level, ctx }: BlockProps<'insights'>) {
  const { empty, ...intro } = block.data;
  const posts = await listed('posts', ctx.draft);
  if (!posts.length && !empty) return null;
  const { show, align } = block.settings;
  const { labels } = ctx.globals;
  const item = below(intro.title, level);
  if (!posts.length || show === 'latest') {
    return (
      <Section block={block}>
        <Intro data={intro} level={level} center={align === 'center'} />
        {posts.length ? <ul className="article-lead text-left">{posts.slice(0, 3).map((p, i) => <li key={p.id}><ArticleCard post={p} level={item} label={labels.article} sizes={`(min-width: 64rem) ${i ? 31 : 54}vw, 92vw`} /></li>)}</ul> : <Nothing text={empty} level={item} />}
      </Section>
    );
  }
  return (
    <Section block={block} flush>
      <div className="py-section">
        <div className="container-page"><Intro data={intro} level={level} center={align === 'center'} /></div>
        <CategoryFilter
          items={posts.map((p, i) => ({ key: p.id, category: p.category, node: <Story post={p} level={item} label={labels.story} wide={!i} /> }))}
          all={labels.all}
          label={labels.filter}
          controls="container-page"
          className="stories"
        />
      </div>
    </Section>
  );
}

// One of all articles. The first one is laid out like the cover of a magazine (scenes.css).
function Story({ post: p, level, label, wide }: { post: PostSummary; level: Level; label: string; wide: boolean }) {
  return (
    <SmartLink href={`/insights/${p.slug}`} className="story group">
      {p.cover && <Frame image={p.cover} sizes={wide ? '100vw' : '(min-width: 48rem) 60vw, 100vw'} className="story-picture" />}
      <span className="story-text">
        <span className="story-facts"><span className="panel-label"><span>{p.category}</span></span><time dateTime={p.published_at}>{formatDate(p.published_at)}</time></span>
        <Heading level={level} className="story-title">{p.title}</Heading>
        <span className="mt-4 block max-w-xl text-soft">{p.excerpt}</span>
        {label && <span className="mt-5 block"><span className="link">{label}</span></span>}
      </span>
    </SmartLink>
  );
}

function ArticleCard({ post: p, level, label, sizes }: { post: PostSummary; level: Level; label: string; sizes: string }) {
  return (
    <SmartLink href={`/insights/${p.slug}`} className="article group block border-t-2 border-fg pt-5">
      {p.cover && (
        <span className="frame mb-6 aspect-16/10">
          <Picture image={p.cover} sizes={sizes} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-104" />
        </span>
      )}
      <span className="block">
        <span className="flex flex-wrap gap-x-6 text-soft"><span className="font-semibold text-accent-text">{p.category}</span><time dateTime={p.published_at}>{formatDate(p.published_at)}</time></span>
        <Heading level={level} className="article-title t-h3 mt-3">{p.title}</Heading>
        <span className="mt-3 block max-w-2xl text-soft">{p.excerpt}</span>
        {label && <span className="mt-5 block"><span className="link">{label}</span></span>}
      </span>
    </SmartLink>
  );
}

export function RelatedArticles({ post, posts, labels }: { post: PostSummary; posts: PostSummary[]; labels: Labels }) {
  const related = relatedTo(post, posts);
  if (!related.length) return null;
  return (
    <section className="section" data-bg="mist">
      <div className="container-page">
        {labels.relatedArticles && <h2 className="t-h2 mb-12">{labels.relatedArticles}</h2>}
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">{related.map((p) => <li key={p.id}><ArticleCard post={p} level={below(labels.relatedArticles, 2)} label={labels.article} sizes="(min-width: 40rem) 45vw, 92vw" /></li>)}</ul>
      </div>
    </section>
  );
}

/* ---------- figures, clients, testimonials: from the site settings ---------- */
export function Stats({ block, level, ctx }: BlockProps<'stats'>) {
  const stats = ctx.globals.stats.items.filter((s) => s.show && s.value && s.label);
  if (!stats.length) return null;
  return (
    <Section block={block}>
      <Intro data={block.data} level={level} center={block.settings.align === 'center'} />
      <ul className="figures" data-many={stats.length > 2 || undefined}>
        {stats.map((s, i) => (
          <li key={i}>
            <strong className="t-figure" style={{ '--chars': s.value.length } as CSSProperties}>{s.value}</strong>
            <span className="mt-3 block max-w-64 text-(length:--text-lead) text-soft">{s.label}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Clients({ block, level, ctx }: BlockProps<'clients'>) {
  const clients = ctx.globals.clients.items.filter((c) => c.show && c.logo);
  if (!clients.length) return null;
  return (
    <Section block={block}>
      <Intro data={block.data} level={level} center={block.settings.align === 'center'} />
      <ul className="grid grid-cols-2 items-center gap-x-10 gap-y-14 sm:grid-cols-3 lg:grid-cols-5">
        {clients.map((c, i) => {
          const logo = <Picture image={{ ...c.logo!, alt: c.logo!.alt || c.name }} sizes="12rem" className="h-14 w-full object-contain" />;
          return <li key={i}>{c.href ? <SmartLink href={c.href} className="block">{logo}</SmartLink> : logo}</li>;
        })}
      </ul>
    </Section>
  );
}

export function Testimonials({ block, level, ctx }: BlockProps<'testimonials'>) {
  const quotes = ctx.globals.testimonials.items.filter((t) => t.show && t.quote && t.name);
  if (!quotes.length) return null;
  return (
    <Section block={block}>
      <Intro data={block.data} level={level} center={block.settings.align === 'center'} />
      <ul className={`grid gap-14 text-left ${quotes.length > 1 ? 'lg:grid-cols-2' : ''}`}>
        {quotes.map((t, i) => (
          <li key={i}>
            <figure>
              <blockquote className={quotes.length > 1 ? 't-h3' : 't-h2'}><p>{t.quote}</p></blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                {t.photo && <Picture image={t.photo} sizes="4rem" className="size-14 rounded-full object-cover" />}
                <span><strong className="block">{t.name}</strong>{t.role && <span className="text-soft">{t.role}</span>}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
