import { clean, problems, type Field, type Fields, type Problem, type Values } from './fields.ts';

// The section types an administrator can put on a page. Each has content fields and design
// settings. Renderers live in src/cms/render and are matched by the same type name.

const label = { kind: 'text', label: 'Small label above the headline', max: 60 } as const;
const title = { kind: 'text', label: 'Headline', max: 160 } as const;
const text = { kind: 'textarea', label: 'Text', max: 800 } as const;
const link = { kind: 'link', label: 'Button or link' } as const;

const BACKGROUNDS = { white: 'White', mist: 'Light grey', charcoal: 'Charcoal', black: 'Black', red: 'Brand red' } as const;
const HEIGHTS = { auto: 'Fit the content', screen: 'Fill the screen' } as const;
const ALIGN = { left: 'Left', center: 'Centred' } as const;
const ANIMATIONS = { reveal: 'Headlines rise, pictures open', fade: 'Fade in', rise: 'Rise up', zoom: 'Zoom in', none: 'None' } as const;

type Look = { background?: keyof typeof BACKGROUNDS; height?: keyof typeof HEIGHTS; animation?: keyof typeof ANIMATIONS };

// Design controls every section has, plus any extra ones for that section type.
function design<const E extends Fields = Record<never, Field>>(look: Look = {}, extra: E = {} as E) {
  return {
    ...extra,
    background: { kind: 'select', label: 'Background', options: BACKGROUNDS, default: look.background ?? 'white', help: 'The text colour changes with it, so the section stays readable.' },
    align: { kind: 'select', label: 'Text alignment', options: ALIGN, default: 'left' },
    height: { kind: 'select', label: 'Section height', options: HEIGHTS, default: look.height ?? 'auto', help: 'A section that fills the screen still grows if its content needs more room.' },
    animation: { kind: 'select', label: 'Entrance animation', options: ANIMATIONS, default: look.animation ?? 'reveal', help: 'Plays once, when a visitor reaches the section.' },
    desktop: { kind: 'toggle', label: 'Show on desktop and tablet', default: true },
    mobile: { kind: 'toggle', label: 'Show on phones', default: true },
  } as const;
}

// For a picture that lies behind the text.
const backdrop = {
  shade: { kind: 'select', label: 'Shade over the picture', options: { strong: 'Strong, for photos', light: 'Light, only behind the text', none: 'None' }, help: 'Keeps the text readable.' },
  focus: { kind: 'select', label: 'Part of the picture to keep in view', options: { center: 'Centre', left: 'Left edge', 'left-center': 'Left of the centre', 'right-center': 'Right of the centre', right: 'Right edge' }, help: 'Narrow screens cut off the sides.' },
} as const;

const STEPS = { kind: 'list', label: 'Steps', item: 'Step', max: 8, required: true, of: { title: { kind: 'text', label: 'Step name', max: 60, required: true }, text: { ...text, max: 300 } } } as const;

// "source" is the admin page that holds what a section shows, when that is not the section itself.
const from = (href: string, label: string) => ({ href: `/admin/${href}`, label });

export const BLOCKS = {
  hero: {
    name: 'Hero',
    about: 'Opening section with a large headline, text and buttons.',
    fields: {
      label,
      title: { ...title, required: true },
      text,
      primary: { kind: 'link', label: 'Main button' },
      secondary: { kind: 'link', label: 'Second button' },
      image: { kind: 'image', label: 'Image' },
      video: { kind: 'video', label: 'Background video', help: 'Plays silently on a loop. The image is shown until it loads.' },
    },
    settings: design({ background: 'black', height: 'screen' }, {
      layout: { kind: 'select', label: 'Layout', options: { text: 'Text only', split: 'Text beside the image', cover: 'Image or video behind the text' } },
      ...backdrop,
    }),
  },
  statement: {
    name: 'Editorial statement',
    about: 'One large headline with supporting text.',
    fields: { label, title: { ...title, required: true }, text, link },
    settings: design({ height: 'screen' }, {
      layout: { kind: 'select', label: 'Layout', options: { stacked: 'Text below the headline', beside: 'Text beside the headline' } },
    }),
  },
  split: {
    name: 'Image and text',
    about: 'Text on one side, an image on the other.',
    fields: { label, title: { ...title, required: true }, text: { kind: 'richtext', label: 'Text', max: 5000 }, link, image: { kind: 'image', label: 'Image' } },
    settings: design({}, { imageSide: { kind: 'select', label: 'Image position', options: { right: 'Right', left: 'Left' } } }),
  },
  image: {
    name: 'Full-width image',
    about: 'A single large image with an optional caption.',
    fields: { image: { kind: 'image', label: 'Image', required: true }, caption: { kind: 'text', label: 'Caption', max: 200 } },
    settings: design({}, { width: { kind: 'select', label: 'Image width', options: { full: 'Edge to edge', page: 'Page width' } } }),
  },
  video: {
    name: 'Video showcase',
    about: 'An uploaded video with an optional headline.',
    fields: { title, text, video: { kind: 'video', label: 'Video', required: true }, poster: { kind: 'image', label: 'Image shown before it plays' } },
    settings: design({ background: 'black' }, {
      playback: { kind: 'select', label: 'Playback', options: { click: 'Visitor presses play', loop: 'Plays silently on a loop' } },
    }),
  },
  projects: {
    name: 'Project showcase',
    about: 'Projects from Portfolio. Hidden while there are none, unless you write a message.',
    source: from('projects', 'Edit projects'),
    fields: {
      label,
      title,
      text,
      link,
      category: { kind: 'text', label: 'Only this category', max: 60, help: 'Leave empty to include every category.' },
      empty: { kind: 'richtext', label: 'Message when there are no projects', max: 600 },
    },
    settings: design({}, {
      show: { kind: 'select', label: 'Which projects', options: { featured: 'Up to four, each filling the screen, featured ones first', all: 'All, with category filters' } },
    }),
  },
  stats: {
    name: 'Statistics',
    about: 'Figures from Site settings, Statistics. Hidden while none are switched on.',
    source: from('content/global/stats', 'Edit the figures'),
    fields: { label, title, text },
    settings: design({ background: 'charcoal' }),
  },
  services: {
    name: 'Services',
    about: 'Your published services, linked to their pages.',
    source: from('services', 'Edit services'),
    fields: { label, title, text, link },
    settings: design({}, {
      layout: { kind: 'select', label: 'Layout', options: { list: 'Interactive list', stage: 'Full-screen pictures beside the list', panels: 'Alternating panels', grid: 'Grid' } },
    }),
  },
  process: {
    name: 'Timeline',
    about: 'Numbered steps in order.',
    fields: { label, title, text, steps: STEPS },
    settings: design({ background: 'black' }, {
      layout: { kind: 'select', label: 'Layout', options: { across: 'Side by side', down: 'Top to bottom', journey: 'Large words on a drawn line' } },
    }),
  },
  features: {
    name: 'Key points',
    about: 'A set of short points, such as values, capabilities or benefits.',
    fields: {
      label,
      title,
      text,
      items: { kind: 'list', label: 'Points', item: 'Point', max: 16, required: true, of: { title: { kind: 'text', label: 'Point', max: 100, required: true }, text: { ...text, max: 500 } } },
      link,
    },
    settings: design({}, {
      layout: { kind: 'select', label: 'Layout', options: { columns: 'Columns', rows: 'Large rows' } },
    }),
  },
  clients: {
    name: 'Client logos',
    about: 'Logos from Site settings, Clients. Hidden while none are switched on.',
    source: from('content/global/clients', 'Edit clients'),
    fields: { title, text },
    settings: design(),
  },
  insights: {
    name: 'Articles',
    about: 'Published articles from Insights.',
    source: from('posts', 'Edit articles'),
    fields: { label, title, text, link, empty: { kind: 'richtext', label: 'Message when there are no articles', max: 600 } },
    settings: design({}, {
      show: { kind: 'select', label: 'Which articles', options: { latest: 'Latest three', all: 'All, with category filters' } },
    }),
  },
  testimonials: {
    name: 'Testimonials',
    about: 'Quotes from Site settings, Testimonials. Hidden while none are switched on.',
    source: from('content/global/testimonials', 'Edit testimonials'),
    fields: { title },
    settings: design({ background: 'mist' }),
  },
  cta: {
    name: 'Call to action',
    about: 'Closing invitation. Anything left empty uses the site-wide call to action.',
    source: from('content/global/cta', 'Edit the site-wide text'),
    fields: { title, text, link, image: { kind: 'image', label: 'Picture behind the text' } },
    settings: design({ background: 'black', height: 'screen' }, backdrop),
  },
  faq: {
    name: 'Questions and answers',
    about: 'Questions that open to show the answer.',
    fields: {
      title,
      text,
      items: { kind: 'list', label: 'Questions', item: 'Question', max: 30, required: true, of: { question: { kind: 'text', label: 'Question', max: 200, required: true }, answer: { kind: 'richtext', label: 'Answer', max: 3000, required: true } } },
    },
    settings: design(),
  },
  text: {
    name: 'Long text',
    about: 'Formatted text, for example a privacy policy.',
    fields: { title, body: { kind: 'richtext', label: 'Text', required: true } },
    settings: design(),
  },
  contact: {
    name: 'Contact details and form',
    about: 'Contact details from Site settings, next to the enquiry form.',
    source: from('content/global/contact', 'Edit the contact details'),
    fields: {
      title,
      text,
      budgets: { kind: 'list', label: 'Budget choices', item: 'Budget', max: 10, of: { label: { kind: 'text', label: 'Budget range', max: 60, required: true } } },
      submit: { kind: 'text', label: 'Send button', max: 40, required: true },
      success: { kind: 'text', label: 'Message after sending', max: 200, required: true },
      labels: {
        kind: 'group',
        label: 'Form labels',
        of: {
          name: { kind: 'text', label: 'Full name', max: 60, required: true },
          email: { kind: 'text', label: 'Email', max: 60, required: true },
          phone: { kind: 'text', label: 'Phone', max: 60, required: true },
          company: { kind: 'text', label: 'Company', max: 60, required: true },
          website: { kind: 'text', label: 'Website', max: 60, required: true },
          service: { kind: 'text', label: 'Required service', max: 60, required: true },
          budget: { kind: 'text', label: 'Project budget', max: 60, required: true },
          message: { kind: 'text', label: 'Message', max: 60, required: true },
          choose: { kind: 'text', label: 'Text shown before a service is chosen', max: 60, required: true },
          other: { kind: 'text', label: 'Choice for any other service', max: 60, required: true },
          noBudget: { kind: 'text', label: 'Choice for no stated budget', max: 60, required: true },
        },
      },
    },
    settings: design(),
  },
} as const satisfies Record<string, { name: string; about: string; source?: { href: string; label: string }; fields: Fields; settings: Fields }>;

export type BlockType = keyof typeof BLOCKS;
type BlockOfType<T extends BlockType> = {
  id: string;
  type: T;
  enabled: boolean;
  data: Values<(typeof BLOCKS)[T]['fields']>;
  settings: Values<(typeof BLOCKS)[T]['settings']>;
};
export type Block<T extends BlockType = BlockType> = { [K in T]: BlockOfType<K> }[T];

export const MAX_BLOCKS = 40;
const BLOCK_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const isBlockType = (type: unknown): type is BlockType => typeof type === 'string' && Object.hasOwn(BLOCKS, type);

export function newBlock(type: BlockType, id: string): Block {
  const def = BLOCKS[type];
  return { id, type, enabled: true, data: clean(def.fields as Fields, {}), settings: clean(def.settings as Fields, {}) } as Block;
}

// Block ids become element ids on the page, so they must be valid and unique.
export function cleanBlocks(input: unknown): Block[] {
  const seen = new Set<string>();
  return (Array.isArray(input) ? input : []).slice(0, MAX_BLOCKS).flatMap((raw) => {
    if (!raw || typeof raw !== 'object' || !isBlockType(raw.type)) return [];
    const type: BlockType = raw.type;
    const base = typeof raw.id === 'string' && raw.id.length <= 60 && BLOCK_ID.test(raw.id) ? raw.id : type;
    let id = base;
    for (let n = 2; seen.has(id); n++) id = `${base}-${n}`;
    seen.add(id);
    const def = BLOCKS[type];
    return [{ id, type, enabled: raw.enabled !== false, data: clean(def.fields as Fields, raw.data), settings: clean(def.settings as Fields, raw.settings) } as Block];
  });
}

// A section switched off for every kind of screen is as hidden as one that is not enabled.
export const isShown = (b: Block) => b.enabled && (b.settings.desktop || b.settings.mobile);

// Hides a section, or shows it again; after having been off for every screen it returns on all.
export function toggleShown(b: Block): Block {
  if (isShown(b)) return { ...b, enabled: false };
  const everywhere = b.settings.desktop || b.settings.mobile ? {} : { desktop: true, mobile: true };
  return { ...b, enabled: true, settings: { ...b.settings, ...everywhere } } as Block;
}

// Hidden sections may stay unfinished; visible ones must be complete to be published.
export function blockProblems(blocks: Block[]): (Problem & { block: string })[] {
  return blocks
    .filter(isShown)
    .flatMap((b) => problems(BLOCKS[b.type].fields as Fields, b.data).map((p) => ({ ...p, block: b.id })));
}
