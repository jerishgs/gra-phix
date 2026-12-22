'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { BUDGETS, SERVICE_TITLES } from '@/lib/validate';

type Errors = Record<string, string>;

export default function ContactForm() {
  const [startedAt, setStartedAt] = useState(0);
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'ok' | 'error'; message?: string }>({ kind: 'idle' });
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => setStartedAt(Date.now()), []);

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
        body: JSON.stringify({ ...data, startedAt }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: Errors };
      if (res.ok && json.ok) {
        form.reset();
        setStatus({ kind: 'ok', message: json.message });
      } else {
        setErrors(json.errors ?? {});
        setStatus({ kind: 'error', message: json.message ?? 'Something went wrong. Please try again.' });
      }
    } catch {
      setStatus({ kind: 'error', message: 'Network error. Please check your connection and try again.' });
    }
  }

  const field = 'mt-2 w-full border-b border-black/20 bg-transparent py-3 outline-none focus:border-accent';
  const label = 'block text-sm font-semibold';
  const err = (k: string) => errors[k] && <p className="mt-1 text-sm text-accent" role="alert">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8 md:grid-cols-2" aria-describedby="form-status">
      {/* Honeypot: hidden from people and screen readers */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <label className={label}>Full name *
        <input name="name" required autoComplete="name" className={field} />
        {err('name')}
      </label>
      <label className={label}>Email address *
        <input name="email" type="email" required autoComplete="email" className={field} />
        {err('email')}
      </label>
      <label className={label}>Phone number *
        <input name="phone" type="tel" required autoComplete="tel" className={field} />
        {err('phone')}
      </label>
      <label className={label}>Company name
        <input name="company" autoComplete="organization" className={field} />
        {err('company')}
      </label>
      <label className={label}>Required service *
        <select name="service" required defaultValue="" className={field}>
          <option value="" disabled>Choose a service</option>
          {SERVICE_TITLES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {err('service')}
      </label>
      <label className={label}>Project budget
        <select name="budget" defaultValue="" className={field}>
          <option value="">Prefer not to say</option>
          {BUDGETS.filter(Boolean).map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        {err('budget')}
      </label>
      <label className={`${label} md:col-span-2`}>Message *
        <textarea name="message" required rows={5} className={field} />
        {err('message')}
      </label>

      <div className="md:col-span-2 flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          className="rounded-full bg-accent px-8 py-4 font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {status.kind === 'sending' ? 'Sending…' : 'Send enquiry'}
        </button>
        <p id="form-status" role="status" aria-live="polite" className={status.kind === 'ok' ? 'text-ink' : 'text-accent'}>
          {status.message}
        </p>
      </div>
    </form>
  );
}
