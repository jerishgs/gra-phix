import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { publicProject, publicProjects } from '@/lib/content';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await publicProject((await params).slug);
  if (!project) return {};
  return { title: project.title, description: project.summary, alternates: { canonical: `/portfolio/${project.slug}` } };
}

export default async function ProjectPage({ params }: Props) {
  const project = await publicProject((await params).slug);
  if (!project) notFound();
  const projects = await publicProjects();
  const related = projects.filter((p) => p.slug !== project.slug && p.category === project.category).slice(0, 3);
  const sections = [
    ['Challenge', project.challenge],
    ['Strategy', project.strategy],
    ['Execution', project.execution],
    ['Outcome', project.outcome],
  ] as const;

  return (
    <>
      <PageHero eyebrow={project.category} title={project.title}>
        {project.client && <span className="block text-base">Client: {project.client}</span>}
        <span className="mt-3 block">{project.summary}</span>
      </PageHero>
      <article className="mx-auto max-w-4xl space-y-16 px-5 py-24 md:px-8">
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="font-display text-2xl font-bold">{heading}</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">{text}</p>
          </section>
        ))}
      </article>
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
          <h2 className="mb-8 font-display text-2xl font-bold">Related projects</h2>
          <ul className="grid gap-8 md:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}><Link href={`/portfolio/${p.slug}`} className="font-semibold hover:text-accent">{p.title}</Link></li>
            ))}
          </ul>
        </section>
      )}
      <CtaBand />
    </>
  );
}
