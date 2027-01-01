export type EnquiryInput = { name: string; email: string; phone: string; company: string; website: string; service: string; budget: string; message: string };

export type ValidationResult = { ok: true; data: EnquiryInput } | { ok: false; errors: Partial<Record<keyof EnquiryInput, string>> };

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Accepts +country code and 8–20 characters of digits, spaces, dashes and brackets.
const PHONE = /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/;
const WEBSITE = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i;

// The longest text of each field. The form stops there too, so nothing is cut off unseen.
export const LIMITS = { name: 100, email: 254, phone: 25, company: 120, website: 200, service: 120, budget: 60, message: 2000 } as const satisfies Record<keyof EnquiryInput, number>;

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '';

export function validateEnquiry(raw: unknown): ValidationResult {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  // Service and budget choices are edited in the admin, and a page left open may still offer
  // older ones, so any short text is accepted for both.
  const data = Object.fromEntries(Object.entries(LIMITS).map(([field, max]) => [field, clean(r[field], max)])) as EnquiryInput;
  const errors: Partial<Record<keyof EnquiryInput, string>> = {};
  if (data.name.length < 2) errors.name = 'Please enter your full name.';
  if (!EMAIL.test(data.email)) errors.email = 'Please enter a valid email address.';
  if (!PHONE.test(data.phone)) errors.phone = 'Please enter a valid phone number.';
  if (data.website && !WEBSITE.test(data.website)) errors.website = 'Please enter a web address, such as example.com.';
  if (!data.service) errors.service = 'Please choose a service.';
  if (data.message.length < 10) errors.message = 'Please tell us a little more (at least 10 characters).';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
