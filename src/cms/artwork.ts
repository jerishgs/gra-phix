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
  art(13, 'about-wide.jpg', 'Twisted diamond', 'Square frames turning inside each other around a glowing red diamond', [2400, 1350], 254900),
  art(14, 'services-wide.jpg', 'Steps to a diamond, wide', 'Black steps rising to a white diamond in front of a red glow', [2400, 1350], 102859),
  art(15, 'portfolio-wide.jpg', 'Gallery in the dark', 'A row of large framed pictures standing on a dark, shining floor', [2400, 1350], 177691),
  art(16, 'insights-wide.jpg', 'Open book', 'An open book with a black cover and one red page', [2400, 1350], 121779),
  art(17, 'contact-wide.jpg', 'Diamond above a red line', 'A white diamond floating above a glowing red line', [2400, 1350], 83028),
  art(18, 'graphic-wide.jpg', 'Shapes on red, wide', 'A black and a white diamond with grey bars on a red ground', [2400, 1350], 103454),
  art(19, 'social-wide.jpg', 'Field of diamonds, wide', 'Rows of dark diamonds, lit up around one bright red diamond', [2400, 1350], 291684),
  art(20, 'ppc-wide.jpg', 'Rings of bars, wide', 'Rings of white and black bars around a red diamond', [2400, 1350], 291552),
  art(21, 'branding-wide.jpg', 'Diamond cut from a block, wide', 'A white diamond next to the black block it was cut from, on a red ground', [2400, 1350], 97922),
  art(22, 'seo-wide.jpg', 'Stack of bars, wide', 'A stack of dark bars with one long red bar near the top', [2400, 1350], 112157),
  art(23, 'web-wide.jpg', 'Layers of a page, wide', 'The parts of a web page floating in front of a dark screen, with one red button', [2400, 1350], 111965),
  art(24, 'steps.jpg', 'Steps to a diamond', 'Black steps rising to a white diamond on a red ground', [1600, 1600], 99982),
  art(25, 'posts.jpg', 'Posts in a row', 'Seven square posts in black, white and red, standing one behind the other', [1600, 1200], 155925),
  art(26, 'poster.jpg', 'Lit poster', 'A lit poster in the dark with a white diamond inside a red one', [1200, 1500], 95273),
  art(27, 'brochure.jpg', 'Folded brochure', 'A standing brochure with a red, a white and a black panel', [1600, 1200], 144985),
  art(28, 'slides.jpg', 'Presentation slides', 'The slides of a presentation laid out in rows', [1600, 1200], 264148),
  art(29, 'packaging.jpg', 'Boxes', 'A black box with a red diamond on top of a flat white and red box', [1200, 1500], 124224),
  art(30, 'stationery.jpg', 'Stationery', 'A folder, letterhead, envelope and business cards on a red table', [1600, 1200], 139623),
  art(31, 'post-1.jpg', 'Post: Have an idea?', 'Red post with the words: Have an idea?', [1080, 1080], 66496),
  art(32, 'post-2.jpg', 'Post: Seen. Remembered. Chosen.', 'Dark post with the words: Seen. Remembered. Chosen.', [1080, 1080], 172986),
  art(33, 'post-3.jpg', 'Post: Ideas brought to life', 'White post with a black and a red diamond and the words: Ideas brought to life.', [1080, 1080], 56700),
  art(34, 'post-4.jpg', 'Post: The four steps', 'Light post with four red diamonds on a line and the words: Discover, Strategize, Create, Grow', [1080, 1080], 72353),
  art(35, 'post-5.jpg', 'Post: Distinctive ideas', 'Black post with the words: Distinctive ideas, not trends for their own sake.', [1080, 1080], 66237),
  art(36, 'post-6.jpg', 'Post: Logo and pattern', 'The GRAPHIX_ logo in front of a pattern of red and black diamonds', [1080, 1080], 100134),
  art(37, 'post-7.jpg', 'Post: An identity', 'Red post with a white diamond taken out of a black block', [1080, 1080], 106344),
  art(38, 'post-8.jpg', 'Post: Be found', 'White post with a red diamond among white ones and the words: Be found by the people looking for you.', [1080, 1080], 124274),
  art(39, 'site-wide.jpg', 'This website on a wide screen', 'The Services page of this website from top to bottom on a wide screen', [1800, 7088], 1057183),
  art(40, 'site-phone.jpg', 'This website on a phone', 'The Services page of this website from top to bottom on a phone', [780, 12428], 894673),
];

// Upright screens show only a part of a wide video. They get that part as a smaller file of its own, which
// fits only as long as the same part of the picture is kept in view (FOCUS in render/parts.tsx).
export const PHONE_CUTS = [{ video: 'art/hero.mp4', focus: 'right-center', cut: 'art/hero-phone.mp4' }];
export const phoneCut = (video: string, focus: string) => PHONE_CUTS.find((c) => c.video === video && c.focus === focus)?.cut;

const PATHS = new Set(ARTWORK.map((a) => a.path));
export const isArtwork = (path: string) => PATHS.has(path);

// The address of a file, given the address of the folder that holds uploads.
export const fileUrl = (base: string, path: string) => (isArtwork(path) ? `/${path}` : base + path);
