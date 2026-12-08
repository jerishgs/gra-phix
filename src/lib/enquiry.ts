/**
 * Enquiry rules shared by the browser form and the server endpoint.
 * Pure module: no Payload, Node or React imports.
 */

export const SERVICE_OPTIONS = [
  { label: 'Graphic Design', value: 'graphic-design' },
  { label: 'Social Media Management', value: 'social-media-management' },
  { label: 'PPC Advertising', value: 'ppc-advertising' },
  { label: 'Branding', value: 'branding' },
  { label: 'SEO', value: 'seo' },
  { label: 'Website Development', value: 'website-development' },
  { label: 'Other', value: 'other' },
] as const

export type ServiceValue = (typeof SERVICE_OPTIONS)[number]['value']

export const SERVICE_VALUES: readonly string[] = SERVICE_OPTIONS.map((o) => o.value)

export function serviceLabel(value: string): string {
  return SERVICE_OPTIONS.find((o) => o.value === value)?.label ?? value
}

/** Raw submission as sent by the form (all strings / booleans, unvalidated). */
export type EnquiryInput = {
  fullName?: unknown
  email?: unknown
  phone?: unknown
  company?: unknown
  serviceRequired?: unknown
  projectBudget?: unknown
  message?: unknown
  consent?: unknown
  /** Honeypot: real users never fill this. */
  website?: unknown
  /** Milliseconds timestamp when the form was first rendered (timing check). */
  formStartedAt?: unknown
  pageUrl?: unknown
  utm?: unknown
}

export type EnquiryData = {
  fullName: string
  email: string
  phone: string
  company: string
  serviceRequired: ServiceValue
  projectBudget: string
  message: string
  pageUrl: string
  utm: {
    source: string
    medium: string
    campaign: string
    content: string
    term: string
  }
}

export type EnquiryErrors = Partial<Record<keyof Omit<EnquiryData, 'utm' | 'pageUrl'> | 'consent' | 'form', string>>

export const LIMITS = {
  name: { min: 2, max: 100 },
  company: { max: 120 },
  budget: { max: 100 },
  message: { min: 10, max: 3000 },
  email: { max: 254 },
  phone: { minDigits: 7, maxDigits: 15, max: 25 },
  url: { max: 500 },
  utm: { max: 200 },
} as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[0-9\s().-]+$/

/** Removes control characters and trims; keeps normal punctuation and line breaks in messages. */
export function cleanText(value: unknown, { multiline = false } = {}): string {
  if (typeof value !== 'string') return ''
  const stripped = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  const normalised = multiline ? stripped.replace(/\r\n?/g, '\n') : stripped.replace(/\s+/g, ' ')
  return normalised.trim()
}

export function normalizeEmail(value: unknown): string {
  return cleanText(value).toLowerCase()
}

export function isValidEmail(value: string): boolean {
  return value.length <= LIMITS.email.max && EMAIL_RE.test(value)
}

export function isValidPhone(value: string): boolean {
  if (value.length > LIMITS.phone.max || !PHONE_RE.test(value)) return false
  const digits = value.replace(/\D/g, '')
  return digits.length >= LIMITS.phone.minDigits && digits.length <= LIMITS.phone.maxDigits
}

function cleanUtm(value: unknown): string {
  return cleanText(value).slice(0, LIMITS.utm.max)
}

function cleanUrl(value: unknown): string {
  const text = cleanText(value).slice(0, LIMITS.url.max)
  if (!text) return ''
  try {
    const url = new URL(text)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

/**
 * Validates and normalises a submission. Returns either clean data or field errors.
 * Honeypot and timing checks are enforced by the server endpoint, not here.
 */
export function validateEnquiry(input: EnquiryInput): { ok: true; data: EnquiryData } | { ok: false; errors: EnquiryErrors } {
  const errors: EnquiryErrors = {}

  const fullName = cleanText(input.fullName)
  if (fullName.length < LIMITS.name.min) errors.fullName = 'Please enter your full name.'
  else if (fullName.length > LIMITS.name.max) errors.fullName = `Please keep your name under ${LIMITS.name.max} characters.`

  const email = normalizeEmail(input.email)
  if (!email) errors.email = 'Please enter your email address.'
  else if (!isValidEmail(email)) errors.email = 'Please enter a valid email address, for example name@company.com.'

  const phone = cleanText(input.phone)
  if (!phone) errors.phone = 'Please enter your phone number.'
  else if (!isValidPhone(phone)) errors.phone = 'Please enter a valid phone number with 7–15 digits. You can include + and spaces.'

  const company = cleanText(input.company)
  if (company.length > LIMITS.company.max) errors.company = `Please keep the company name under ${LIMITS.company.max} characters.`

  const serviceRequired = cleanText(input.serviceRequired)
  if (!serviceRequired) errors.serviceRequired = 'Please choose the service you need.'
  else if (!SERVICE_VALUES.includes(serviceRequired)) errors.serviceRequired = 'Please choose one of the services in the list.'

  const projectBudget = cleanText(input.projectBudget)
  if (projectBudget.length > LIMITS.budget.max) errors.projectBudget = `Please keep the budget under ${LIMITS.budget.max} characters.`

  const message = cleanText(input.message, { multiline: true })
  if (!message) errors.message = 'Please tell us a little about your project.'
  else if (message.length < LIMITS.message.min) errors.message = `Please write at least ${LIMITS.message.min} characters so we can understand your project.`
  else if (message.length > LIMITS.message.max) errors.message = `Please keep your message under ${LIMITS.message.max} characters.`

  if (input.consent !== true) errors.consent = 'Please agree to the Privacy Policy so we can respond to your enquiry.'

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  const utmRaw = (input.utm && typeof input.utm === 'object' ? input.utm : {}) as Record<string, unknown>

  return {
    ok: true,
    data: {
      fullName,
      email,
      phone,
      company,
      serviceRequired: serviceRequired as ServiceValue,
      projectBudget,
      message,
      pageUrl: cleanUrl(input.pageUrl),
      utm: {
        source: cleanUtm(utmRaw.source),
        medium: cleanUtm(utmRaw.medium),
        campaign: cleanUtm(utmRaw.campaign),
        content: cleanUtm(utmRaw.content),
        term: cleanUtm(utmRaw.term),
      },
    },
  }
}

/** Client-side convenience: same rules, field-level errors only. */
export function validateEnquiryFields(input: EnquiryInput): EnquiryErrors {
  const result = validateEnquiry(input)
  return result.ok ? {} : result.errors
}
