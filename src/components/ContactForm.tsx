'use client';

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from 'react';
import type { Block } from '@/cms/blocks';

type Props = Pick<Block<'contact'>['data'], 'labels' | 'submit' | 'success'> & { services: string[]; budgets: string[] };
type Errors = Record<string, string>;

const FAILED = 'Something went wrong. Please try again.';

export default function ContactForm({ labels, submit, success, services, budgets }: Props) {
  const opened = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'ok' | 'error'; message?: string }>({ kind: 'idle' });
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    opened.current = performance.now();
  }, []);

  // Takes keyboard and screen-reader users straight to the first field that needs attention.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: 'sending' });
    setErrors({});
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, elapsed: Math.round(performance.now() - opened.current) }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: Errors };
      if (res.ok && json.ok) {
        form.reset();
        setStatus({ kind: 'ok', message: success });
      } else {
        setErrors(json.errors ?? {});
        setStatus({ kind: 'error', message: json.message ?? FAILED });
      }
    } catch {
      setStatus({ kind: 'error', message: 'Network error. Please check your connection and try again.' });
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-x-8 gap-y-7 text-left md:grid-cols-2">
      {/* Honeypot: hidden from people and screen readers, filled in by many bots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input name="subject" tabIndex={-1} autoComplete="off" />
      </div>
      <Input name="name" label={labels.name} error={errors.name} required autoComplete="name" />
      <Input name="email" label={labels.email} error={errors.email} required type="email" autoComplete="email" />
      <Input name="phone" label={labels.phone} error={errors.phone} required type="tel" autoComplete="tel" />
      <Input name="company" label={labels.company} error={errors.company} autoComplete="organization" />
      <Input name="website" label={labels.website} error={errors.website} inputMode="url" autoComplete="url" />
      <Input name="service" label={labels.service} error={errors.service} required options={[['', labels.choose], ...[...services, labels.other].map((s): [string, string] => [s, s])]} />
      <Input name="budget" label={labels.budget} error={errors.budget} options={[['', labels.noBudget], ...budgets.map((b): [string, string] => [b, b])]} />
      <Input name="message" label={labels.message} error={errors.message} required multiline />
      <div className="flex flex-wrap items-center gap-6 md:col-span-2">
        <button type="submit" disabled={status.kind === 'sending'} className="btn disabled:opacity-60">{submit}</button>
        <p role="status" className={status.kind === 'error' ? 'font-semibold text-accent-text' : 'font-semibold'}>{status.message}</p>
      </div>
    </form>
  );
}

type InputProps = Omit<ComponentProps<'input'>, 'name'> & { name: string; label: string; error?: string; options?: [string, string][]; multiline?: boolean };

function Input({ name, label, error, options, multiline, ...props }: InputProps) {
  const id = useId();
  const shared = {
    id,
    name,
    required: props.required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    className: 'mt-2 w-full border-b-2 border-rule bg-transparent py-3 text-fg outline-none transition-colors focus:border-accent aria-invalid:border-accent',
  };
  return (
    <div className={multiline ? 'md:col-span-2' : ''}>
      <label htmlFor={id} className="block font-semibold">{label}{props.required && <span className="text-accent-text"> *</span>}</label>
      {multiline ? (
        <textarea {...shared} rows={5} />
      ) : options ? (
        <select {...shared} defaultValue="">{options.map(([value, text]) => <option key={value} value={value} className="text-ink">{text}</option>)}</select>
      ) : (
        <input {...props} {...shared} />
      )}
      {error && <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-accent-text">{error}</p>}
    </div>
  );
}
