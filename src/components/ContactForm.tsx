'use client';

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from 'react';
import type { Block } from '@/cms/blocks';
import { LIMITS } from '@/lib/validate';

type Props = Pick<Block<'contact'>['data'], 'labels' | 'submit' | 'success'> & { services: string[]; budgets: string[] };
type Errors = Record<string, string>;

const FAILED = 'Something went wrong. Please try again.';

export default function ContactForm({ labels, submit, success, services, budgets }: Props) {
  const opened = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'ok' | 'error'; message?: string }>({ kind: 'idle' });
  const [errors, setErrors] = useState<Errors>({});
  const [refused, setRefused] = useState(0);

  useEffect(() => {
    opened.current = performance.now();
  }, []);

  // Takes keyboard and screen-reader users straight to the first field that needs attention.
  useEffect(() => {
    const first = refused ? formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') : null;
    (first?.querySelector('input') ?? first)?.focus();
  }, [refused]);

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
        setRefused((n) => n + 1);
      }
    } catch {
      setStatus({ kind: 'error', message: 'Network error. Please check your connection and try again.' });
    }
  }

  // A mark goes away as soon as its field is changed, and with the last one the message.
  function onChange(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (!errors[name]) return;
    const rest = Object.fromEntries(Object.entries(errors).filter(([field]) => field !== name));
    setErrors(rest);
    if (!Object.keys(rest).length) setStatus({ kind: 'idle' });
  }

  // "post": if the script should ever fail to load, the browser does not write the answers into the address.
  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} onChange={onChange} noValidate className="enquiry">
      {/* Honeypot: hidden from people and screen readers, filled in by many bots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input name="subject" tabIndex={-1} autoComplete="off" />
      </div>
      <Input name="name" label={labels.name} error={errors.name} required wide autoComplete="name" />
      <Input name="email" label={labels.email} error={errors.email} required type="email" autoComplete="email" />
      <Input name="phone" label={labels.phone} error={errors.phone} required type="tel" autoComplete="tel" />
      <Input name="company" label={labels.company} error={errors.company} autoComplete="organization" />
      <Input name="website" label={labels.website} error={errors.website} inputMode="url" autoComplete="url" />
      <Choice name="service" label={labels.service} error={errors.service} required options={[...services, labels.other].map((s) => [s, s])} />
      <Choice name="budget" label={labels.budget} error={errors.budget} options={[...budgets.map((b): [string, string] => [b, b]), ['', labels.noBudget]]} />
      <Input name="message" label={labels.message} error={errors.message} required wide multiline />
      <div className="enquiry-end">
        <p role="status" data-kind={status.kind}>{status.message}</p>
        <button type="submit" disabled={status.kind === 'sending'} className="btn">{submit}</button>
      </div>
    </form>
  );
}

const Required = () => <span className="text-accent-text"> *</span>;
const Problem = ({ id, text }: { id: string; text: string }) => <p id={id} className="field-error">{text}</p>;

type InputProps = Omit<ComponentProps<'input'>, 'name'> & { name: keyof typeof LIMITS; label: string; error?: string; wide?: boolean; multiline?: boolean };

function Input({ name, label, error, wide, multiline, ...props }: InputProps) {
  const id = useId();
  const shared = { id, name, maxLength: LIMITS[name], required: props.required, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined };
  return (
    <div className="field" data-wide={wide || undefined}>
      <label htmlFor={id}>{label}{props.required && <Required />}</label>
      <span className="field-line">{multiline ? <textarea {...shared} rows={4} /> : <input {...props} {...shared} />}</span>
      {error && <Problem id={`${id}-error`} text={error} />}
    </div>
  );
}

// All choices in view, instead of a list that has to be opened.
function Choice({ name, label, error, options, required }: { name: string; label: string; error?: string; options: [string, string][]; required?: boolean }) {
  const id = useId();
  return (
    <fieldset className="field" data-wide role="radiogroup" aria-labelledby={id} aria-required={required} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}>
      <legend id={id}>{label}{required && <Required />}</legend>
      <div className="choices">
        {options.map(([value, text]) => (
          <label key={value}>
            <input type="radio" name={name} value={value} required={required} />
            <span aria-hidden />
            {text}
          </label>
        ))}
      </div>
      {error && <Problem id={`${id}-error`} text={error} />}
    </fieldset>
  );
}
