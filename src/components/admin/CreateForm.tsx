'use client';

import { useActionState } from 'react';
import type { FormState } from '@/app/admin/actions';
import { createRecordAction } from '@/app/admin/content-actions';
import { inputStyle, primary } from './ui';

const initial: FormState = { ok: false, message: '' };

export default function CreateForm({ collection, item }: { collection: string; item: string }) {
  const [state, action, pending] = useActionState(createRecordAction.bind(null, collection), initial);
  return (
    <form action={action} className="mt-6 mb-8">
      <label htmlFor="new-title" className="mb-1.5 block font-semibold">New {item}</label>
      <div className="flex max-w-xl gap-3">
        <input id="new-title" name="title" required maxLength={120} placeholder={collection === 'services' ? 'Name' : 'Title'} aria-describedby="new-title-error" className={inputStyle} />
        <button type="submit" disabled={pending} className={primary}>Create</button>
      </div>
      <p id="new-title-error" role="status" className="mt-1.5 text-sm text-accent-text">{state.message}</p>
    </form>
  );
}
