'use client';

import { useActionState } from 'react';
import { loginAction, type FormState } from '../actions';
import { Field } from '@/components/admin/Field';
import { inputStyle } from '@/components/admin/ui';
import SubmitButton from '@/components/admin/SubmitButton';

const initial: FormState = { ok: false, message: '' };

export default function LoginForm() {
  const [state, action] = useActionState(loginAction, initial);
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field label="Email" name="email"><input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email ?? ''} className={inputStyle} /></Field>
      <Field label="Password" name="password"><input id="password" name="password" type="password" required autoComplete="current-password" className={inputStyle} /></Field>
      {state.message && <p role="alert" className="text-sm text-accent-text">{state.message}</p>}
      <SubmitButton>Sign in</SubmitButton>
    </form>
  );
}
