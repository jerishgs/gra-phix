'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { changePassword, login, logAction, logout, requireAdmin } from '@/lib/auth';
import { hashPassword, validatePasswordStrength, verifyPassword } from '@/lib/password';
import { ENQUIRY_STATUSES } from '@/lib/content';
import { POST_CATEGORIES, PROJECT_CATEGORIES } from '@/content/site';

export type FormState = { ok: boolean; message: string; errors?: Record<string, string>; email?: string };

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? '').trim().slice(0, max);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function publishSite() {
  revalidatePath('/', 'layout');
}

/* ---------- auth ---------- */
export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, 'email', 254).toLowerCase();
  const password = String(fd.get('password') ?? '').slice(0, 200);
  if (!email || !password) return { ok: false, message: 'Enter your email and password.', email };
  const result = await login(email, password);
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
  const { data: user } = await db().from('admin_users').select('password_hash').eq('id', admin.id).single();
  if (!user || !(await verifyPassword(current, user.password_hash))) {
    return { ok: false, message: 'The current password is incorrect.' };
  }
  await changePassword(admin.id, await hashPassword(next));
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

/* ---------- services ---------- */
// Format: a heading line, then one item per line. Blank lines separate sections.
function parseSections(text: string): { heading: string; items: string[] }[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0)
    .map(([heading, ...items]) => ({ heading: heading.slice(0, 120), items: items.slice(0, 50).map((i) => i.slice(0, 200)) }));
}

export async function saveServiceAction(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const row = {
    slug: str(fd, 'slug', 80).toLowerCase(),
    title: str(fd, 'title', 120),
    summary: str(fd, 'summary', 200),
    intro: str(fd, 'intro', 1000),
    sections: parseSections(String(fd.get('sections') ?? '').slice(0, 10000)),
    published: fd.get('published') === 'on',
    sort_order: Math.min(999, Math.max(0, Number(fd.get('sort_order')) || 0)),
    updated_at: new Date().toISOString(),
  };
  const errors: Record<string, string> = {};
  if (!SLUG.test(row.slug)) errors.slug = 'Use lower-case letters, numbers and hyphens.';
  if (row.title.length < 2) errors.title = 'Enter a title.';
  if (row.summary.length < 5) errors.summary = 'Enter a short summary.';
  if (row.intro.length < 5) errors.intro = 'Enter an introduction.';
  if (Object.keys(errors).length) return { ok: false, message: 'Please correct the highlighted fields.', errors };

  const res = id
    ? await db().from('services').update(row).eq('id', id).select('id').single()
    : await db().from('services').insert(row).select('id').single();
  if (res.error) return { ok: false, message: res.error.code === '23505' ? 'That URL slug is already used.' : 'Could not save.' };
  await logAction(admin.id, id ? 'service_updated' : 'service_created', res.data.id);
  publishSite();
  if (!id) redirect(`/admin/services/${res.data.id}?saved=1`);
  return { ok: true, message: 'Saved and live on the website.' };
}

export async function deleteServiceAction(id: string) {
  const admin = await requireAdmin();
  await db().from('services').delete().eq('id', id);
  await logAction(admin.id, 'service_deleted', id);
  publishSite();
  redirect('/admin/services');
}

/* ---------- posts ---------- */
export async function savePostAction(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const publishedAt = str(fd, 'published_at', 10);
  const row = {
    slug: str(fd, 'slug', 120).toLowerCase(),
    title: str(fd, 'title', 200),
    category: str(fd, 'category', 40),
    excerpt: str(fd, 'excerpt', 300),
    body: String(fd.get('body') ?? '').slice(0, 50000).trim(),
    published: fd.get('published') === 'on',
    published_at: publishedAt || null,
    updated_at: new Date().toISOString(),
  };
  const errors: Record<string, string> = {};
  if (!SLUG.test(row.slug)) errors.slug = 'Use lower-case letters, numbers and hyphens.';
  if (row.title.length < 3) errors.title = 'Enter a title.';
  if (!(POST_CATEGORIES as readonly string[]).includes(row.category)) errors.category = 'Choose a category.';
  if (row.excerpt.length < 10) errors.excerpt = 'Enter a short excerpt.';
  if (row.body.length < 20) errors.body = 'Write the article body.';
  if (row.published_at && !ISO_DATE.test(row.published_at)) errors.published_at = 'Use the format YYYY-MM-DD.';
  if (row.published && !row.published_at) errors.published_at = 'Set a publication date to publish.';
  if (Object.keys(errors).length) return { ok: false, message: 'Please correct the highlighted fields.', errors };

  const res = id
    ? await db().from('posts').update(row).eq('id', id).select('id').single()
    : await db().from('posts').insert(row).select('id').single();
  if (res.error) return { ok: false, message: res.error.code === '23505' ? 'That URL slug is already used.' : 'Could not save.' };
  await logAction(admin.id, id ? 'post_updated' : 'post_created', res.data.id);
  publishSite();
  if (!id) redirect(`/admin/posts/${res.data.id}?saved=1`);
  return { ok: true, message: row.published ? 'Saved and live on the website.' : 'Saved as a draft.' };
}

export async function deletePostAction(id: string) {
  const admin = await requireAdmin();
  await db().from('posts').delete().eq('id', id);
  await logAction(admin.id, 'post_deleted', id);
  publishSite();
  redirect('/admin/posts');
}

/* ---------- projects ---------- */
export async function saveProjectAction(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const date = str(fd, 'project_date', 10);
  const row = {
    slug: str(fd, 'slug', 120).toLowerCase(),
    title: str(fd, 'title', 200),
    category: str(fd, 'category', 40),
    client: str(fd, 'client', 150),
    project_date: date || null,
    summary: str(fd, 'summary', 300),
    challenge: str(fd, 'challenge', 3000),
    strategy: str(fd, 'strategy', 3000),
    execution: str(fd, 'execution', 3000),
    outcome: str(fd, 'outcome', 3000),
    featured: fd.get('featured') === 'on',
    published: fd.get('published') === 'on',
    updated_at: new Date().toISOString(),
  };
  const errors: Record<string, string> = {};
  if (!SLUG.test(row.slug)) errors.slug = 'Use lower-case letters, numbers and hyphens.';
  if (row.title.length < 3) errors.title = 'Enter a title.';
  if (!(PROJECT_CATEGORIES as readonly string[]).includes(row.category)) errors.category = 'Choose a category.';
  if (row.summary.length < 10) errors.summary = 'Enter a short summary.';
  if (date && !ISO_DATE.test(date)) errors.project_date = 'Use the format YYYY-MM-DD.';
  if (row.published && (!row.challenge || !row.outcome)) errors.published = 'Add a challenge and outcome before publishing.';
  if (Object.keys(errors).length) return { ok: false, message: 'Please correct the highlighted fields.', errors };

  const res = id
    ? await db().from('projects').update(row).eq('id', id).select('id').single()
    : await db().from('projects').insert(row).select('id').single();
  if (res.error) return { ok: false, message: res.error.code === '23505' ? 'That URL slug is already used.' : 'Could not save.' };
  await logAction(admin.id, id ? 'project_updated' : 'project_created', res.data.id);
  publishSite();
  if (!id) redirect(`/admin/projects/${res.data.id}?saved=1`);
  return { ok: true, message: row.published ? 'Saved and live on the website.' : 'Saved as a draft.' };
}

export async function deleteProjectAction(id: string) {
  const admin = await requireAdmin();
  await db().from('projects').delete().eq('id', id);
  await logAction(admin.id, 'project_deleted', id);
  publishSite();
  redirect('/admin/projects');
}
