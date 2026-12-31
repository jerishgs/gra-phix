import type { MediaItem } from './media-types.ts';

// Pictures and the video made for this website, from the two marks of the logo: the underscore
// and the diamond. The files are in public/art. The media library offers them next to the
// uploads, and they are used in the same way.
const art = (n: number, file: string, name: string, alt: string, [width, height]: [number, number], size: number): MediaItem => ({
  id: `a27f0000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  path: `art/${file}`,
  kind: file.endsWith('.mp4') ? 'video' : 'image',
  mime: file.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg',
  name, alt, width, height, size,
});

export const ARTWORK: readonly MediaItem[] = [
  art(1, 'hero.jpg', 'Spiral', 'A spiral of black bars lit in red, turning away into the dark', [2400, 1350], 241457),
  art(2, 'about.jpg', 'Sliced diamond', 'A tall diamond cut into thin black slices around a glowing red core', [1400, 1750], 185554),
  art(3, 'cta.jpg', 'Diamond above a line', 'A black diamond above a long black bar, in front of a red glow', [2400, 1350], 115794),
  art(4, 'graphic.jpg', 'Shapes on red', 'Black and white diamonds and bars arranged on a red ground', [1600, 1600], 96701),
  art(5, 'social.jpg', 'Field of diamonds', 'A field of dark diamonds with a wave spreading from one bright red diamond', [1600, 1600], 320883),
  art(6, 'ppc.jpg', 'Rings of bars', 'Rings of white and black bars closing in on a red diamond', [1600, 1600], 265718),
  art(7, 'branding.jpg', 'Diamond cut from a block', 'A white diamond taken out of a black block, on a red ground', [1600, 1600], 87864),
  art(8, 'seo.jpg', 'Stack of bars', 'A stack of dark bars with one red bar standing out', [1600, 1600], 112403),
  art(9, 'web.jpg', 'Layers of a page', 'The parts of a web page floating in front of each other, with one red button', [1600, 1600], 93557),
  art(10, 'glance.jpg', 'One red among many', 'A field of white diamonds with a single red one rising out of it', [1600, 1000], 205513),
  art(11, 'checklist.jpg', 'Checklist', 'Red diamonds next to dark bars, set out like a checklist, with three of five lit', [1600, 1000], 57749),
  art(12, 'hero.mp4', 'Spiral, moving', 'A spiral of black bars rolling forward', [1600, 900], 580766),
];

const PATHS = new Set(ARTWORK.map((a) => a.path));
export const isArtwork = (path: string) => PATHS.has(path);

// The address of a file, given the address of the folder that holds uploads.
export const fileUrl = (base: string, path: string) => (isArtwork(path) ? `/${path}` : base + path);
