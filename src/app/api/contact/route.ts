import { NextResponse } from 'next/server';
import { validateEnquiry } from '@/lib/validate';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Best-effort limiter. Serverless instances do not share memory, so this only slows
// bursts from a single instance; add a shared store (e.g. Vercel KV) for strict limits.
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, message: 'Too many messages. Please try again in a few minutes.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field. Pretend success so bots learn nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true, message: 'Thank you. We will be in touch.' });
  }

  // Time-to-submit: forms submitted in under 2 seconds are almost always bots.
  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 2000) {
    return NextResponse.json({ ok: true, message: 'Thank you. We will be in touch.' });
  }

  const result = validateEnquiry(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: 'Please correct the highlighted fields.', errors: result.errors }, { status: 422 });
  }

  // Save first: an enquiry is never lost, even if email delivery is not configured.
  const e = result.data;
  let insertError: unknown = null;
  try {
    ({ error: insertError } = await db().from('enquiries').insert({
      name: e.name, email: e.email, phone: e.phone, company: e.company, service: e.service, budget: e.budget, message: e.message,
    }));
  } catch {
    insertError = true; // configuration missing or database unreachable
  }
  if (insertError) {
    console.error('Enquiry could not be saved.');
    return NextResponse.json(
      { ok: false, message: 'We could not send your message right now. Please email us directly instead.' },
      { status: 503 },
    );
  }

  // Optional notification email. A failure here does not lose the enquiry.
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (apiKey && to && from) {
    const text = [
      `Name: ${e.name}`, `Email: ${e.email}`, `Phone: ${e.phone}`, `Company: ${e.company || '-'}`,
      `Service: ${e.service}`, `Budget: ${e.budget || '-'}`, '', e.message,
    ].join('\n');
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to, reply_to: e.email, subject: `New enquiry: ${e.service} from ${e.name}`, text }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error(`Enquiry notification failed: provider responded ${res.status}`);
    } catch {
      console.error('Enquiry notification failed: request error');
    }
  }

  return NextResponse.json({ ok: true, message: 'Thank you. Your message has been sent and we will be in touch soon.' });
}
