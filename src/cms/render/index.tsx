import type { ReactNode } from 'react';
import ContactForm from '@/components/ContactForm';
import SmartLink from '@/components/SmartLink';
import { listed } from '@/lib/content';
import { isShown, type Block, type BlockType } from '../blocks';
import { contactDetails } from '../contact-details';
import { CallToAction, Faq, Features, Hero, LongText, Process, Split, Statement, VideoShowcase, WideImage, type BlockProps, type Context } from './content';
import { Clients, Insights, Projects, Services, Stats, Testimonials } from './listings';
import { Heading, Section } from './parts';

async function Contact({ block, level, ctx }: BlockProps<'contact'>) {
  const { title, text, budgets, labels, submit, success } = block.data;
  const services = await listed('services', ctx.draft);
  return (
    <Section block={block}>
      <div className="grid gap-14 text-left lg:grid-cols-12">
        <div className="lg:col-span-4">
          {title && <Heading level={level} className="t-h2">{title}</Heading>}
          {text && <p className="t-lead mt-6">{text}</p>}
          <dl className="mt-10 space-y-7">
            {contactDetails(ctx.globals.contact).map((d, i) => (
              <div key={i}>
                {d.title && <dt className="text-soft">{d.title}</dt>}
                {d.links.map((l, k) => <dd key={k} className="mt-1 break-words"><SmartLink href={l.href} className="link text-lg">{l.label}</SmartLink></dd>)}
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <ContactForm labels={labels} submit={submit} success={success} services={services.map((s) => s.title)} budgets={budgets.map((b) => b.label)} />
        </div>
      </div>
    </Section>
  );
}

const RENDERERS: { [T in BlockType]: (props: BlockProps<T>) => ReactNode | Promise<ReactNode> } = {
  hero: Hero,
  statement: Statement,
  split: Split,
  image: WideImage,
  video: VideoShowcase,
  projects: Projects,
  stats: Stats,
  services: Services,
  process: Process,
  features: Features,
  clients: Clients,
  insights: Insights,
  testimonials: Testimonials,
  cta: CallToAction,
  faq: Faq,
  text: LongText,
  contact: Contact,
};

// Sections that are always shown, so one of them can carry the page's main heading. The others
// disappear while there is nothing to list.
const LEAD: readonly BlockType[] = ['hero', 'statement', 'split', 'process', 'features', 'cta', 'text', 'contact'];

export function Blocks({ blocks, ctx, name }: { blocks: Block[]; ctx: Context; name: string }) {
  const shown = blocks.filter(isShown);
  const lead = shown.find((b) => LEAD.includes(b.type) && 'title' in b.data && b.data.title);
  // Where nothing carries it, the page's name is the main heading, for screen readers only.
  const { desktop, mobile } = lead?.settings ?? {};
  return (
    <>
      {!(desktop && mobile) && <h1 className={`sr-only ${desktop ? 'md:hidden' : mobile ? 'max-md:hidden' : ''}`}>{name}</h1>}
      {shown.map((block) => {
        const Render = RENDERERS[block.type] as (props: BlockProps<BlockType>) => ReactNode;
        return <Render key={block.id} block={block} level={block === lead ? 1 : 2} ctx={ctx} />;
      })}
    </>
  );
}
