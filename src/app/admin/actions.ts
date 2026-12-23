'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, one } from '@/lib/db';
import { changePassword, login, logAction, logout, requireAdmin } from '@/lib/auth';
import { hashPassword, validatePasswordStrength, verifyPassword } from '@/lib/password';
import { ENQUIRY_STATUSES } from '@/lib/content';

export type FormState = { ok: boolean; message: string; email?: string };

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? '').trim().slice(0, max);

/* ---------- auth ---------- */
export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email', 254).toLowerCase();
  const password = String(fd.get('password') ?? '').slice(0, 200);
  if (!email || !password) return { ok: false, message: 'Enter your email and password.', email };
  const result = await login(email, password).catch(() => ({ ok: false as const, message: 'Signing in is not possible right now. Please try again in a minute.' }));
  if (!result.ok) return { ok: false, message: result.message, email };
  redirect('/admin');
}

export async function logoutAction() {
  await logout();
  redirect('/admin/login');
}

export async function changePasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin({ allowTemporary: true });
  const current = String(fd.get('current') ?? '');
  const next = String(fd.get('next') ?? '');
  const confirm = String(fd.get('confirm') ?? '');
  if (next !== confirm) return { ok: false, message: 'The new passwords do not match.' };
  const weak = validatePasswordStrength(next);
  if (weak) return { ok: false, message: weak };
  if (next === current) return { ok: false, message: 'Choose a password different from the current one.' };
  try {
    const user = one<{ password_hash: string }>(await db().from('admin_users').select('password_hash').eq('id', admin.id).single());
    if (!user || !(await verifyPassword(current, user.password_hash))) return { ok: false, message: 'The current password is incorrect.' };
    await changePassword(admin.id, await hashPassword(next));
  } catch {
    return { ok: false, message: 'The password could not be changed. Please try again.' };
  }
  await logAction(admin.id, 'password_changed');
  redirect('/admin/login?changed=1');
}

/* ---------- enquiries ---------- */
export async function updateEnquiryAction(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const status = str(fd, 'status', 20);
  if (!(ENQUIRY_STATUSES as readonly string[]).includes(status)) return { ok: false, message: 'Choose a valid status.' };
  const notes = str(fd, 'internal_notes', 5000);
  const { error } = await db().from('enquiries').update({ status, internal_notes: notes, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return { ok: false, message: 'Could not save. Please try again.' };
  await logAction(admin.id, 'enquiry_updated', id);
  revalidatePath('/admin', 'layout');
  return { ok: true, message: 'Saved.' };
}
