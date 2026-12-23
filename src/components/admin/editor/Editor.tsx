'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { deleteRecordAction, discardAction, publishAction, saveDraftAction, unpublishAction } from '@/app/admin/content-actions';
import { SEO } from '@/cms/collections';
import { cleanDocument, documentProblems, fieldsOf, parseKey, type DocumentProblem, type PageContent } from '@/cms/documents';
import type { EditorDocument } from '@/cms/store';
import { MediaProvider } from '../MediaLibrary';
import { Icon, Status, button, danger, iconButton, primary } from '../ui';
import { EditorInfo, FieldList, type Change, type Page } from './fields';
import Preview, { DEVICES, type Device, type PreviewHandle } from './Preview';
import Sections from './Sections';

type Props = {
  docKey: string;
  initial: EditorDocument;
  about?: string;
  back: { href: string; name: string };
  // Other documents that belong to the same thing, such as a service's details and its page.
  tabs?: { name: string; docKey: string }[];
  pages: Page[];
  mediaBase: string;
};

// The part of a page where a problem can be fixed.
const placeOf = (p: DocumentProblem) => p.block ?? (p.path.startsWith('seo') ? 'seo' : null);

const NO_ANSWER = 'The website could not be reached. Check your connection and try again.';

export default function Editor({ docKey, initial, about, back, tabs, pages, mediaBase }: Props) {
  const router = useRouter();
  const doc = parseKey(docKey)!;
  const fields = fieldsOf(doc);

  const [content, setContent] = useState<unknown>(initial.content);
  const [info, setInfo] = useState(initial);
  const [saving, setSaving] = useState<'saved' | 'waiting' | 'saving' | 'failed'>('saved');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [checked, setChecked] = useState(false); // show problems once publishing was tried
  const [selected, setSelected] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>('desktop');
  const [showPreview, setShowPreview] = useState(false); // on small screens only one side fits
  const preview = useRef<PreviewHandle>(null);

  // The newest content, and the content the server has. They are the same when all is saved.
  const latest = useRef<unknown>(initial.content);
  const stored = useRef<unknown>(initial.content);
  const version = useRef(initial.version);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const change = useCallback((apply: Change) => {
    latest.current = apply(latest.current);
    setContent(latest.current);
    setSaving('waiting');
    setMessage((m) => (m?.ok ? null : m)); // "Published" is no longer true
  }, []);

  const accept = useCallback((document: EditorDocument, replaces: unknown) => {
    version.current = document.version;
    setInfo(document);
    // Keep anything typed while the request was under way.
    if (latest.current === replaces) latest.current = document.content;
    stored.current = document.content;
    setContent(latest.current);
  }, []);

  // Saves one after another, so an older draft can never replace a newer one.
  const save = useCallback((): Promise<boolean> => {
    const run = async () => {
      const sending = latest.current;
      if (sending === stored.current) return true;
      setSaving('saving');
      const reply = await saveDraftAction(docKey, version.current, sending).catch(() => ({ ok: false as const, message: NO_ANSWER }));
      if (!reply.ok) {
        setSaving('failed');
        setMessage({ ok: false, text: reply.message });
        return false;
      }
      version.current = reply.document.version;
      stored.current = sending;
      setInfo(reply.document);
      setMessage((m) => (m?.ok === false ? null : m));
      setSaving(latest.current === sending ? 'saved' : 'waiting');
      preview.current?.refresh();
      return true;
    };
    const result = queue.current.then(run, run);
    queue.current = result;
    return result;
  }, [docKey]);

  useEffect(() => {
    if (saving !== 'waiting') return;
    const timer = setTimeout(() => void save(), 1200);
    return () => clearTimeout(timer);
  }, [content, saving, save]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (latest.current !== stored.current) event.preventDefault();
    };
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener('beforeunload', warn);
    window.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('keydown', shortcut);
      void save(); // leaving for another admin page
    };
  }, [save]);

  const problems = useMemo<DocumentProblem[]>(() => (checked ? documentProblems(docKey, cleanDocument(docKey, content)!) : []), [checked, docKey, content]);

  async function run(action: () => Promise<{ ok: true; document: EditorDocument } | { ok: false; message: string }>, done: string) {
    setBusy(true);
    setMessage(null);
    const before = latest.current;
    const reply = await action().catch(() => ({ ok: false as const, message: NO_ANSWER }));
    if (reply.ok) {
      accept(reply.document, before);
      setChecked(false);
      setSaving(latest.current === stored.current ? 'saved' : 'waiting');
      preview.current?.refresh();
    }
    setMessage(reply.ok ? { ok: true, text: done } : { ok: false, text: reply.message });
    setBusy(false);
  }

  async function publish() {
    const found = documentProblems(docKey, cleanDocument(docKey, latest.current)!);
    if (found.length) {
      setChecked(true);
      setShowPreview(false);
      setSelected(placeOf(found[0]));
      return setMessage(null);
    }
    setBusy(true);
    const saved = await save();
    setBusy(false);
    if (saved) await run(() => publishAction(docKey, version.current), 'Published. The website is up to date.');
  }

  async function discard() {
    if (!window.confirm('Discard all unpublished changes and go back to the version on the website?')) return;
    await save();
    await run(() => discardAction(docKey, version.current), 'Changes discarded.');
  }

  async function leave(action: 'unpublish' | 'delete') {
    if (doc.kind !== 'record') return;
    const question = action === 'delete' ? `Delete “${info.name}”? This cannot be undone.` : `Take “${info.name}” off the website? You can publish it again later.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    const reply = await (action === 'delete' ? deleteRecordAction : unpublishAction)(doc.collection, doc.id).catch(() => ({ ok: false as const, message: NO_ANSWER }));
    setBusy(false);
    if (!reply.ok) return setMessage({ ok: false, text: reply.message });
    if (action === 'delete') {
      stored.current = latest.current; // nothing left to save
      return router.push(back.href);
    }
    setInfo((i) => ({ ...i, live: false }));
    setMessage({ ok: true, text: 'Taken off the website.' });
  }

  // On a small screen the preview replaces the form, and starts at the size that fits it.
  function togglePreview() {
    if (!showPreview) setDevice(window.innerWidth < 640 ? 'phone' : 'tablet');
    setShowPreview(!showPreview);
  }

  const select = useCallback((id: string | null) => {
    setSelected(id);
    if (id && id !== 'seo') preview.current?.show(id);
  }, []);
  const selectFromPreview = useCallback((id: string) => {
    if (((latest.current as Partial<PageContent>).blocks ?? []).some((b) => b.id === id)) setSelected(id);
  }, []);

  const errors = useMemo(() => new Map(problems.filter((p) => !p.block || p.block === selected).map((p) => [p.path, p.message])), [problems, selected]);
  const editorInfo = useMemo(() => ({ errors, pages }), [errors, pages]);
  const unsaved = saving !== 'saved';
  const state = { saved: '', waiting: 'Saving soon', saving: 'Saving', failed: 'Not saved' }[saving];

  return (
    <MediaProvider base={mediaBase}>
      <EditorInfo.Provider value={editorInfo}>
        <div className="fixed inset-0 grid grid-rows-[auto_1fr] bg-mist lg:grid-cols-[minmax(24rem,30rem)_1fr]">
          <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-black/15 bg-white px-4 py-3 lg:col-span-2">
            <Link href={back.href} aria-label={`Back to ${back.name}`} title={`Back to ${back.name}`} className={iconButton}><Icon name="back" /></Link>
            <div className="min-w-0 flex-1 basis-48">
              <h1 className="truncate text-lg leading-tight font-bold">{info.name}</h1>
              <p role="status" className={`text-sm ${saving === 'failed' ? 'text-accent-text' : 'text-muted'}`}>{state || <Status live={info.live} changed={info.changed} />}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:gap-3">
              <div role="group" aria-label="Preview size" className={`rounded-md bg-mist p-0.5 lg:flex ${showPreview ? 'flex' : 'hidden'}`}>
                {(Object.keys(DEVICES) as Device[]).map((d) => (
                  <button key={d} type="button" aria-pressed={device === d} aria-label={DEVICES[d].name} title={`${DEVICES[d].name}, ${DEVICES[d].width} pixels wide`} onClick={() => setDevice(d)} className={`${iconButton} aria-pressed:bg-white aria-pressed:shadow-sm`}><Icon name={d} /></button>
                ))}
              </div>
              <button type="button" onClick={togglePreview} className={`${button} lg:hidden`}>{showPreview ? 'Edit' : 'Preview'}</button>
              {info.live && <a href={info.path} target="_blank" rel="noopener" className={`${button} max-sm:hidden`}>View on website<Icon name="open" className="size-4" /></a>}
              {info.live && info.changed && <button type="button" onClick={discard} disabled={busy} className={button}><span>Discard<span className="max-sm:sr-only"> changes</span></span></button>}
              {saving === 'failed' && <button type="button" onClick={() => void save()} className={button}>Try again</button>}
              <button type="button" onClick={publish} disabled={busy || (info.live && !info.changed && !unsaved)} className={primary}>{busy ? 'Working' : 'Publish'}</button>
            </div>
          </header>

          <main className={`min-h-0 overflow-y-auto border-r border-black/15 bg-white ${showPreview ? 'max-lg:hidden' : ''}`}>
            <div role="status">
              {message && (
                <p className={`border-b border-black/10 px-5 py-3 text-sm font-semibold ${message.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900'}`}>{message.text}</p>
              )}
              {problems.length > 0 && (
                <div className="border-b border-black/10 bg-red-50 px-5 py-3 text-sm text-red-900">
                  <p className="font-semibold">To publish, fix {problems.length === 1 ? 'this' : `these ${problems.length} things`} first:</p>
                  <ul className="mt-1.5 space-y-1">
                    {problems.map((p, i) => <li key={i}>{fields ? p.message : <button type="button" onClick={() => select(placeOf(p))} className="text-left underline underline-offset-2">{p.message}</button>}</li>)}
                  </ul>
                </div>
              )}
            </div>
            {tabs && (
              <nav aria-label="Parts of this service" className="flex gap-1 border-b border-black/10 px-5 pt-3">
                {tabs.map((t) => <Link key={t.docKey} href={`/admin/content/${t.docKey}`} aria-current={t.docKey === docKey ? 'page' : undefined} className="border-b-3 border-transparent px-3 pt-1 pb-2 font-semibold text-muted hover:text-ink aria-[current]:border-accent aria-[current]:text-ink">{t.name}</Link>)}
              </nav>
            )}
            {fields ? (
              <div className="p-5">
                {about && <p className="mb-6 text-muted">{about}</p>}
                <FieldList fields={fields} value={content} update={change} />
              </div>
            ) : (
              <Sections content={content as PageContent} update={change} selected={selected} onSelect={select} problems={problems} seoFields={SEO} />
            )}
            {doc.kind === 'record' && (
              <div className="flex flex-wrap gap-2 border-t border-black/10 p-5">
                {info.live && <button type="button" disabled={busy} onClick={() => leave('unpublish')} className={button}>Take off the website</button>}
                <button type="button" disabled={busy} onClick={() => leave('delete')} className={danger}><Icon name="trash" className="size-4" />Delete</button>
              </div>
            )}
          </main>

          <aside aria-label="Preview" className={`min-h-0 p-3 lg:p-5 ${showPreview ? '' : 'max-lg:hidden'}`}>
            <Preview ref={preview} path={info.path} device={device} onSelect={selectFromPreview} />
          </aside>
        </div>
      </EditorInfo.Provider>
    </MediaProvider>
  );
}
