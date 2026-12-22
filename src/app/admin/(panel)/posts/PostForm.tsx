'use client';

import { useActionState } from 'react';
import { savePostAction, type FormState } from '@/app/admin/actions';
import { Field, inputClass } from '@/components/admin/Field';
import SubmitButton from '@/components/admin/SubmitButton';
import { POST_CATEGORIES } from '@/content/site';

const initial: FormState = { ok: false, message: '' };

type Values = { slug: string; title: string; category: string; excerpt: string; body: string; published: boolean; publishedAt: string };

export default function PostForm({ id, values, publicPath }: { id: string | null; values: Values; publicPath?: string }) {
  const [state, action] = useActionState(savePostAction.bind(null, id), initial);
  const e = state.errors ?? {};
  return (
    <form action={action} className="grid gap-6 rounded-lg bg-white p-6 lg:grid-cols-2">
      <div className="lg:col-span-2"><Field label="Title" name="title" error={e.title}><input id="title" name="title" required defaultValue={values.title} className={inputClass} /></Field></div>
      <Field label="URL slug" name="slug" error={e.slug} hint={publicPath ? `Live at ${publicPath}.` : 'Becomes /insights/your-slug'}>
        <input id="slug" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={values.slug} className={inputClass} />
      </Field>
      <Field label="Category" name="category" error={e.category}>
        <select id="category" name="category" required defaultValue={values.category || ''} className={inputClass}>
          <option value="" disabled>Choose a category</option>
          {POST_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <div className="lg:col-span-2"><Field label="Excerpt" name="excerpt" error={e.excerpt}><textarea id="excerpt" name="excerpt" required rows={2} maxLength={300} defaultValue={values.excerpt} className={inputClass} /></Field></div>
      <div className="lg:col-span-2">
        <Field label="Article body" name="body" error={e.body} hint="Separate paragraphs with a blank line.">
          <textarea id="body" name="body" required rows={18} maxLength={50000} defaultValue={values.body} className={inputClass} />
        </Field>
      </div>
      <Field label="Publication date" name="published_at" error={e.published_at} hint="Required to publish. Format YYYY-MM-DD. Future dates do not appear until that date.">
        <input id="published_at" name="published_at" type="date" defaultValue={values.publishedAt} className={inputClass} />
      </Field>
      <label className="flex items-center gap-3 self-end text-sm font-semibold">
        <input type="checkbox" name="published" defaultChecked={values.published} className="h-4 w-4 accent-[#f30007]" /> Published
      </label>
      {e.published && <p className="text-sm text-accent lg:col-span-2">{e.published}</p>}
      <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
        <SubmitButton>Save</SubmitButton>
        <p role="status" className={state.ok ? 'text-sm' : 'text-sm text-accent'}>{state.message}</p>
      </div>
    </form>
  );
}
