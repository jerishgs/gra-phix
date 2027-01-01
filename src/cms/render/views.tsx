import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import CopyLink from '@/components/CopyLink';
import JsonLd from '@/components/JsonLd';
import PageChange from '@/components/PageChange';
import SmartLink from '@/components/SmartLink';
import { findRecord, findRedirect, listed } from '@/lib/content';
import { SITE_URL, articleData, breadcrumbData, organisationData, pageMetadata, serviceData } from '@/lib/seo';
import { isShown, type Block } from '../blocks';
import { COLLECTIONS, type CollectionName } from '../collections';
import { PAGES, type Globals, type PageName } from '../documents';
import type { ImageValue } from '../fields';
import { getGlobals, getPage, getServicePage } from '../store';
import { Blocks } from './index';
import { CallToAction, type Context } from './content';
import { RelatedArticles, RelatedProjects } from './listings';
import { Backdrop, Breadcrumb, Contents, Frame, Heading, Picture, RichText, below, formatDate, frameRatio, headlineSize, placeName } from './parts';

// Every public page, used both by the website (draft = false) and by the admin preview
// (draft = true), so the preview cannot differ from the site.

const place = (globals: Globals, page: PageName) => ({ name: placeName(globals, PAGES[page]), path: PAGES[page].path });

// A missing address may belong to a record whose address was changed.
async function load<C extends CollectionName>(collection: C, slug: string, draft: boolean) {
  const record = await findRecord(collection, slug, draft);
  if (record) return record;
  const moved = await findRedirect(`${COLLECTIONS[collection].path}/${slug}`);
  if (!moved) notFound();
  return draft ? redirect(`/admin/preview${moved}`) : permanentRedirect(moved);
}

// The picture a page is shared with when nobody has chosen one.
const firstPicture = (blocks: Block[]) => blocks.filter(isShown).map(({ data }) => ('image' in data ? data.image : null)).find(Boolean);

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
  return pageMetadata({ path: PAGES[name].path, globals, seo: page.seo, name: name === 'home' ? undefined : PAGES[name].name, image: firstPicture(page.blocks) });
}

/* ---------- services ---------- */
export async function ServiceView({ slug, draft }: { slug: string; draft: boolean }) {
  const service = await load('services', slug, draft);
  const [page, globals] = await Promise.all([getServicePage(service, draft), getGlobals(draft)]);
  const path = `/services/${service.slug}`;
  return (
    <PageChange>
      <JsonLd data={serviceData(globals, service.title, service.intro, path)} />
      <JsonLd data={breadcrumbData(place(globals, 'services'), { name: service.title, path })} />
      <Blocks blocks={page.blocks} ctx={{ draft, globals, service }} name={service.title} />
    </PageChange>
  );
}

export async function serviceMeta(slug: string): Promise<Metadata> {
  const service = await load('services', slug, false);
  const [page, globals] = await Promise.all([getServicePage(service, false), getGlobals(false)]);
  return pageMetadata({ path: `/services/${service.slug}`, globals, seo: page.seo, name: service.title, description: service.intro, image: firstPicture(page.blocks) ?? service.image });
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
  const chapters = [
    [labels.challenge, project.challenge],
    [labels.strategy, project.strategy],
    [labels.execution, project.execution],
  ].filter(([, text]) => text);
  const rows = inRows(project.gallery.flatMap((g) => (g.image ? [g.image] : [])));
  return (
    <PageChange>
      <JsonLd data={breadcrumbData(place(globals, 'portfolio'), { name: project.title, path: `/portfolio/${project.slug}` })} />
      <article>
        <header className="section project-opening" data-bg="black" data-height="screen" data-header={project.cover || project.video ? 'solid' : undefined}>
          {(project.cover || project.video) && <Backdrop image={project.cover} video={project.video} settings={{ shade: 'none', focus: 'center' }} labels={labels} first />}
          <div className="container-page relative grid items-end gap-x-8 gap-y-6 lg:grid-cols-12" data-animate="reveal">
            <div className="lg:col-span-8">
              <Breadcrumb to={PAGES.portfolio.path} name={placeName(globals, PAGES.portfolio)} here={project.category} />
              <Heading level={1} className={headlineSize(project.title, 26)}>{project.title}</Heading>
            </div>
            <p className="t-lead lg:col-span-4">{project.summary}</p>
          </div>
        </header>
        {(facts.length > 0 || project.overview) && (
          <section className="section">
            <div className="container-page grid gap-x-8 gap-y-12 lg:grid-cols-12" data-animate="reveal">
              {facts.length > 0 && (
                <dl className="facts lg:col-span-3">
                  {facts.map(([label, value], i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              )}
              {project.overview && (
                <div className="lg:col-span-8 lg:col-start-5">
                  {labels.overview && <h2 className="mb-5 font-semibold text-soft">{labels.overview}</h2>}
                  <RichText text={project.overview} level={below(labels.overview, 2)} className="overview" />
                </div>
              )}
            </div>
          </section>
        )}
        {chapters.length > 0 && (
          <div className="section">
            <div className="container-page" data-animate="reveal">
              {chapters.map(([title, text], i) => (
                <section key={i} className="chapter">
                  {title && <h2 className="t-h1">{title}</h2>}
                  <RichText text={text} level={below(title, 2)} className="t-lead" />
                </section>
              ))}
            </div>
          </div>
        )}
        {rows.length > 0 && (
          <section className="section" data-flush aria-label={labels.gallery || undefined}>
            <div className="rows" data-animate="reveal">
              {rows.map((row, i) => (
                <ul key={i}>
                  {row.map((image, k) => <li key={k} data-upright={image.width < 1.2 * image.height || undefined} style={{ '--ratio': frameRatio(image) } as CSSProperties}><Frame image={image} sizes={row.length > 1 ? '(min-width: 48rem) 60vw, 100vw' : '100vw'} /></li>)}
                </ul>
              ))}
            </div>
          </section>
        )}
        {project.outcome && (
          <section className="section" data-bg="red">
            <div className="container-page grid gap-x-8 gap-y-6 lg:grid-cols-12" data-animate="reveal">
              {labels.outcome && <h2 className="t-h3 lg:col-span-3">{labels.outcome}</h2>}
              <RichText text={project.outcome} level={below(labels.outcome, 2)} className="outcome lg:col-span-9 lg:col-start-4" />
            </div>
          </section>
        )}
      </article>
      <RelatedProjects project={project} projects={projects} labels={labels} />
      <ClosingCall of="portfolio" ctx={{ draft, globals }} />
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
      <JsonLd data={breadcrumbData(place(globals, 'insights'), { name: post.title, path })} />
      <article>
        <header className="section article-opening" data-bg="mist">
          <div className="container-page" data-animate="reveal">
            <Breadcrumb to={PAGES.insights.path} name={placeName(globals, PAGES.insights)} here={post.category} />
            <Heading level={1} className="article-headline">{post.title}</Heading>
            <p className="t-lead mt-8 max-w-2xl lg:mt-10">{post.excerpt}</p>
          </div>
          {post.cover && <div className="article-picture"><Picture image={post.cover} sizes="100vw" className="size-full object-cover" first /></div>}
        </header>
        <div className="section">
          <div className="container-page reading">
            <aside>
              <p className="byline">
                {labels.by} <strong>{post.author || globals.seo.siteName}</strong>
                {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
              </p>
              <Contents text={post.body} label={labels.contents} />
            </aside>
            <div className="article">
              <RichText text={post.body} level={2} className="article-text" />
              {labels.share && <ShareLinks url={SITE_URL + path} title={post.title} labels={labels} />}
            </div>
          </div>
        </div>
      </article>
      <RelatedArticles post={post} posts={posts} labels={labels} />
      <ClosingCall of="insights" ctx={{ draft, globals }} />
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

// Plain links: nothing is loaded from these networks, and they learn of a visitor only when one
// is followed.
function ShareLinks({ url, title, labels }: { url: string; title: string; labels: Globals['labels'] }) {
  const [address, name] = [url, title].map(encodeURIComponent);
  const networks = {
    LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=${address}`,
    X: `https://x.com/intent/post?url=${address}&text=${name}`,
    Facebook: `https://www.facebook.com/sharer/sharer.php?u=${address}`,
    WhatsApp: `https://wa.me/?text=${name}%20${address}`,
  };
  return (
    <section className="share" aria-label={labels.share}>
      <p>{labels.share}</p>
      <ul>
        {Object.entries(networks).map(([network, href]) => <li key={network}><SmartLink href={href} className="link">{network}</SmartLink></li>)}
        {labels.copy && <li><CopyLink url={url} label={labels.copy} done={labels.copied} /></li>}
      </ul>
    </section>
  );
}

/* ---------- shared by project and article pages ---------- */
// One picture and two pictures in turn. An upright picture shares its row if there is another one.
function inRows(images: ImageValue[]): ImageValue[][] {
  const rows: ImageValue[][] = [];
  for (let i = 0; i < images.length; i += rows.at(-1)!.length) {
    const wide = images[i].width / images[i].height > 1.3;
    rows.push(images.slice(i, i + (wide && rows.at(-1)?.length !== 1 ? 1 : 2)));
  }
  return rows;
}

// A project or an article ends like the page that lists it, so this is also edited there.
async function ClosingCall({ of, ctx }: { of: PageName; ctx: Context }) {
  const page = await getPage(of, ctx.draft);
  const block = page?.blocks.findLast((b): b is Block<'cta'> => b.type === 'cta' && isShown(b));
  return block && <CallToAction block={block} level={2} ctx={ctx} />;
}
