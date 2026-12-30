import type { CSSProperties } from 'react';
import CategoryFilter from '@/components/CategoryFilter';
import SmartLink from '@/components/SmartLink';
import { listed, type PostSummary } from '@/lib/content';
import type { Project, Service } from '../collections';
import type { Globals } from '../documents';
import type { BlockProps } from './content';
import { Backdrop, Frame, Heading, Intro, Picture, RichText, Section, below, formatDate, headlineSize, number, type Level } from './parts';

type Labels = Globals['labels'];

/* ---------- services ---------- */
const PANELS = ['bg-ink text-white', 'bg-accent-fill text-white', 'bg-ink-2 text-white'];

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
  return (
    <Section block={block}>
      <Intro data={block.data} level={level} center={align === 'center'} />
      {layout === 'list' && <ServiceList services={services} level={item} />}
      {layout === 'panels' && <ServicePanels services={services} level={item} label={label} />}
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
            {s.image ? <Picture image={s.image} sizes="(min-width: 64rem) 50vw, 100vw" className="wipe" /> : <span aria-hidden className={`wipe ${PANELS[i % 3]}`} />}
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

function ServicePanels({ services, level, label }: { services: Service[]; level: Level; label: string }) {
  return (
    <ul className="space-y-16 text-left lg:space-y-28">
      {services.map((s, i) => (
        <li key={s.id} className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className={`relative flex aspect-4/3 items-end overflow-clip lg:col-span-7 ${i % 2 ? 'lg:order-last lg:col-start-6' : ''} ${s.image ? '' : PANELS[i % 3]}`}>
            {s.image ? (
              <Frame image={s.image} sizes="(min-width: 64rem) 58vw, 100vw" className="size-full" />
            ) : (
              <span aria-hidden className="-mb-[0.14em] ml-[0.06em] text-[clamp(9rem,28vw,26rem)] leading-none font-extrabold tracking-tighter">{number(i)}</span>
            )}
          </div>
          <div className={`lg:col-span-4 ${i % 2 ? 'lg:col-start-1' : 'lg:col-start-9'}`}>
            {s.image && <p className="mb-3 font-semibold text-soft tabular-nums">{number(i)}</p>}
            <Heading level={level} className="t-h2">{s.title}</Heading>
            <p className="t-lead mt-5">{s.summary}</p>
            {s.capabilities.length > 0 && (
              <ul className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {s.capabilities.map((c, k) => <li key={k} className="border-t border-rule pt-2">{c.title}</li>)}
              </ul>
            )}
            {label && <p className="mt-8"><SmartLink href={`/services/${s.slug}`} className="link" aria-label={`${label}: ${s.title}`}>{label}</SmartLink></p>}
          </div>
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
  return (
    <Section block={block}>
      <Intro data={intro} level={level} center={align === 'center'} />
      {!projects.length && <RichText text={empty} level={item} className="t-lead max-w-2xl" />}
      {projects.length > 0 && show === 'all' && (
        <CategoryFilter
          items={projects.map((p) => ({ key: p.id, category: p.category, node: <ProjectCard project={p} level={item} label={labels.project} /> }))}
          all={labels.all}
          label={labels.filter}
          className="project-grid text-left"
        />
      )}
    </Section>
  );
}

function ProjectVisual({ project, sizes }: { project: Project; sizes: string }) {
  if (!project.cover) return <span aria-hidden className="flex size-full items-end bg-ink p-6 text-white"><span className="t-h2">{project.title}</span></span>;
  return <Picture image={project.cover} sizes={sizes} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-104" />;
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

function ProjectCard({ project: p, level, label }: { project: Project; level: Level; label: string }) {
  return (
    <SmartLink href={`/portfolio/${p.slug}`} className="group block">
      <span className="frame h-[clamp(16rem,34vw,32rem)]"><ProjectVisual project={p} sizes="(min-width: 64rem) 58vw, 100vw" /></span>
      <span className="mt-5 block font-semibold text-soft">{p.category}</span>
      <Heading level={level} className="t-h3 mt-1">{p.title}</Heading>
      <span className="mt-2 block max-w-xl text-soft">{p.summary}</span>
      {label && <span className="mt-4 block"><span className="link">{label}</span></span>}
    </SmartLink>
  );
}

export function RelatedProjects({ project, projects, labels }: { project: Project; projects: Project[]; labels: Labels }) {
  const related = projects.filter((p) => p.id !== project.id && p.category === project.category).slice(0, 2);
  if (!related.length) return null;
  return (
    <section className="section" data-bg="mist">
      <div className="container-page">
        {labels.relatedProjects && <h2 className="t-h2 mb-12">{labels.relatedProjects}</h2>}
        <ul className="project-grid">{related.map((p) => <li key={p.id}><ProjectCard project={p} level={below(labels.relatedProjects, 2)} label={labels.project} /></li>)}</ul>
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
  const card = (p: PostSummary) => <ArticleCard post={p} level={item} label={labels.article} />;
  return (
    <Section block={block}>
      <Intro data={intro} level={level} center={align === 'center'} />
      {!posts.length && <RichText text={empty} level={item} className="t-lead max-w-2xl" />}
      {posts.length > 0 && show === 'latest' && <ul className="article-lead text-left">{posts.slice(0, 3).map((p) => <li key={p.id}>{card(p)}</li>)}</ul>}
      {posts.length > 0 && show === 'all' && (
        <CategoryFilter items={posts.map((p) => ({ key: p.id, category: p.category, node: card(p) }))} all={labels.all} label={labels.filter} className="article-grid text-left" />
      )}
    </Section>
  );
}

function ArticleCard({ post: p, level, label }: { post: PostSummary; level: Level; label: string }) {
  return (
    <SmartLink href={`/insights/${p.slug}`} className="article group block border-t-2 border-fg pt-5">
      {p.cover && (
        <span className="frame mb-6 aspect-16/10">
          <Picture image={p.cover} sizes="(min-width: 64rem) 58vw, 100vw" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-104" />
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
  const others = posts.filter((p) => p.id !== post.id);
  const related = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 2);
  if (!related.length) return null;
  return (
    <section className="section" data-bg="mist">
      <div className="container-page">
        {labels.relatedArticles && <h2 className="t-h2 mb-12">{labels.relatedArticles}</h2>}
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">{related.map((p) => <li key={p.id}><ArticleCard post={p} level={below(labels.relatedArticles, 2)} label={labels.article} /></li>)}</ul>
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
