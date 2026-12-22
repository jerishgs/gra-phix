'use client';

import { useActionState } from 'react';
import { saveProjectAction, type FormState } from '@/app/admin/actions';
import { Field, inputClass } from '@/components/admin/Field';
import SubmitButton from '@/components/admin/SubmitButton';
import { PROJECT_CATEGORIES } from '@/content/site';

const initial: FormState = { ok: false, message: '' };

type Values = {
  slug: string; title: string; category: string; client: string; projectDate: string; summary: string;
  challenge: string; strategy: string; execution: string; outcome: string; featured: boolean; published: boolean;
};

export default function ProjectForm({ id, values, publicPath }: { id: string | null; values: Values; publicPath?: string }) {
  const [state, action] = useActionState(saveProjectAction.bind(null, id), initial);
  const e = state.errors ?? {};
  const area = (name: keyof Values & string, label: string, rows = 4) => (
    <div className="lg:col-span-2">
      <Field label={label} name={name} error={e[name]}>
        <textarea id={name} name={name} rows={rows} maxLength={3000} defaultValue={values[name] as string} className={inputClass} />
      </Field>
    </div>
  );
  return (
    <form action={action} className="grid gap-6 rounded-lg bg-white p-6 lg:grid-cols-2">
      <Field label="Title" name="title" error={e.title}><input id="title" name="title" required defaultValue={values.title} className={inputClass} /></Field>
      <Field label="URL slug" name="slug" error={e.slug} hint={publicPath ? `Live at ${publicPath}.` : 'Becomes /portfolio/your-slug'}>
        <input id="slug" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={values.slug} className={inputClass} />
      </Field>
      <Field label="Category" name="category" error={e.category}>
        <select id="category" name="category" required defaultValue={values.category} className={inputClass}>
          <option value="" disabled>Choose a category</option>
          {PROJECT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Client" name="client"><input id="client" name="client" maxLength={150} defaultValue={values.client} className={inputClass} /></Field>
      <Field label="Project date" name="project_date" error={e.project_date}><input id="project_date" name="project_date" type="date" defaultValue={values.projectDate} className={inputClass} /></Field>
      <div className="lg:col-span-2"><Field label="Summary" name="summary" error={e.summary}><input id="summary" name="summary" required maxLength={300} defaultValue={values.summary} className={inputClass} /></Field></div>
      {area('challenge', 'Challenge')}
      {area('strategy', 'Strategy')}
      {area('execution', 'Execution')}
      {area('outcome', 'Final outcome')}
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input type="checkbox" name="featured" defaultChecked={values.featured} className="h-4 w-4 accent-[#f30007]" /> Featured on the homepage
      </label>
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input type="checkbox" name="published" defaultChecked={values.published} className="h-4 w-4 accent-[#f30007]" /> Published
      </label>
      {e.published && <p className="text-sm text-accent lg:col-span-2">{e.published}</p>}
      <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
        <SubmitButton>Save project</SubmitButton>
        <p role="status" className={state.ok ? 'text-sm' : 'text-sm text-accent'}>{state.message}</p>
      </div>
    </form>
  );
}
