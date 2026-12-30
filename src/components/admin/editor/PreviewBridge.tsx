'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { previewOf, type ToEditor, type ToPreview } from './Preview';

const ROOT = '/admin/preview';

// Runs inside the previewed page. Shows new drafts as they are saved, scrolls to the section
// being edited, reports clicks on sections, and keeps links inside the preview.
export default function PreviewBridge() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const show = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    const tell = (message: ToEditor) => window.parent.postMessage(message, window.location.origin);

    const onMessage = (event: MessageEvent<ToPreview>) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const { type, path, id } = event.data;
      const page = previewOf(path);
      // The loading screen, which plays only while a page is loaded.
      if (page.includes('?')) { if (type === 'refresh') window.location.assign(page); }
      else if (pathname !== page) router.push(page + (id ? `#${id}` : ''));
      else if (type === 'refresh') router.refresh();
      else if (id) show(id);
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      const link = target.closest<HTMLAnchorElement>('a[href]');
      if (link) {
        const url = new URL(link.href);
        if (url.origin !== window.location.origin || url.pathname.startsWith(ROOT)) return;
        event.preventDefault();
        event.stopPropagation();
        router.push(ROOT + url.pathname.replace(/\/$/, '') + url.hash);
      } else if (!target.closest('button, input, select, textarea, summary, video')) {
        const section = target.closest('main section[id]');
        if (section) tell({ type: 'select', id: section.id });
      }
    };

    // The enquiry form would record a real enquiry.
    const onSubmit = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener('message', onMessage);
    window.addEventListener('click', onClick, true);
    window.addEventListener('submit', onSubmit, true);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('submit', onSubmit, true);
    };
  }, [router, pathname]);

  return null;
}
