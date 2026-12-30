'use client';

import Image from 'next/image';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { finishUploadAction, listMediaAction, prepareUploadAction } from '@/app/admin/content-actions';
import { fileUrl } from '@/cms/artwork';
import type { ImageValue } from '@/cms/fields';
import { fileProblem, kindOf, typesOf, type MediaItem, type MediaKind } from '@/cms/media-types';
import { Icon, iconButton, inputStyle, primary } from './ui';

/* ---------- upload ---------- */
// The size is stored with the file so pages can reserve the right space before it loads.
async function measure(file: File): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    if (file.type === 'image/svg+xml') {
      const svg = new DOMParser().parseFromString(await file.text(), 'image/svg+xml').documentElement;
      const box = (svg.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number);
      const [w, h] = box.length === 4 && box[2] > 0 && box[3] > 0 ? [box[2], box[3]] : [parseFloat(svg.getAttribute('width') ?? ''), parseFloat(svg.getAttribute('height') ?? '')];
      const scale = 1000 / Math.max(w, h);
      if (Number.isFinite(scale)) return { width: Math.round(w * scale), height: Math.round(h * scale) };
    }
    if (kindOf(file.type) === 'video') {
      return await new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.onloadedmetadata = () => resolve({ width: video.videoWidth, height: video.videoHeight });
        video.onerror = reject;
        video.src = url;
      });
    }
    const image = new window.Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } catch {
    throw new Error('This file could not be opened. It may be damaged.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

function send(url: string, file: File, onProgress: (percent: number) => void): Promise<void> {
  const body = new FormData();
  body.append('cacheControl', '31536000'); // file names are unique, so browsers may keep them
  body.append('', file);
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const fail = () => reject(new Error('The upload was interrupted. Please try again.'));
    request.upload.onprogress = (e) => onProgress(Math.round((e.loaded / e.total) * 100));
    request.onload = () => (request.status < 300 ? resolve() : fail());
    request.onerror = fail;
    request.open('PUT', url);
    request.send(body);
  });
}

async function upload(file: File, kind: MediaKind | undefined, onProgress: (percent: number) => void): Promise<MediaItem> {
  const problem = fileProblem(file.type, file.size, kind);
  if (problem) throw new Error(problem);
  const size = await measure(file);
  const start = await prepareUploadAction(file.type, file.size);
  if (!start.ok) throw new Error(start.message);
  await send(start.url, file, onProgress);
  const done = await finishUploadAction({ path: start.path, name: file.name, ...size });
  if (!done.ok) throw new Error(done.message);
  return done.item;
}

/* ---------- library ---------- */
export function Thumbnail({ path, base, className = '' }: { path: string; base: string; className?: string }) {
  const src = fileUrl(base, path);
  if (/\.(mp4|webm)$/.test(path)) return <video src={`${src}#t=0.1`} preload="metadata" muted className={`bg-ink object-contain ${className}`} />;
  // A grey that shows both black and white logos.
  return <Image src={src} alt="" width={240} height={180} className={`bg-[#a9a9a9] object-contain ${className}`} />;
}

type Pending = { key: number; name: string; percent: number; error?: string };

export function MediaBrowser({ base, kind, selected, onSelect, items, setItems }: {
  base: string; kind?: MediaKind; selected?: string; onSelect: (item: MediaItem) => void; items: MediaItem[] | null; setItems: (change: (items: MediaItem[] | null) => MediaItem[] | null) => void;
}) {
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState<Pending[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const reply = await listMediaAction(kind, search).catch(() => null);
      if (!current) return;
      setError(reply?.ok ? '' : (reply?.message ?? 'The library could not be loaded.'));
      setItems(() => (reply?.ok ? reply.items : []));
    }, search ? 300 : 0);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [kind, search, setItems]);

  async function add(files: File[]) {
    const jobs = files.map((file, i) => ({ file, key: Date.now() + i }));
    setPending((p) => [...jobs.map(({ file, key }) => ({ key, name: file.name, percent: 0 })), ...p.filter((x) => !x.error)]);
    const change = (key: number, values: Partial<Pending>) => setPending((p) => p.map((x) => (x.key === key ? { ...x, ...values } : x)));
    for (const { file, key } of jobs) {
      try {
        const item = await upload(file, kind, (percent) => change(key, { percent }));
        setPending((p) => p.filter((x) => x.key !== key));
        setItems((current) => [item, ...(current ?? [])]);
        if (jobs.length === 1) onSelect(item);
      } catch (e) {
        change(key, { error: e instanceof Error ? e.message : 'The upload failed.' });
      }
    }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); void add([...e.dataTransfer.files]); }}
      className={`flex min-h-0 flex-1 flex-col gap-4 ${over ? 'outline-3 outline-offset-4 outline-accent' : ''}`}
    >
      <div className="flex flex-wrap gap-3">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or alternative text" aria-label="Search files" className={`${inputStyle} min-w-0 flex-1 basis-56`} />
        <button type="button" onClick={() => input.current?.click()} className={primary}><Icon name="plus" />Upload</button>
        <input ref={input} type="file" multiple accept={typesOf(kind).join(',')} aria-label="Choose files to upload" className="sr-only" tabIndex={-1} onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
      </div>
      <div role="status">
        {error && <p className="text-sm text-accent-text">{error}</p>}
        {pending.map((p) => <p key={p.key} className={`text-sm ${p.error ? 'text-accent-text' : ''}`}>{p.name}: {p.error ?? (p.percent < 100 ? `${p.percent}%` : 'finishing')}</p>)}
      </div>
      {items?.length === 0 && !error && <p className="py-10 text-muted">{search ? 'No files match your search.' : 'No files yet. Upload one, or drop files here.'}</p>}
      <ul className="grid min-h-0 grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] content-start gap-3 overflow-y-auto p-1">
        {items?.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onSelect(item)} aria-pressed={selected === item.id} className="block w-full rounded-md border-2 border-transparent bg-mist p-1.5 text-left hover:border-ink aria-pressed:border-accent">
              <Thumbnail path={item.path} base={base} className="aspect-4/3 w-full rounded-sm" />
              <span className="mt-1.5 block truncate text-xs font-semibold">{item.name}</span>
              <span className="block text-xs text-muted">{item.width} × {item.height}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- picker: any field can ask for a file ---------- */
type Request = { kind: MediaKind; resolve: (value: ImageValue | null) => void };
const Context = createContext<{ base: string; pick: (kind: MediaKind) => Promise<ImageValue | null> } | null>(null);

export function useMedia() {
  const media = useContext(Context);
  if (!media) throw new Error('MediaProvider is missing.');
  return media;
}

export function MediaProvider({ base, children }: { base: string; children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const pick = useCallback((kind: MediaKind) => new Promise<ImageValue | null>((resolve) => setRequest({ kind, resolve })), []);
  const media = useMemo(() => ({ base, pick }), [base, pick]);
  const finish = (value: ImageValue | null) => {
    request?.resolve(value);
    setRequest((current) => (current === request ? null : current)); // an upload may finish after its dialog was closed
  };
  return (
    <Context.Provider value={media}>
      {children}
      {request && <Picker base={base} kind={request.kind} onFinish={finish} />}
    </Context.Provider>
  );
}

function Picker({ base, kind, onFinish }: { base: string; kind: MediaKind; onFinish: (value: ImageValue | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const choose = ({ id, path, alt, width, height }: MediaItem) => {
    dialog.current?.close(); // gives the focus back to the button that opened it
    onFinish({ id, path, alt, width, height });
  };
  return (
    <dialog ref={dialog} aria-label={`Choose ${kind === 'image' ? 'an image' : 'a video'}`} onClose={() => onFinish(null)} className="m-auto h-[min(46rem,90dvh)] w-[min(64rem,94vw)] rounded-lg p-6 backdrop:bg-black/60 open:flex open:flex-col">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Choose {kind === 'image' ? 'an image' : 'a video'}</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className={iconButton}><Icon name="close" /></button>
      </div>
      <MediaBrowser base={base} kind={kind} items={items} setItems={setItems} onSelect={choose} />
    </dialog>
  );
}
