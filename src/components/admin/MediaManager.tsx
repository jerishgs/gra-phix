'use client';

import { useState } from 'react';
import { deleteMediaAction, setAltTextAction } from '@/app/admin/content-actions';
import { isArtwork } from '@/cms/artwork';
import type { MediaItem } from '@/cms/media-types';
import { MediaBrowser, Thumbnail } from './MediaLibrary';
import { Icon, button, danger, inputStyle } from './ui';

export default function MediaManager({ base }: { base: string }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [selectedId, setSelectedId] = useState<string>();
  const selected = items?.find((i) => i.id === selectedId);
  return (
    <div className="grid gap-8 rounded-lg bg-white p-5 xl:grid-cols-[1fr_20rem]">
      <MediaBrowser base={base} items={items} setItems={setItems} selected={selectedId} onSelect={(item) => setSelectedId(item.id)} />
      {selected && (
        <Details
          key={selected.id}
          item={selected}
          base={base}
          onChange={(alt) => setItems((all) => all?.map((i) => (i.id === selected.id ? { ...i, alt } : i)) ?? null)}
          onDelete={() => { setSelectedId(undefined); setItems((all) => all?.filter((i) => i.id !== selected.id) ?? null); }}
        />
      )}
    </div>
  );
}

function Details({ item, base, onChange, onDelete }: { item: MediaItem; base: string; onChange: (alt: string) => void; onDelete: () => void }) {
  const [alt, setAlt] = useState(item.alt);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<{ ok: boolean; message?: string }>, done: () => void) {
    setBusy(true);
    const reply = await action().catch(() => ({ ok: false, message: 'The website could not be reached.' }));
    setBusy(false);
    setMessage(reply.ok ? '' : (reply.message ?? ''));
    if (reply.ok) done();
  }

  return (
    <section aria-label={item.name} className="space-y-4 max-xl:-order-1">
      <Thumbnail path={item.path} base={base} className="aspect-4/3 w-full rounded-md" />
      <div>
        <h2 className="font-bold break-words">{item.name}</h2>
        <p className="text-sm text-muted">{item.width} × {item.height} pixels, {item.size < 1e6 ? `${Math.max(1, Math.round(item.size / 1e3))} KB` : `${(item.size / 1e6).toFixed(1)} MB`}</p>
      </div>
      {isArtwork(item.path) ? (
        <p className="text-sm text-muted">Made for this website and always available. It cannot be changed or deleted here.</p>
      ) : (
        <>
          <form action={() => run(() => setAltTextAction(item.id, alt), () => { onChange(alt); setMessage('Saved.'); })}>
            <label className="block text-sm font-semibold">Alternative text<input value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} className={`${inputStyle} mt-1.5 font-normal`} /></label>
            <p className="mt-1.5 mb-3 text-sm text-muted">Filled in for you the next time you use this file. Places that already use it keep their own text.</p>
            <button type="submit" disabled={busy || alt === item.alt} className={button}>Save</button>
          </form>
          <button type="button" disabled={busy} onClick={() => { if (window.confirm(`Delete “${item.name}”? This cannot be undone.`)) void run(() => deleteMediaAction(item.id), onDelete); }} className={danger}><Icon name="trash" className="size-4" />Delete</button>
        </>
      )}
      <p role="status" className="text-sm">{message}</p>
    </section>
  );
}
