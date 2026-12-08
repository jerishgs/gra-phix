'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { SERVICE_OPTIONS, validateEnquiryFields, type EnquiryErrors } from '@/lib/enquiry'

type Status = 'idle' | 'submitting' | 'success' | 'error'

type Values = {
  fullName: string
  email: string
  phone: string
  company: string
  serviceRequired: string
  projectBudget: string
  message: string
  consent: boolean
}

const EMPTY: Values = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  serviceRequired: '',
  projectBudget: '',
  message: '',
  consent: false,
}

type UtmData = { source?: string; medium?: string; campaign?: string; content?: string; term?: string }

/**
 * Enquiry form. The UI reports success only when the server responds with a saved lead
 * (HTTP 201 and ok: true). Any other outcome shows an error and keeps the user's input.
 */
export function ContactForm({ defaultService = '' }: { defaultService?: string }) {
  const [values, setValues] = useState<Values>({ ...EMPTY, serviceRequired: defaultService })
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const inFlight = useRef(false)
  const startedAt = useRef(0)
  const utm = useRef<UtmData>({})
  const formId = useId()

  useEffect(() => {
    startedAt.current = Date.now()
    const params = new URLSearchParams(window.location.search)
    utm.current = {
      source: params.get('utm_source') ?? undefined,
      medium: params.get('utm_medium') ?? undefined,
      campaign: params.get('utm_campaign') ?? undefined,
      content: params.get('utm_content') ?? undefined,
      term: params.get('utm_term') ?? undefined,
    }
  }, [])

  const setField = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key as keyof EnquiryErrors]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const inputClass = (invalid: boolean) =>
    `w-full bg-transparent border-b-2 px-0 py-3 text-base text-brand-white placeholder:text-brand-white/35 outline-none transition-colors duration-300 focus:border-brand-red ${
      invalid ? 'border-brand-red' : 'border-brand-white/30'
    }`

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || status === 'submitting') return

    const form = new FormData(event.currentTarget)
    const honeypot = String(form.get('website') ?? '')

    const clientErrors = validateEnquiryFields({ ...values, website: honeypot })
    setErrors(clientErrors)
    if (Object.keys(clientErrors).length > 0) {
      setStatus('error')
      setMessage('Please check the highlighted fields and try again.')
      const first = event.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')
      first?.focus()
      return
    }

    inFlight.current = true
    setStatus('submitting')
    setMessage('')
    try {
      const response = await fetch('/api/leads/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website: honeypot,
          formStartedAt: startedAt.current,
          pageUrl: window.location.href,
          utm: utm.current,
        }),
      })
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: EnquiryErrors }

      if (response.status === 201 && data.ok === true) {
        setStatus('success')
        setMessage(data.message ?? 'Thank you. Your enquiry has been received.')
        setValues({ ...EMPTY })
        setErrors({})
        startedAt.current = Date.now()
      } else {
        if (data.errors) setErrors(data.errors)
        setStatus('error')
        setMessage(data.message ?? 'We could not send your enquiry. Please try again, or email us directly.')
      }
    } catch {
      setStatus('error')
      setMessage('We could not reach the server. Check your connection and try again.')
    } finally {
      inFlight.current = false
    }
  }

  const describe = (key: keyof EnquiryErrors) => (errors[key] ? `${formId}-${key}-error` : undefined)

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby={`${formId}-status`} className="grid gap-10 md:grid-cols-2">
      {/* Honeypot: hidden from people and assistive tech. Bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Website (leave this empty)
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field label="Full name" required error={errors.fullName} errorId={describe('fullName')} className="md:col-span-1">
        <input
          name="fullName" type="text" autoComplete="name" required aria-required="true"
          value={values.fullName} onChange={(e) => setField('fullName', e.target.value)}
          aria-invalid={Boolean(errors.fullName)} aria-describedby={describe('fullName')}
          className={inputClass(Boolean(errors.fullName))} placeholder="Your name"
        />
      </Field>

      <Field label="Email address" required error={errors.email} errorId={describe('email')}>
        <input
          name="email" type="email" autoComplete="email" inputMode="email" required aria-required="true"
          value={values.email} onChange={(e) => setField('email', e.target.value)}
          aria-invalid={Boolean(errors.email)} aria-describedby={describe('email')}
          className={inputClass(Boolean(errors.email))} placeholder="name@company.com"
        />
      </Field>

      <Field label="Phone number" required error={errors.phone} errorId={describe('phone')}>
        <input
          name="phone" type="tel" autoComplete="tel" inputMode="tel" required aria-required="true"
          value={values.phone} onChange={(e) => setField('phone', e.target.value)}
          aria-invalid={Boolean(errors.phone)} aria-describedby={describe('phone')}
          className={inputClass(Boolean(errors.phone))} placeholder="+44 20 0000 0000"
        />
      </Field>

      <Field label="Company name" optional error={errors.company} errorId={describe('company')}>
        <input
          name="company" type="text" autoComplete="organization"
          value={values.company} onChange={(e) => setField('company', e.target.value)}
          aria-invalid={Boolean(errors.company)} className={inputClass(Boolean(errors.company))} placeholder="Company"
        />
      </Field>

      <Field label="Service required" required error={errors.serviceRequired} errorId={describe('serviceRequired')}>
        <select
          name="serviceRequired" required aria-required="true"
          value={values.serviceRequired} onChange={(e) => setField('serviceRequired', e.target.value)}
          aria-invalid={Boolean(errors.serviceRequired)} aria-describedby={describe('serviceRequired')}
          className={`${inputClass(Boolean(errors.serviceRequired))} appearance-none bg-brand-black`}
        >
          <option value="" disabled>Choose a service</option>
          {SERVICE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </Field>

      <Field label="Project budget" optional error={errors.projectBudget} errorId={describe('projectBudget')}>
        <input
          name="projectBudget" type="text"
          value={values.projectBudget} onChange={(e) => setField('projectBudget', e.target.value)}
          aria-invalid={Boolean(errors.projectBudget)} className={inputClass(Boolean(errors.projectBudget))}
          placeholder="For example 5,000 – 10,000, or not sure yet"
        />
      </Field>

      <Field label="Message" required error={errors.message} errorId={describe('message')} className="md:col-span-2">
        <textarea
          name="message" rows={5} required aria-required="true"
          value={values.message} onChange={(e) => setField('message', e.target.value)}
          aria-invalid={Boolean(errors.message)} aria-describedby={describe('message')}
          className={`${inputClass(Boolean(errors.message))} resize-y`} placeholder="Tell us about your business, goals and timeline."
        />
      </Field>

      <div className="md:col-span-2">
        <label className="flex cursor-pointer items-start gap-4">
          <input
            name="consent" type="checkbox" required aria-required="true"
            checked={values.consent} onChange={(e) => setField('consent', e.target.checked)}
            aria-invalid={Boolean(errors.consent)} aria-describedby={describe('consent')}
            className="mt-1 h-5 w-5 shrink-0 accent-[#F40008]"
          />
          <span className="t-small text-brand-white/80">
            I agree that GRAPHIX_ may store my details and contact me about this enquiry, as described in the{' '}
            <a href="/privacy-policy" className="underline underline-offset-4 hover:text-brand-white">Privacy Policy</a>.
            <span className="text-brand-red"> *</span>
          </span>
        </label>
        {errors.consent && (
          <p id={describe('consent')} className="t-small mt-2 text-brand-red">{errors.consent}</p>
        )}
      </div>

      <div className="md:col-span-2 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="t-small text-brand-white/55"><span className="text-brand-red">*</span> Required fields</p>
        <button type="submit" className="btn btn-primary min-w-[220px]" disabled={status === 'submitting'} aria-busy={status === 'submitting'}>
          {status === 'submitting' ? (<><Loader2 aria-hidden className="h-5 w-5 animate-spin" /> Sending…</>) : 'Send Enquiry'}
        </button>
      </div>

      <div id={`${formId}-status`} role="status" aria-live="polite" className="md:col-span-2">
        {status === 'success' && (
          <p className="flex items-start gap-3 border border-brand-white/30 p-5 text-brand-white">
            <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" />
            <span>{message}</span>
          </p>
        )}
        {status === 'error' && message && (
          <p role="alert" className="flex items-start gap-3 border border-brand-red p-5 text-brand-white">
            <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" />
            <span>{message}</span>
          </p>
        )}
      </div>
    </form>
  )
}

function Field({
  label, required = false, optional = false, error, errorId, children, className = '',
}: {
  label: string
  required?: boolean
  optional?: boolean
  error?: string
  errorId?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col ${className}`}>
      <label className="t-eyebrow mb-1 flex items-center gap-2 text-brand-white/80">
        {label}
        {required && <span className="text-brand-red" aria-hidden="true">*</span>}
        {optional && <span className="normal-case tracking-normal text-brand-white/45">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={errorId} className="t-small mt-2 text-brand-red">{error}</p>
      )}
    </div>
  )
}
