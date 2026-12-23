import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { check, db, one } from './db';
import { hashPassword, verifyPassword } from './password';

export const SESSION_COOKIE = 'gx_session';
const SESSION_DAYS = 7;
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

export type Admin = { id: string; email: string; name: string; mustChangePassword: boolean };

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

async function setSessionCookie(token: string, expires: Date) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires,
  });
}

export async function logAction(userId: string | null, action: string, target = '') {
  await db().from('admin_activity_logs').insert({ user_id: userId, action, target });
}

// Returns the outcome without revealing whether the email exists.
export async function login(email: string, password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const generic = { ok: false as const, message: 'Email or password is incorrect.' };
  const user = one<{ id: string; password_hash: string; failed_logins: number; locked_until: string | null }>(await db().from('admin_users').select('*').eq('email', email).maybeSingle());

  if (!user) {
    // Spend comparable time so unknown emails are not distinguishable by response time.
    await verifyPassword(password, await hashPassword('dummy-password-for-timing'));
    return generic;
  }
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    return { ok: false, message: 'Too many failed attempts. Try again in a few minutes.' };
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    const failed = user.failed_logins + 1;
    const lockedUntil = failed >= MAX_FAILED ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null;
    await db()
      .from('admin_users')
      .update({ failed_logins: lockedUntil ? 0 : failed, locked_until: lockedUntil })
      .eq('id', user.id);
    return generic;
  }

  check(await db().from('admin_users').update({ failed_logins: 0, locked_until: null }).eq('id', user.id));
  check(await db().from('admin_sessions').delete().lt('expires_at', new Date().toISOString()));
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  check(await db().from('admin_sessions').insert({ user_id: user.id, token_hash: sha256(token), expires_at: expires.toISOString() }));
  await setSessionCookie(token, expires);
  await logAction(user.id, 'login');
  return { ok: true };
}

export async function logout() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db().from('admin_sessions').delete().eq('token_hash', sha256(token));
  store.delete(SESSION_COOKIE);
}

// Cached per request so layouts and pages share one lookup.
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 200) return null;
  const session = one<{ expires_at: string; admin_users: { id: string; email: string; name: string; must_change_password: boolean } }>(
    await db().from('admin_sessions').select('expires_at, admin_users(id, email, name, must_change_password)').eq('token_hash', sha256(token)).maybeSingle(),
  );
  if (!session || new Date(session.expires_at) < new Date()) return null;
  const u = session.admin_users;
  return { id: u.id, email: u.email, name: u.name, mustChangePassword: u.must_change_password };
});

// Use at the top of every protected page and server action. Accounts that still have a
// temporary password may only reach the password-change page (allowTemporary).
export async function requireAdmin(opts: { allowTemporary?: boolean } = {}): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  if (admin.mustChangePassword && !opts.allowTemporary) redirect('/admin/account?required=1');
  return admin;
}

export async function changePassword(userId: string, newHash: string) {
  check(await db().from('admin_users').update({ password_hash: newHash, must_change_password: false, updated_at: new Date().toISOString() }).eq('id', userId));
  // Sign out every session after a password change.
  check(await db().from('admin_sessions').delete().eq('user_id', userId));
}
