import 'server-only';
import { db } from './db';

export type Section = { heading: string; items: string[] };

export type Service = {
  id: string; slug: string; title: string; summary: string; intro: string; sections: Section[]; published: boolean; sortOrder: number;
};
export type Post = {
  id: string; slug: string; title: string; category: string; excerpt: string; body: string; published: boolean; publishedAt: string | null;
};
export type Project = {
  id: string; slug: string; title: string; category: string; client: string; projectDate: string | null; summary: string;
  challenge: string; strategy: string; execution: string; outcome: string; featured: boolean; published: boolean;
};
export type Enquiry = {
  id: string; name: string; email: string; phone: string; company: string; service: string; budget: string; message: string;
  status: string; internalNotes: string; createdAt: string;
};

export const ENQUIRY_STATUSES = ['new', 'contacted', 'in_progress', 'completed', 'archived'] as const;

/* ---------- mapping (snake_case rows -> camelCase) ---------- */
type Row = Record<string, any>;
const toService = (r: Row): Service => ({
  id: r.id, slug: r.slug, title: r.title, summary: r.summary, intro: r.intro,
  sections: (r.sections ?? []) as Section[], published: r.published, sortOrder: r.sort_order,
});
const toPost = (r: Row): Post => ({
  id: r.id, slug: r.slug, title: r.title, category: r.category, excerpt: r.excerpt, body: r.body,
  published: r.published, publishedAt: r.published_at,
});
const toProject = (r: Row): Project => ({
  id: r.id, slug: r.slug, title: r.title, category: r.category, client: r.client, projectDate: r.project_date,
  summary: r.summary, challenge: r.challenge, strategy: r.strategy, execution: r.execution, outcome: r.outcome,
  featured: r.featured, published: r.published,
});
const toEnquiry = (r: Row): Enquiry => ({
  id: r.id, name: r.name, email: r.email, phone: r.phone, company: r.company, service: r.service, budget: r.budget,
  message: r.message, status: r.status, internalNotes: r.internal_notes, createdAt: r.created_at,
});

const check = <T extends { error: unknown; data: unknown }>(res: T): T['data'] => {
  if (res.error) {
    const e = res.error as { message?: string; code?: string };
    console.error(`Database request failed: ${e.code ?? ''} ${e.message ?? ''}`.trim());
    throw new Error('Database request failed.');
  }
  return res.data;
};

/* ---------- public reads (published only; RLS enforces it too) ---------- */
export async function publicServices(): Promise<Service[]> {
  const rows = check(await db().from('services').select('*').eq('published', true).order('sort_order')) as Row[];
  return rows.map(toService);
}
export async function publicService(slug: string): Promise<Service | null> {
  const row = check(await db().from('services').select('*').eq('slug', slug).eq('published', true).maybeSingle()) as Row | null;
  return row ? toService(row) : null;
}
export async function publicPosts(): Promise<Post[]> {
  const rows = check(await db().from('posts').select('*').eq('published', true).order('published_at', { ascending: false })) as Row[];
  return rows.map(toPost);
}
export async function publicPost(slug: string): Promise<Post | null> {
  const row = check(await db().from('posts').select('*').eq('slug', slug).eq('published', true).maybeSingle()) as Row | null;
  return row ? toPost(row) : null;
}
export async function publicProjects(): Promise<Project[]> {
  const rows = check(await db().from('projects').select('*').eq('published', true).order('project_date', { ascending: false })) as Row[];
  return rows.map(toProject);
}
export async function publicProject(slug: string): Promise<Project | null> {
  const row = check(await db().from('projects').select('*').eq('slug', slug).eq('published', true).maybeSingle()) as Row | null;
  return row ? toProject(row) : null;
}

/* ---------- admin reads and writes ---------- */
export async function adminCounts() {
  const count = async (table: string, filter?: (q: any) => any) => {
    let q = db().from(table).select('*', { count: 'exact', head: true });
    if (filter) q = filter(q);
    const { count: n } = await q;
    return n ?? 0;
  };
  return {
    publishedPosts: await count('posts', (q) => q.eq('published', true)),
    publishedProjects: await count('projects', (q) => q.eq('published', true)),
    newEnquiries: await count('enquiries', (q) => q.eq('status', 'new')),
    totalEnquiries: await count('enquiries'),
  };
}
export async function recentEnquiries(limit = 5): Promise<Enquiry[]> {
  const rows = check(await db().from('enquiries').select('*').order('created_at', { ascending: false }).limit(limit)) as Row[];
  return rows.map(toEnquiry);
}
export async function listEnquiries(status?: string, search?: string): Promise<Enquiry[]> {
  let q = db().from('enquiries').select('*').order('created_at', { ascending: false }).limit(200);
  if (status && (ENQUIRY_STATUSES as readonly string[]).includes(status)) q = q.eq('status', status);
  if (search) {
    const s = search.replace(/[%_,()]/g, ' ').trim().slice(0, 100);
    if (s) q = q.or(`name.ilike.%${s}%,email.ilike.%${s}%,company.ilike.%${s}%,phone.ilike.%${s}%`);
  }
  return (check(await q) as Row[]).map(toEnquiry);
}
export async function getEnquiry(id: string): Promise<Enquiry | null> {
  const row = check(await db().from('enquiries').select('*').eq('id', id).maybeSingle()) as Row | null;
  return row ? toEnquiry(row) : null;
}
export async function listServices(): Promise<Service[]> {
  return (check(await db().from('services').select('*').order('sort_order')) as Row[]).map(toService);
}
export async function getServiceById(id: string): Promise<Service | null> {
  const row = check(await db().from('services').select('*').eq('id', id).maybeSingle()) as Row | null;
  return row ? toService(row) : null;
}
export async function listPosts(): Promise<Post[]> {
  return (check(await db().from('posts').select('*').order('updated_at', { ascending: false })) as Row[]).map(toPost);
}
export async function getPostById(id: string): Promise<Post | null> {
  const row = check(await db().from('posts').select('*').eq('id', id).maybeSingle()) as Row | null;
  return row ? toPost(row) : null;
}
export async function listProjects(): Promise<Project[]> {
  return (check(await db().from('projects').select('*').order('updated_at', { ascending: false })) as Row[]).map(toProject);
}
export async function getProjectById(id: string): Promise<Project | null> {
  const row = check(await db().from('projects').select('*').eq('id', id).maybeSingle()) as Row | null;
  return row ? toProject(row) : null;
}
