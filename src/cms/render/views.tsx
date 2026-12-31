import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import JsonLd from '@/components/JsonLd';
import PageChange from '@/components/PageChange';
import SmartLink from '@/components/SmartLink';
import { findRecord, findRedirect, listed } from '@/lib/content';
import { articleData, breadcrumbData, organisationData, pageMetadata, serviceData } from '@/lib/seo';
import { newBlock, type Block } from '../blocks';
import { COLLECTIONS, type CollectionName } from '../collections';
import { PAGES, type PageName } from '../documents';
import { getGlobals, getPage, getServicePage } from '../store';
import { Blocks } from './index';
import { CallToAction, type Context } from './content';
import { RelatedArticles, RelatedProjects } from './listings';
import { Picture, RichText, below, formatDate, headlineSize } from './parts';

// Every public page, used both by the website (draft = false) and by the admin preview
// (draft = true), so the preview cannot differ from the site.

// A missing address may belong to a record whose address was changed.
async function load<C extends CollectionName>(collection: C, slug: string, draft: boolean) {
  const record = await findRecord(collection, slug, draft);
  if (record) return record;
  const moved = await findRedirect(`${COLLECTIONS[collection].path}/${slug}`);
  if (!moved) notFound();
  return draft ? redirect(`/admin/preview${moved}`) : permanentRedirect(moved);
}

/* ---------- pages made of sections ---------- */
export async function PageView({ name, draft }: { name: PageName; draft: boolean }) {
  const [page, globals] = await Promise.all([getPage(name, draft), getGlobals(draft)]);
  if (!page) notFound();
  return (
    <PageChange>
      {name === 'home' && <JsonLd data={organisationData(globals)} />}
      <Blocks blocks={page.blocks} ctx={{ draft, globals }} name={PAGES[name].name} />
    </PageChange>
  );
}

export async function pageMeta(name: PageName): Promise<Metadata> {
  const [page, globals] = await Promise.all([getPage(name, false), getGlobals(false)]);
  // Not an empty result: with one, the title disappears as soon as the 404 page is interactive.
  if (!page) notFound();
  return pageMetadata({ path: PAGES[name].path, globals, seo: page.seo, name: name === 'home' ? undefined : PAGES[name].name });
}

/* ---------- services ---------- */
export async function ServiceView({ slug, draft }: { slug: string; draft: boolean }) {
  const service = await load('services', slug, draft);
  const [page, globals] = await Promise.all([getServicePage(service, draft), getGlobals(draft)]);
  const path = `/services/${service.slug}`;
  return (
    <PageChange>
      <JsonLd data={serviceData(globals, service.title, service.intro, path)} />
      <JsonLd data={breadcrumbData(PAGES.services, { name: service.title, path })} />
      <Blocks blocks={page.blocks} ctx={{ draft, globals, service }} name={service.title} />
    </PageChange>
  );
}

export async function serviceMeta(slug: string): Promise<Metadata> {
  const service = await load('services', slug, false);
  const [page, globals] = await Promise.all([getServicePage(service, false), getGlobals(false)]);
  return pageMetadata({ path: `/services/${service.slug}`, globals, seo: page.seo, name: service.title, description: service.intro, image: service.image });
}

/* ---------- projects ---------- */
export async function ProjectView({ slug, draft }: { slug: string; draft: boolean }) {
  const project = await load('projects', slug, draft);
  const [projects, globals] = await Promise.all([listed('projects', draft), getGlobals(draft)]);
  const { labels } = globals;
  const facts = [
    [labels.client, project.client],
    [labels.industry, project.industry],
  ].filter(([label, value]) => label && value);
  const images = project.gallery.flatMap((g) => (g.image ? [g.image] : []));
  return (
    <PageChange>
      <JsonLd data={breadcrumbData(PAGES.portfolio, { name: project.title, path: `/portfolio/${project.slug}` })} />
      <article>
        <DetailHeader back={PAGES.portfolio} category={project.category} title={project.title} text={project.summary}>
          {facts.length > 0 && (
            <dl className="flex flex-wrap gap-x-12 gap-y-5">
              {facts.map(([label, value], i) => <div key={i}><dt className="text-soft">{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>)}
            </dl>
          )}
        </DetailHeader>
        {project.cover && <Picture image={project.cover} sizes="100vw" className="h-auto w-full" preload />}
        <Chapters items={[[labels.overview, project.overview], [labels.challenge, project.challenge], [labels.strategy, project.strategy], [labels.execution, project.execution]]} />
        {images.length > 0 && (
          <section className="section pt-0!" aria-label={labels.gallery || undefined}>
            <ul className="container-page project-grid">
              {images.map((image, i) => <li key={i} className="self-center"><Picture image={image} sizes="(min-width: 64rem) 58vw, 100vw" className="h-auto w-full" /></li>)}
            </ul>
          </section>
        )}
        <Chapters items={[[labels.outcome, project.outcome]]} />
      </article>
      <RelatedProjects project={project} projects={projects} labels={labels} />
      <ClosingCall ctx={{ draft, globals }} />
    </PageChange>
  );
}

export async function projectMeta(slug: string): Promise<Metadata> {
  const [project, globals] = await Promise.all([load('projects', slug, false), getGlobals(false)]);
  return pageMetadata({ path: `/portfolio/${project.slug}`, globals, seo: project.seo, name: project.title, description: project.summary, image: project.cover });
}

/* ---------- articles ---------- */
export async function ArticleView({ slug, draft }: { slug: string; draft: boolean }) {
  const post = await load('posts', slug, draft);
  const [posts, globals] = await Promise.all([listed('posts', draft), getGlobals(draft)]);
  const { labels } = globals;
  const path = `/insights/${post.slug}`;
  return (
    <PageChange>
      <JsonLd data={articleData(globals, post, path)} />
      <JsonLd data={breadcrumbData(PAGES.insights, { name: post.title, path })} />
      <article>
        <DetailHeader back={PAGES.insights} category={post.category} title={post.title} text={post.excerpt}>
          <p className="text-soft">
            {labels.by} <strong className="text-fg">{post.author || globals.seo.siteName}</strong>
            {post.published_at && <time dateTime={post.published_at} className="block">{formatDate(post.published_at)}</time>}
          </p>
        </DetailHeader>
        {post.cover && <Picture image={post.cover} sizes="100vw" className="h-auto w-full" preload />}
        <div className="section">
          <div className="container-page"><RichText text={post.body} level={2} className="mx-auto max-w-3xl text-lg" /></div>
        </div>
      </article>
      <RelatedArticles post={post} posts={posts} labels={labels} />
      <ClosingCall ctx={{ draft, globals }} />
    </PageChange>
  );
}

export async function articleMeta(slug: string): Promise<Metadata> {
  const [post, globals] = await Promise.all([load('posts', slug, false), getGlobals(false)]);
  return pageMetadata({
    path: `/insights/${post.slug}`, globals, seo: post.seo, name: post.title, description: post.excerpt, image: post.cover,
    article: { publishedTime: post.published_at, modifiedTime: post.updated_at, authors: [post.author || globals.seo.siteName] },
  });
}

/* ---------- shared by project and article pages ---------- */
function DetailHeader({ back, category, title, text, children }: { back: { name: string; path: string }; category: string; title: string; text: string; children: ReactNode }) {
  return (
    <header className="section" data-bg="black">
      <div className="container-page">
        <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-x-3">
          <SmartLink href={back.path} className="link">{back.name}</SmartLink>
          <span aria-hidden className="text-soft">/</span>
          <span className="pb-[0.4rem] text-soft">{category}</span>
        </nav>
        <h1 className={headlineSize(title)}>{title}</h1>
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">{children}</div>
          <p className="t-lead lg:col-span-6 lg:col-start-7">{text}</p>
        </div>
      </div>
    </header>
  );
}

function Chapters({ items }: { items: [string, string][] }) {
  const filled = items.filter(([, text]) => text);
  if (!filled.length) return null;
  return (
    <div className="section">
      <div className="container-page space-y-20">
        {filled.map(([title, text], i) => (
          <section key={i} className="grid gap-6 lg:grid-cols-12">
            {title && <h2 className="t-h2 lg:col-span-5">{title}</h2>}
            <RichText text={text} level={below(title, 2)} className="text-lg text-soft lg:col-span-6 lg:col-start-7" />
          </section>
        ))}
      </div>
    </div>
  );
}

const ClosingCall = ({ ctx }: { ctx: Context }) => <CallToAction block={newBlock('cta', 'cta') as Block<'cta'>} level={2} ctx={ctx} />;
