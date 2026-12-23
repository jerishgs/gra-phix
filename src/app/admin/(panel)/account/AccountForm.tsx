'use client';

import { useActionState } from 'react';
import { changePasswordAction, type FormState } from '@/app/admin/actions';
import { Field } from '@/components/admin/Field';
import { inputStyle } from '@/components/admin/ui';
import SubmitButton from '@/components/admin/SubmitButton';

const initial: FormState = { ok: false, message: '' };

export default function AccountForm() {
  const [state, action] = useActionState(changePasswordAction, initial);
  return (
    <form action={action} className="mt-6 space-y-5 rounded-lg bg-white p-6">
      <Field label="Current password" name="current"><input id="current" name="current" type="password" required autoComplete="current-password" className={inputStyle} /></Field>
      <Field label="New password" name="next"><input id="next" name="next" type="password" required autoComplete="new-password" className={inputStyle} /></Field>
      <Field label="Confirm new password" name="confirm"><input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputStyle} /></Field>
      <div className="flex items-center gap-4">
        <SubmitButton>Change password</SubmitButton>
        {state.message && <p role="alert" className="text-sm text-accent-text">{state.message}</p>}
      </div>
    </form>
  );
}
