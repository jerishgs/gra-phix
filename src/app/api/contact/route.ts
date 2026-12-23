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
    body = (await request.json()) ?? {};
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 });
  }

  // A tab that was open while the site was updated may run an older form.
  const elapsed = Number(body.elapsed);
  if (body.elapsed === undefined || !Number.isFinite(elapsed)) {
    return NextResponse.json({ ok: false, message: 'Please reload the page and try again.' }, { status: 400 });
  }
  // Bots fill the hidden field, or send within two seconds. Pretend success so they learn nothing.
  if ((typeof body.subject === 'string' && body.subject.trim() !== '') || elapsed < 2000) {
    return NextResponse.json({ ok: true });
  }

  const result = validateEnquiry(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: 'Please correct the highlighted fields.', errors: result.errors }, { status: 422 });
  }

  let insertError: unknown;
  try {
    ({ error: insertError } = await db().from('enquiries').insert(result.data));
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

  return NextResponse.json({ ok: true });
}
