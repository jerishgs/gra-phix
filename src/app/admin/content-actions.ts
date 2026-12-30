'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { COLLECTIONS, isCollection } from '@/cms/collections';
import { fileProblem, type MediaItem, type MediaKind } from '@/cms/media-types';
import { createRecord, deleteRecord, discardChanges, publishDocument, saveDraft, unpublishRecord, type EditorDocument, type WriteResult } from '@/cms/store';
import { UUID } from '@/cms/documents';
import { getAdmin, logAction, requireAdmin } from '@/lib/auth';
import { deleteMedia, finishUpload, listMedia, prepareUpload, setAltText } from '@/lib/media';
import type { FormState } from './actions';

// Actions for the page editor and the media library. They answer with a message instead of
// redirecting when the session has ended, so nothing typed in the editor is lost.

type Failure = { ok: false; message: string };
type Reply<T = object> = ({ ok: true } & T) | Failure;

const SIGNED_OUT: Failure = { ok: false, message: 'You have been signed out. Sign in again in another tab, then try again here.' };
const FAILED: Failure = { ok: false, message: 'The database did not answer. Please try again.' };
const REASONS = {
  conflict: 'This was changed in another tab or by someone else. Copy anything you want to keep, then reload.',
  invalid: 'Some things need attention before this can be published.',
  missing: 'This no longer exists.',
  'address-taken': 'Another page already uses this web address. Choose a different one.',
};

async function asAdmin<T>(run: (adminId: string) => Promise<Reply<T>>): Promise<Reply<T>> {
  try {
    const admin = await getAdmin();
    return admin && !admin.mustChangePassword ? await run(admin.id) : SIGNED_OUT;
  } catch (error) {
    console.error('Admin action failed.', error instanceof Error ? error.message : '');
    return FAILED;
  }
}

const reply = (r: WriteResult): Reply<{ document: EditorDocument }> => (r.ok ? r : { ok: false, message: REASONS[r.reason] });

// Every page is built again on its next visit. One that is being built right now was started with
// the old content and would be stored as if it were new, so all are refreshed once more when such
// a build has ended.
function updateSite() {
  revalidatePath('/', 'layout');
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    revalidatePath('/', 'layout');
  });
}

/* ---------- editor ---------- */
export async function saveDraftAction(key: string, version: number, content: unknown) {
  return asAdmin(async (admin) => reply(await saveDraft(key, version, content, admin)));
}

export async function publishAction(key: string, version: number) {
  return asAdmin(async (admin) => {
    const result = await publishDocument(key, version, admin);
    if (result.ok) {
      await logAction(admin, 'content_published', key);
      updateSite();
    }
    return reply(result);
  });
}

export async function discardAction(key: string, version: number) {
  return asAdmin(async (admin) => {
    const result = await discardChanges(key, version, admin);
    if (result.ok) await logAction(admin, 'content_discarded', key);
    return reply(result);
  });
}

/* ---------- services, projects and articles ---------- */
export async function createRecordAction(collection: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const title = String(fd.get('title') ?? '').trim().slice(0, 120);
  if (!isCollection(collection)) return { ok: false, message: 'Unknown content type.' };
  if (title.length < 2) return { ok: false, message: 'Enter a title.' };
  const id = await createRecord(collection, title);
  await logAction(admin.id, `${COLLECTIONS[collection].item}_created`, id);
  redirect(`/admin/content/${collection}/${id}`);
}

export async function unpublishAction(collection: string, id: string): Promise<Reply> {
  return asAdmin(async (admin) => {
    if (!isCollection(collection) || !UUID.test(id)) return { ok: false, message: REASONS.missing };
    await unpublishRecord(collection, id);
    await logAction(admin, `${COLLECTIONS[collection].item}_unpublished`, id);
    updateSite();
    return { ok: true };
  });
}

export async function deleteRecordAction(collection: string, id: string): Promise<Reply> {
  return asAdmin(async (admin) => {
    if (!isCollection(collection) || !UUID.test(id)) return { ok: false, message: REASONS.missing };
    await deleteRecord(collection, id);
    await logAction(admin, `${COLLECTIONS[collection].item}_deleted`, id);
    updateSite();
    return { ok: true };
  });
}

/* ---------- media library ---------- */
export async function prepareUploadAction(mime: string, size: number): Promise<Reply<{ path: string; url: string }>> {
  return asAdmin(async () => {
    const problem = fileProblem(mime, size);
    return problem ? { ok: false, message: problem } : { ok: true, ...(await prepareUpload(mime)) };
  });
}

export async function finishUploadAction(file: { path: string; name: string; width: number; height: number }): Promise<Reply<{ item: MediaItem }>> {
  return asAdmin<{ item: MediaItem }>(async (admin) => {
    const item = await finishUpload(file, admin);
    if (!item) return { ok: false, message: 'The upload did not finish. Please try again.' };
    await logAction(admin, 'media_uploaded', item.path);
    return { ok: true, item };
  });
}

export async function listMediaAction(kind: MediaKind | undefined, search: string): Promise<Reply<{ items: MediaItem[] }>> {
  return asAdmin(async () => ({ ok: true, items: await listMedia(kind, search) }));
}

export async function setAltTextAction(id: string, alt: string): Promise<Reply> {
  return asAdmin(async () => {
    await setAltText(id, alt);
    return { ok: true };
  });
}

export async function deleteMediaAction(id: string): Promise<Reply> {
  return asAdmin(async (admin) => {
    const { usedIn } = await deleteMedia(id);
    if (usedIn.length) return { ok: false, message: `This file is still used in: ${usedIn.join(', ')}. Remove it there first.` };
    await logAction(admin, 'media_deleted', id);
    return { ok: true };
  });
}
