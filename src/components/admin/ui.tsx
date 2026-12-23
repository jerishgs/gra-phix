// Shared look of the admin: a few class lists and one small icon set.
export const inputStyle =
  'w-full rounded-md border border-black/25 bg-white px-3 py-2 text-[0.9375rem] outline-none focus:border-ink focus:ring-3 focus:ring-ink/15 aria-invalid:border-accent-fill';
const base = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-sm font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-45';
export const button = `${base} border-black/25 bg-white hover:border-ink`;
export const primary = `${base} border-ink bg-ink text-white hover:border-accent-fill hover:bg-accent-fill`;
export const danger = `${base} border-black/25 bg-white text-accent-text hover:border-accent-text`;
export const iconButton = 'grid size-9 shrink-0 place-items-center rounded-md hover:bg-black/8 disabled:pointer-events-none disabled:opacity-25';

const PATHS = {
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  chevron: 'M9 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  hidden: 'M4 4l16 16M9.5 5.4A10 10 0 0112 5c6 0 10 7 10 7a17 17 0 01-3 3.7M6 7.3A17 17 0 002 12s4 7 10 7a10 10 0 004-.9',
  desktop: 'M3 5h18v11H3zM8 20h8M12 16v4',
  tablet: 'M6 3h12v18H6zM11 18h2',
  phone: 'M8 3h8v18H8zM11 18h2',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  grip: 'M9 5v.01M15 5v.01M9 12v.01M15 12v.01M9 19v.01M15 19v.01',
} as const;
export type IconName = keyof typeof PATHS;

export const Icon = ({ name, className = 'size-5' }: { name: IconName; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'grip' ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d={PATHS[name]} />
  </svg>
);

export function Status({ live, changed }: { live: boolean; changed: boolean }) {
  const [text, dot] = !live ? ['Not published', 'bg-black/30'] : changed ? ['Unpublished changes', 'bg-accent'] : ['Live', 'bg-emerald-600'];
  return <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap"><span aria-hidden className={`size-2 rounded-full ${dot}`} />{text}</span>;
}
