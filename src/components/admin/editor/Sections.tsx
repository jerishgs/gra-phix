'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BLOCKS, BLOCK_GROUPS, MAX_BLOCKS, isShown, newBlock, toggleShown, type Block, type BlockType } from '@/cms/blocks';
import type { DocumentProblem, PageContent } from '@/cms/documents';
import type { Fields } from '@/cms/fields';
import { Icon, button, danger, iconButton } from '../ui';
import { FieldList, move, type Change } from './fields';

type Props = {
  content: PageContent;
  update: (change: Change) => void;
  selected: string | null;
  onSelect: (id: string | null) => void;
  problems: DocumentProblem[];
  seoFields: Fields;
};

const freshId = (type: BlockType) => `${type}-${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}`;
const summary = (b: Block) => ('title' in b.data && b.data.title) || '';

export default function Sections({ content, update, selected, onSelect, problems, seoFields }: Props) {
  const [adding, setAdding] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const leaving = useRef<string | null>(null); // the section that was just closed gets the focus back
  const { blocks } = content;
  const change = (apply: (blocks: Block[]) => Block[]) => update((page) => ({ ...(page as PageContent), blocks: apply((page as PageContent).blocks) }));
  const block = blocks.find((b) => b.id === selected);
  const close = () => {
    leaving.current = selected;
    onSelect(null);
  };
  const returnTo = (id: string) => (row: HTMLButtonElement | null) => {
    if (!row || leaving.current !== id) return;
    leaving.current = null;
    row.focus();
  };

  if (selected === 'seo') {
    return (
      <Panel title="Search and sharing" onBack={close}>
        <FieldList fields={seoFields} value={content.seo} path="seo" update={(apply) => update((page) => ({ ...(page as PageContent), seo: apply((page as PageContent).seo) }))} />
      </Panel>
    );
  }
  if (block) {
    return (
      <SectionEditor
        key={block.id}
        block={block}
        update={(apply) => change((all) => all.map((b) => (b.id === block.id ? (apply(b) as Block) : b)))}
        onBack={close}
        onCopy={() => {
          const copy = { ...structuredClone(block), id: freshId(block.type) };
          change((all) => all.flatMap((b) => (b.id === block.id ? [b, copy] : [b])));
          onSelect(copy.id);
        }}
        onDelete={() => {
          if (!window.confirm(`Delete the section “${summary(block) || BLOCKS[block.type].name}”?`)) return;
          onSelect(null);
          change((all) => all.filter((b) => b.id !== block.id));
        }}
        full={blocks.length >= MAX_BLOCKS}
      />
    );
  }

  return (
    <div className="p-5">
      <h2 className="mb-3 font-bold">Sections</h2>
      <ul className="space-y-1.5">
        {blocks.map((b, i) => {
          const name = BLOCKS[b.type].name;
          const label = summary(b) || name;
          const wrong = problems.some((p) => p.block === b.id);
          const shown = isShown(b);
          return (
            <li
              key={b.id}
              draggable
              onDragStart={(e) => { setDragged(i); e.dataTransfer.effectAllowed = 'move'; }}
              onDragOver={(e) => { if (dragged !== null) { e.preventDefault(); setTarget(i); } }}
              onDrop={(e) => { e.preventDefault(); if (dragged !== null && dragged !== i) change((all) => move(all, dragged, i)); }}
              onDragEnd={() => { setDragged(null); setTarget(null); }}
              className={`flex items-center gap-0.5 rounded-lg border pr-1 ${wrong ? 'border-accent-fill' : 'border-black/15'} ${target === i && dragged !== i ? 'outline-2 outline-accent' : ''} ${shown ? 'bg-white' : 'bg-mist'}`}
            >
              <span aria-hidden className="cursor-grab px-1 text-black/35"><Icon name="grip" /></span>
              <button ref={returnTo(b.id)} type="button" onClick={() => onSelect(b.id)} className="min-w-0 flex-1 py-2.5 text-left">
                <span className={`block truncate font-semibold ${shown ? '' : 'text-muted'}`}>{label}</span>
                <span className="block truncate text-sm text-muted">{[summary(b) && name, !shown && 'Hidden', wrong && 'Needs attention'].filter(Boolean).join(', ') || BLOCKS[b.type].about}</span>
              </button>
              <button type="button" aria-label={shown ? `Hide ${label}` : `Show ${label}`} title={shown ? 'Hide on the website' : 'Show on the website'} onClick={() => change((all) => all.map((x) => (x.id === b.id ? toggleShown(x) : x)))} className={iconButton}><Icon name={shown ? 'eye' : 'hidden'} className="size-4.5" /></button>
              <button type="button" aria-label={`Move ${label} up`} title="Move up" disabled={i === 0} onClick={() => change((all) => move(all, i, i - 1))} className={iconButton}><Icon name="up" className="size-4.5" /></button>
              <button type="button" aria-label={`Move ${label} down`} title="Move down" disabled={i === blocks.length - 1} onClick={() => change((all) => move(all, i, i + 1))} className={iconButton}><Icon name="down" className="size-4.5" /></button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => setAdding(true)} disabled={blocks.length >= MAX_BLOCKS} className={`${button} mt-3`}><Icon name="plus" className="size-4" />Add section</button>

      <h2 className="mt-9 mb-3 font-bold">Page</h2>
      <button ref={returnTo('seo')} type="button" onClick={() => onSelect('seo')} className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left ${problems.some((p) => p.path.startsWith('seo')) ? 'border-accent-fill' : 'border-black/15'}`}>
        <span><span className="block font-semibold">Search and sharing</span><span className="block text-sm text-muted">Title, description and image for search results and social media</span></span>
        <Icon name="chevron" className="size-5 shrink-0" />
      </button>

      {adding && (
        <AddSection
          blocks={blocks}
          onClose={() => setAdding(false)}
          onAdd={(type, position) => {
            const added = newBlock(type, freshId(type));
            change((all) => all.toSpliced(position, 0, added));
            setAdding(false);
            onSelect(added.id);
          }}
        />
      )}
    </div>
  );
}

function Panel({ title, note, source, onBack, children }: { title: string; note?: string; source?: { href: string; label: string }; onBack: () => void; children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="p-5">
      <button type="button" onClick={onBack} className="-ml-1 mb-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"><Icon name="back" className="size-4" />All sections</button>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      {source && <Link href={source.href} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4 hover:text-accent-text">{source.label}</Link>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function SectionEditor({ block, update, onBack, onCopy, onDelete, full }: { block: Block; update: (change: Change) => void; onBack: () => void; onCopy: () => void; onDelete: () => void; full: boolean }) {
  const [tab, setTab] = useState<'data' | 'settings'>('data');
  const def: { name: string; about: string; source?: { href: string; label: string }; fields: Fields; settings: Fields } = BLOCKS[block.type];
  const part = (name: 'data' | 'settings') => (apply: Change) => update((b) => ({ ...(b as Block), [name]: apply((b as Block)[name]) }));
  return (
    <Panel title={def.name} note={def.about} source={def.source} onBack={onBack}>
      {!isShown(block) && <p className="mb-5 rounded-md bg-mist px-3 py-2 text-sm">This section is hidden on the website.</p>}
      <div role="group" aria-label="What to edit" className="mb-6 grid grid-cols-2 rounded-md bg-mist p-0.5">
        {([['data', 'Content'], ['settings', 'Design']] as const).map(([key, name]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className="rounded px-3 py-2 text-sm font-semibold aria-pressed:bg-white aria-pressed:shadow-sm">{name}</button>)}
      </div>
      <FieldList key={tab} fields={tab === 'data' ? def.fields : def.settings} value={block[tab]} update={part(tab)} path={tab === 'data' ? '' : 'settings'} />
      <div className="mt-10 flex gap-2 border-t border-black/10 pt-5">
        <button type="button" onClick={onCopy} disabled={full} className={button}><Icon name="copy" className="size-4" />Duplicate</button>
        <button type="button" onClick={onDelete} className={danger}><Icon name="trash" className="size-4" />Delete section</button>
      </div>
    </Panel>
  );
}

function AddSection({ blocks, onAdd, onClose }: { blocks: Block[]; onAdd: (type: BlockType, position: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [position, setPosition] = useState(blocks.length);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} aria-label="Add a section" onClose={onClose} className="m-auto max-h-[90dvh] w-[min(52rem,94vw)] rounded-lg p-6 backdrop:bg-black/60">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Add a section</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className={iconButton}><Icon name="close" /></button>
      </div>
      <label className="flex flex-wrap items-center gap-3 font-semibold">
        Place it
        <select value={position} onChange={(e) => setPosition(Number(e.target.value))} className="max-w-full rounded-md border border-black/25 px-3 py-2 font-normal">
          <option value={0}>at the top</option>
          {blocks.map((b, i) => <option key={b.id} value={i + 1}>{i === blocks.length - 1 ? 'at the end' : `after “${summary(b) || BLOCKS[b.type].name}”`}</option>)}
        </select>
      </label>
      {Object.entries(BLOCK_GROUPS).map(([group, types]) => (
        <section key={group} className="mt-7">
          <h3 className="mb-2 font-bold">{group}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {types.map((type) => (
              <li key={type}>
                <button type="button" onClick={() => onAdd(type, position)} className="flex h-full w-full flex-col rounded-lg border border-black/15 p-3 text-left hover:border-ink hover:bg-mist">
                  <span className="block font-semibold">{BLOCKS[type].name}</span>
                  <span className="block text-sm text-muted">{BLOCKS[type].about}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </dialog>
  );
}
