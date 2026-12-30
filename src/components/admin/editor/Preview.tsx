'use client';

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';

export type ToPreview = { type: 'refresh' | 'show'; path: string; id?: string };
export type ToEditor = { type: 'select'; id: string };

export const DEVICES = {
  desktop: { name: 'Desktop', width: 1440, height: 900 },
  tablet: { name: 'Tablet', width: 820, height: 1180 },
  phone: { name: 'Phone', width: 390, height: 844 },
} as const;
export type Device = keyof typeof DEVICES;

// The address of a page in the preview.
export const previewOf = (path: string) => `/admin/preview${path.replace(/\/(?=\?|$)/, '')}`;

export type PreviewHandle = { refresh: () => void; show: (id: string) => void };

// The page in a frame with the real size of the device, scaled down to fit. Media queries and
// full-screen sections therefore behave as they will for a visitor.
export default function Preview({ path, device, onSelect, ref }: { path: string; device: Device; onSelect: (id: string) => void; ref: Ref<PreviewHandle> }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [start] = useState(path);
  const shown = useRef(path);
  const [room, setRoom] = useState({ width: 0, height: 0 });

  const tell = useCallback((message: ToPreview) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);
  useImperativeHandle(ref, () => ({ refresh: () => tell({ type: 'refresh', path }), show: (id) => tell({ type: 'show', path, id }) }), [tell, path]);

  // Publishing a new web address moves the page; the frame follows it.
  useEffect(() => {
    if (shown.current !== path) tell({ type: 'refresh', path });
    shown.current = path;
  }, [path, tell]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent<ToEditor>) => {
      if (event.origin === window.location.origin && event.source === frame.current?.contentWindow && event.data?.type === 'select') onSelect(event.data.id);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onSelect]);

  const { name, width, height } = DEVICES[device];
  const scale = Math.min(1, room.width / width, room.height / height);
  return (
    <div ref={box} className="relative size-full overflow-hidden">
      <iframe
        ref={frame}
        src={previewOf(start)}
        title={`Preview, ${name.toLowerCase()} size`}
        className="absolute top-0 left-1/2 origin-top -translate-x-1/2 bg-white shadow-xl"
        style={{ width, height, transform: `scale(${scale})` }}
      />
    </div>
  );
}
