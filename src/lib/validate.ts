export const SERVICE_TITLES = [
  'Graphic Design',
  'Social Media Management',
  'PPC Advertising',
  'Branding',
  'SEO',
  'Website Development',
  'Other',
] as const;

export const BUDGETS = ['', 'Under ₹50,000', '₹50,000 – ₹2,00,000', '₹2,00,000 – ₹5,00,000', 'Above ₹5,00,000'] as const;

export type EnquiryInput = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  message: string;
};

export type ValidationResult =
  | { ok: true; data: EnquiryInput }
  | { ok: false; errors: Partial<Record<keyof EnquiryInput, string>> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Accepts +country code and 8–15 digits, spaces, dashes and brackets allowed.
const PHONE = /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/;

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '';

export function validateEnquiry(raw: unknown): ValidationResult {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const data: EnquiryInput = {
    name: clean(r.name, 100),
    email: clean(r.email, 254),
    phone: clean(r.phone, 25),
    company: clean(r.company, 120),
    service: clean(r.service, 60),
    budget: clean(r.budget, 60),
    message: clean(r.message, 2000),
  };
  const errors: Partial<Record<keyof EnquiryInput, string>> = {};
  if (data.name.length < 2) errors.name = 'Please enter your full name.';
  if (!EMAIL.test(data.email)) errors.email = 'Please enter a valid email address.';
  if (!PHONE.test(data.phone)) errors.phone = 'Please enter a valid phone number.';
  if (data.company.length > 0 && data.company.length < 2) errors.company = 'Company name looks too short.';
  if (!(SERVICE_TITLES as readonly string[]).includes(data.service)) errors.service = 'Please choose a service.';
  if (!(BUDGETS as readonly string[]).includes(data.budget)) errors.budget = 'Please choose a budget range.';
  if (data.message.length < 10) errors.message = 'Please tell us a little more (at least 10 characters).';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
