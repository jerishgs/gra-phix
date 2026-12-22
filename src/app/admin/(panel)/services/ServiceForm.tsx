'use client';

import { useActionState } from 'react';
import { saveServiceAction, type FormState } from '@/app/admin/actions';
import { Field, inputClass } from '@/components/admin/Field';
import SubmitButton from '@/components/admin/SubmitButton';

const initial: FormState = { ok: false, message: '' };

type Values = { slug: string; title: string; summary: string; intro: string; sections: string; published: boolean; sortOrder: number };

export default function ServiceForm({ id, values, publicPath }: { id: string | null; values: Values; publicPath?: string }) {
  const [state, action] = useActionState(saveServiceAction.bind(null, id), initial);
  const e = state.errors ?? {};
  return (
    <form action={action} className="grid gap-6 rounded-lg bg-white p-6 lg:grid-cols-2">
      <Field label="Title" name="title" error={e.title}><input id="title" name="title" required defaultValue={values.title} className={inputClass} /></Field>
      <Field label="URL slug" name="slug" error={e.slug} hint={publicPath ? `Live at ${publicPath}. Changing it breaks existing links.` : 'Becomes /services/your-slug'}>
        <input id="slug" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={values.slug} className={inputClass} />
      </Field>
      <div className="lg:col-span-2">
        <Field label="Summary (used on the services list and meta description)" name="summary" error={e.summary}>
          <input id="summary" name="summary" required maxLength={200} defaultValue={values.summary} className={inputClass} />
        </Field>
      </div>
      <div className="lg:col-span-2">
        <Field label="Introduction" name="intro" error={e.intro}>
          <textarea id="intro" name="intro" required rows={3} maxLength={1000} defaultValue={values.intro} className={inputClass} />
        </Field>
      </div>
      <div className="lg:col-span-2">
        <Field label="Sections" name="sections" hint="First line of each block is the heading; the lines below it are items. Separate blocks with a blank line.">
          <textarea id="sections" name="sections" rows={12} maxLength={10000} defaultValue={values.sections} className={`${inputClass} font-mono`} />
        </Field>
      </div>
      <Field label="Display order" name="sort_order" hint="Lower numbers appear first.">
        <input id="sort_order" name="sort_order" type="number" min={0} max={999} defaultValue={values.sortOrder} className={inputClass} />
      </Field>
      <label className="flex items-center gap-3 self-end text-sm font-semibold">
        <input type="checkbox" name="published" defaultChecked={values.published} className="h-4 w-4 accent-[#f30007]" /> Published
      </label>
      <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
        <SubmitButton>Save service</SubmitButton>
        <p role="status" className={state.ok ? 'text-sm' : 'text-sm text-accent'}>{state.message}</p>
      </div>
    </form>
  );
}
