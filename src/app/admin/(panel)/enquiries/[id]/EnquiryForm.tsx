'use client';

import { useActionState } from 'react';
import { updateEnquiryAction, type FormState } from '@/app/admin/actions';
import { Field } from '@/components/admin/Field';
import { inputStyle } from '@/components/admin/ui';
import SubmitButton from '@/components/admin/SubmitButton';

const initial: FormState = { ok: false, message: '' };

export default function EnquiryForm({ id, status, notes, statuses }: { id: string; status: string; notes: string; statuses: string[] }) {
  const action = updateEnquiryAction.bind(null, id);
  const [state, formAction] = useActionState(action, initial);
  return (
    <form action={formAction} className="mt-5 space-y-5">
      <Field label="Status" name="status">
        <select id="status" name="status" defaultValue={status} className={inputStyle}>
          {statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </Field>
      <Field label="Internal notes (not shown to the client)" name="internal_notes">
        <textarea id="internal_notes" name="internal_notes" rows={5} defaultValue={notes} className={inputStyle} />
      </Field>
      <div className="flex items-center gap-4">
        <SubmitButton>Save</SubmitButton>
        <p role="status" className={state.ok ? 'text-sm' : 'text-sm text-accent-text'}>{state.message}</p>
      </div>
    </form>
  );
}
