/**
 * Demonstration content for local development and first-time setup.
 *
 * Everything created here is clearly labelled as demonstration content, testimonials are
 * saved as drafts, and no leads, client results or biographies are invented.
 * Re-running is safe: records that already exist (matched by slug or name) are skipped.
 *
 * Run: npm run seed
 */
import path from 'node:path'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

type Lexical = Record<string, unknown>

/** Builds a minimal Lexical document from plain paragraphs and optional h2 headings. */
function doc(blocks: ({ h2: string } | { p: string })[]): Lexical {
  const text = (value: string) => ({ type: 'text', text: value, format: 0, style: '', mode: 'normal', detail: 0, version: 1 })
  const children = blocks.map((block) =>
    'h2' in block
      ? { type: 'heading', tag: 'h2', children: [text(block.h2)], direction: 'ltr', format: '', indent: 0, version: 1 }
      : { type: 'paragraph', children: [text(block.p)], direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0, textStyle: '' },
  )
  return { root: { type: 'root', children, direction: 'ltr', format: '', indent: 0, version: 1 } }
}

const PLACEHOLDER_DIR = path.resolve(process.cwd(), 'seed-assets/placeholders')

async function ensureMedia(payload: Payload) {
  const items: { file: string; alt: string; category: 'general' | 'services' | 'projects' | 'insights' | 'team' | 'brand' }[] = [
    { file: 'placeholder-studio-red-arc.png', alt: 'Abstract black composition with a red circle and white rule', category: 'general' },
    { file: 'placeholder-grid-light.png', alt: 'Light grid composition with a black block and red square', category: 'services' },
    { file: 'placeholder-stripes-black.png', alt: 'Black background with diagonal red and white lines', category: 'services' },
    { file: 'placeholder-split-red.png', alt: 'Split composition of red, black and white shapes', category: 'projects' },
    { file: 'placeholder-outline-white.png', alt: 'White field with an outlined and a solid red rectangle', category: 'projects' },
    { file: 'placeholder-orbit-black.png', alt: 'Black field with concentric red and white circles', category: 'insights' },
    { file: 'placeholder-block-mix.png', alt: 'Block composition in black, red and white', category: 'insights' },
  ]
  const ids: Record<string, number> = {}
  for (const item of items) {
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: item.file } }, limit: 1, depth: 0, overrideAccess: true })
    if (existing.docs[0]) {
      ids[item.file] = existing.docs[0].id as number
      continue
    }
    const created = await payload.create({
      collection: 'media',
      data: { alt: item.alt, category: item.category, caption: 'Demonstration artwork. Replace with real imagery.' },
      filePath: path.join(PLACEHOLDER_DIR, item.file),
      overrideAccess: true,
    })
    ids[item.file] = created.id as number
  }
  return ids
}

async function ensureCategories(payload: Payload) {
  const wanted = [
    { kind: 'portfolio', name: 'Branding', slug: 'portfolio-branding' },
    { kind: 'portfolio', name: 'Graphic Design', slug: 'portfolio-graphic-design' },
    { kind: 'portfolio', name: 'Websites', slug: 'portfolio-websites' },
    { kind: 'portfolio', name: 'Digital Marketing', slug: 'portfolio-digital-marketing' },
    { kind: 'blog', name: 'Design', slug: 'blog-design' },
    { kind: 'blog', name: 'Branding', slug: 'blog-branding' },
    { kind: 'blog', name: 'SEO', slug: 'blog-seo' },
    { kind: 'blog', name: 'Marketing', slug: 'blog-marketing' },
    { kind: 'blog', name: 'Technology', slug: 'blog-technology' },
  ] as const
  const ids: Record<string, number> = {}
  for (const c of wanted) {
    const found = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (found.docs[0]) {
      ids[c.slug] = found.docs[0].id as number
    } else {
      const created = await payload.create({ collection: 'categories', data: { ...c }, overrideAccess: true })
      ids[c.slug] = created.id as number
    }
  }
  return ids
}

async function ensureTeam(payload: Payload) {
  // Names and designations as supplied. No biographies or achievements are invented.
  const people = [
    { name: 'Anand', designation: 'Design Legend', order: 1 },
    { name: 'Jack', designation: 'Digital Strategist', order: 2 },
  ]
  const ids: Record<string, number> = {}
  for (const p of people) {
    const found = await payload.find({ collection: 'team-members', where: { name: { equals: p.name } }, limit: 1, depth: 0, overrideAccess: true })
    if (found.docs[0]) {
      ids[p.name] = found.docs[0].id as number
    } else {
      const created = await payload.create({ collection: 'team-members', data: { ...p, status: 'published' }, overrideAccess: true })
      ids[p.name] = created.id as number
    }
  }
  return ids
}

const SERVICES = [
  {
    slug: 'graphic-design', title: 'Graphic Design', order: 1, layoutVariant: 'editorial' as const,
    shortDescription: 'Visual communication for campaigns, print and digital, designed to be clear, consistent and on brand.',
    heroTitle: 'Graphic design that makes your message impossible to miss.',
    heroDescription: 'From social creatives to brochures and presentations, we design every touchpoint with clarity and a consistent visual voice.',
    overview: ['Our design team creates the visuals your audience sees first: social posts, advertising creatives, marketing collateral and presentations. Every piece follows a shared system so your brand feels coherent wherever it appears.'],
    capabilities: [
      ['Social media creatives', 'Platform-ready designs for feeds, stories and reels.'],
      ['Advertising creatives', 'Static and motion-ready ad designs built for testing and iteration.'],
      ['Marketing collaterals', 'Flyers, one-pagers and sales material that carry your brand clearly.'],
      ['Brochures and catalogues', 'Layouts for print and PDF that are easy to read and navigate.'],
      ['Posters and banners', 'Large-format and web banner design with strong hierarchy.'],
      ['Presentation design', 'Decks that communicate a story and support your team in the room.'],
      ['Digital creatives', 'Email, web and digital graphics that stay consistent with the rest of your brand.'],
    ],
  },
  {
    slug: 'social-media-management', title: 'Social Media Management', order: 2, layoutVariant: 'grid' as const,
    shortDescription: 'Planning, creating, publishing and reporting across the platforms your audience actually uses.',
    heroTitle: 'Social media that keeps your audience engaged, month after month.',
    heroDescription: 'We plan content, produce it, publish it and report on what works, so your channels stay active and on message.',
    overview: ['Social media works best as a steady, planned conversation. We build the content plan, create the assets, manage publishing and campaigns, and review performance with you each month.'],
    capabilities: [
      ['Instagram', 'Feed, story and reel management tailored to visual storytelling.'],
      ['Facebook', 'Community, page and paid-social support for local and national audiences.'],
      ['LinkedIn', 'Company page and thought-leadership content for B2B audiences.'],
      ['YouTube', 'Channel and short-form video planning, packaging and publishing.'],
      ['Other platforms', 'Additional networks where your audience is, chosen with you.'],
      ['Content creation', 'Copy, graphics and video concepts produced in your brand voice.'],
      ['Campaign management', 'Themed campaigns with timelines, approvals and reporting.'],
    ],
  },
  {
    slug: 'ppc-advertising', title: 'PPC Advertising', order: 3, layoutVariant: 'split' as const,
    shortDescription: 'Paid search and paid social campaigns set up for measurable enquiries, not vanity clicks.',
    heroTitle: 'Paid advertising that is measured against the outcomes that matter.',
    heroDescription: 'We plan, launch and optimise paid campaigns across search, social and video, with tracking set up before the budget goes live.',
    overview: ['Our PPC service covers account structure, audience strategy, creative testing, conversion tracking and ongoing optimisation. Reporting focuses on the enquiries and sales your campaigns produce.'],
    capabilities: [
      ['Google Ads', 'Search and display campaigns structured around intent and budget.'],
      ['Meta Ads', 'Facebook and Instagram campaigns for awareness and conversion.'],
      ['LinkedIn Ads', 'Targeted B2B campaigns based on role, company and seniority.'],
      ['YouTube Ads', 'Video campaigns with clear calls to action and audience testing.'],
      ['Target audience strategy', 'Audience research and segmentation that guides messaging and bids.'],
      ['Conversion tracking', 'Tag, event and goal set-up so results can be trusted.'],
      ['Performance optimisation', 'Regular testing of creative, copy, audiences and bids.'],
    ],
  },
  {
    slug: 'branding', title: 'Branding', order: 4, layoutVariant: 'editorial' as const,
    shortDescription: 'Brand strategy, identity and guidelines that give your business a distinct and lasting presence.',
    heroTitle: 'A brand that is distinct, consistent and built to last.',
    heroDescription: 'We define what you stand for, then design an identity and guidelines that make it recognisable everywhere.',
    overview: ['Branding begins with strategy: who you serve, why you are different and how you should sound. From there we create the logo, visual identity and guidelines that bring that strategy to life.'],
    capabilities: [
      ['Logo design', 'Distinct marks designed for versatility across digital and print.'],
      ['Brand guidelines', 'Clear rules for logo use, colour, typography and tone of voice.'],
      ['Visual identity', 'Colour, type, imagery and graphic systems that work together.'],
      ['Brand strategy', 'Positioning, messaging and audience clarity before any design begins.'],
      ['Branding process', 'A structured sequence of discovery, concepts, refinement and handover.'],
    ],
  },
  {
    slug: 'seo', title: 'SEO', order: 5, layoutVariant: 'grid' as const,
    shortDescription: 'Technical, on-page, off-page and local search work that helps the right people find your business.',
    heroTitle: 'Search visibility built on sound technical foundations and useful content.',
    heroDescription: 'We improve how search engines crawl, understand and rank your website, and how people and AI assistants find accurate information about you.',
    overview: ['Good SEO is methodical. We audit the technical health of your site, improve on-page relevance, earn credible links and build content around the questions your customers ask. We do not promise rankings; we track progress against agreed measures.'],
    capabilities: [
      ['Technical SEO', 'Crawlability, indexing, site speed, structured data and clean URLs.'],
      ['On-page SEO', 'Titles, headings, internal links and content aligned with search intent.'],
      ['Off-page SEO', 'Credible links and mentions earned through genuine relationships and content.'],
      ['Local SEO', 'Business profiles and local pages for organisations serving specific areas.'],
      ['Content strategy', 'A plan for articles and pages that answer real customer questions.'],
      ['AI search visibility', 'Clear, factual, well-structured content that AI-driven search can understand and cite.'],
    ],
  },
  {
    slug: 'website-development', title: 'Website Development', order: 6, layoutVariant: 'split' as const,
    shortDescription: 'Fast, accessible and easy-to-manage websites for businesses, brands, stores and campaigns.',
    heroTitle: 'Websites designed to be found, understood and enquired through.',
    heroDescription: 'We build business sites, corporate sites, shops and landing pages that your team can update without needing a developer for every change.',
    overview: ['Every website we build starts with the goal: enquiries, sales or credibility. We design for clarity, build for speed and accessibility, and set up a content management system so your team stays in control.'],
    capabilities: [
      ['Business websites', 'Clear, focused sites that explain what you do and make contact easy.'],
      ['Corporate websites', 'Multi-section sites for established organisations with several audiences.'],
      ['E-commerce websites', 'Online stores with product management and a straightforward checkout experience.'],
      ['Landing pages', 'Focused campaign pages designed to convert and measured from day one.'],
      ['CMS-powered websites', 'Content you can edit, publish and preview without touching code.'],
    ],
  },
]

async function ensureServices(payload: Payload, media: Record<string, number>) {
  const images = Object.values(media)
  const ids: Record<string, number> = {}
  for (const [i, s] of SERVICES.entries()) {
    const found = await payload.find({ collection: 'services', where: { slug: { equals: s.slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (found.docs[0]) {
      ids[s.slug] = found.docs[0].id as number
      continue
    }
    const created = await payload.create({
      collection: 'services',
      overrideAccess: true,
      data: {
        title: s.title,
        slug: s.slug,
        order: s.order,
        status: 'published',
        shortDescription: s.shortDescription,
        heroTitle: s.heroTitle,
        heroDescription: s.heroDescription,
        featuredImage: images[i % images.length],
        layoutVariant: s.layoutVariant,
        fullDescription: doc(s.overview.map((p) => ({ p }))) as never,
        capabilities: s.capabilities.map(([title, description]) => ({ title, description })),
      },
    })
    ids[s.slug] = created.id as number
  }
  return ids
}

async function ensureProjects(payload: Payload, media: Record<string, number>, cats: Record<string, number>, services: Record<string, number>) {
  const img = (file: string) => media[file] as number
  const projects = [
    {
      slug: 'demo-brand-identity-system', title: '[Demo] Brand identity system', category: cats['portfolio-branding'],
      featured: true, order: 1, image: img('placeholder-studio-red-arc.png'), related: ['branding', 'graphic-design'],
      short: 'Demonstration case study: a logo, colour system and guidelines for a fictional business.',
    },
    {
      slug: 'demo-campaign-creative-series', title: '[Demo] Campaign creative series', category: cats['portfolio-graphic-design'],
      featured: true, order: 2, image: img('placeholder-grid-light.png'), related: ['graphic-design'],
      short: 'Demonstration case study: a modular set of social and display creatives for a product launch.',
    },
    {
      slug: 'demo-business-website', title: '[Demo] Business website', category: cats['portfolio-websites'],
      featured: true, order: 3, image: img('placeholder-outline-white.png'), related: ['website-development'],
      short: 'Demonstration case study: a content-managed website for a professional services firm.',
    },
    {
      slug: 'demo-paid-search-programme', title: '[Demo] Paid search programme', category: cats['portfolio-digital-marketing'],
      featured: false, order: 4, image: img('placeholder-split-red.png'), related: ['ppc-advertising', 'seo'],
      short: 'Demonstration case study: account structure, tracking and optimisation for a paid search campaign.',
    },
  ]
  const ids: Record<string, number> = {}
  for (const p of projects) {
    const found = await payload.find({ collection: 'projects', where: { slug: { equals: p.slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (found.docs[0]) {
      ids[p.slug] = found.docs[0].id as number
      continue
    }
    const created = await payload.create({
      collection: 'projects',
      overrideAccess: true,
      data: {
        title: p.title,
        slug: p.slug,
        status: 'published',
        featured: p.featured,
        order: p.order,
        category: p.category,
        clientName: 'Demonstration client',
        industry: 'Demonstration',
        shortDescription: p.short,
        featuredImage: p.image,
        overview: doc([{ p: 'Demonstration content. Replace this text with the real project overview from the admin dashboard.' }]) as never,
        objectives: [{ text: 'Demonstration objective: explain what the client wanted to achieve.' }],
        strategy: doc([{ p: 'Demonstration content describing the creative strategy.' }]) as never,
        execution: doc([{ p: 'Demonstration content describing how the work was delivered.' }]) as never,
        gallery: [{ image: p.image, caption: 'Demonstration image' }],
        relatedServices: p.related.map((slug) => services[slug]).filter((v): v is number => typeof v === 'number'),
        resultsVerified: false,
      },
    })
    ids[p.slug] = created.id as number
  }
  return ids
}

async function ensurePosts(payload: Payload, media: Record<string, number>, cats: Record<string, number>, team: Record<string, number>) {
  const posts = [
    {
      slug: 'demo-why-brand-consistency-matters', title: '[Demo] Why brand consistency matters', category: cats['blog-branding'],
      author: team['Anand'], featured: true, image: media['placeholder-orbit-black.png'], publishedAt: '2026-11-02T09:00:00.000Z',
      excerpt: 'Demonstration article: how a consistent visual system helps people recognise and trust a brand.',
      body: [
        { h2: 'Recognition builds trust' }, { p: 'Demonstration content. People return to brands they recognise. A consistent colour, type and tone system makes that recognition faster and more reliable.' },
        { h2: 'Start with a system, not a logo' }, { p: 'Demonstration content. A logo is one part of an identity. Guidelines that describe how every element works together are what keep teams aligned over time.' },
        { h2: 'Keep it alive' }, { p: 'Demonstration content. Review your guidelines when your offer or audience changes, and share them with everyone who creates content for you.' },
      ],
    },
    {
      slug: 'demo-practical-guide-to-search-intent', title: '[Demo] A practical guide to search intent', category: cats['blog-seo'],
      author: team['Jack'], featured: false, image: media['placeholder-block-mix.png'], publishedAt: '2026-10-18T09:00:00.000Z',
      excerpt: 'Demonstration article: matching your pages to what people are trying to do when they search.',
      body: [
        { h2: 'What search intent means' }, { p: 'Demonstration content. Search intent describes why someone searched: to learn, to compare, to buy or to find a specific place or company.' },
        { h2: 'Map pages to intent' }, { p: 'Demonstration content. Each important page should answer one clear type of question well.' },
        { h2: 'Measure what changes' }, { p: 'Demonstration content. Track impressions, clicks and enquiries for each page so you can see which changes help.' },
      ],
    },
    {
      slug: 'demo-designing-for-social-first-audiences', title: '[Demo] Designing for social-first audiences', category: cats['blog-design'],
      author: team['Anand'], featured: false, image: media['placeholder-stripes-black.png'], publishedAt: '2026-09-29T09:00:00.000Z',
      excerpt: 'Demonstration article: principles for designing graphics that work in a fast-scrolling feed.',
      body: [
        { h2: 'Design for the scroll' }, { p: 'Demonstration content. People decide in a moment whether to stop. Strong contrast, a single clear focal point and readable type help.' },
        { h2: 'Test variations' }, { p: 'Demonstration content. Small changes to colour, headline or layout can change results. Test deliberately and keep notes.' },
      ],
    },
  ]
  for (const p of posts) {
    const found = await payload.find({ collection: 'posts', where: { slug: { equals: p.slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (found.docs[0]) continue
    await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: {
        title: p.title,
        slug: p.slug,
        status: 'published',
        featured: p.featured,
        category: p.category,
        author: p.author,
        featuredImage: p.image,
        excerpt: p.excerpt,
        publishedAt: p.publishedAt,
        content: doc(p.body) as never,
      },
    })
  }
}

async function ensureTestimonials(payload: Payload) {
  const found = await payload.count({ collection: 'testimonials', overrideAccess: true })
  if (found.totalDocs > 0) return
  // Saved as DRAFTS and marked as demonstration: they stay hidden until replaced with approved quotes.
  const samples = [
    { clientName: 'Demo Client A', designation: 'Marketing Lead', company: 'Demonstration Company', testimonial: 'Demonstration testimonial. Replace with a real, approved client quote before publishing.', order: 1 },
    { clientName: 'Demo Client B', designation: 'Founder', company: 'Demonstration Studio', testimonial: 'Demonstration testimonial. Replace with a real, approved client quote before publishing.', order: 2 },
  ]
  for (const t of samples) {
    await payload.create({ collection: 'testimonials', data: { ...t, status: 'draft', isDemo: true }, overrideAccess: true })
  }
}

async function ensureGlobals(payload: Payload, media: Record<string, number>, team: Record<string, number>, projects: Record<string, number>) {
  await payload.updateGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    data: {
      agencyName: 'GRAPHIX_',
      tagline: 'Premium Creative & Digital Marketing Agency',
      headerCtaLabel: 'Contact us',
      headerCtaUrl: '/contact',
      footerDescription: 'A creative and digital marketing agency building brands, campaigns and websites that perform.',
      copyrightText: 'GRAPHIX_. All rights reserved.',
      defaultSeoTitle: 'GRAPHIX_ — Creative & Digital Marketing Agency',
      defaultSeoDescription: 'GRAPHIX_ is a creative and digital marketing agency offering graphic design, branding, social media management, PPC advertising, SEO and website development.',
      defaultOgImage: media['placeholder-studio-red-arc.png'],
      // Contact details are intentionally left empty: add verified details in the admin dashboard.
    },
  })

  await payload.updateGlobal({
    slug: 'homepage',
    overrideAccess: true,
    data: {
      heroHeadline: 'We build brands that *grow*.',
      heroDescription: 'GRAPHIX_ combines creative design with digital marketing strategy, so your brand looks distinctive and your marketing is built to produce results.',
      heroPrimaryCta: { label: 'Explore Our Work', url: '/portfolio' },
      heroSecondaryCta: { label: 'Start a Project', url: '/contact' },
      introHeading: 'A creative studio with a marketer’s focus.',
      introBody: 'We are a creative and digital marketing agency. We design brands and the content that carries them, plan the marketing that puts them in front of the right people, and build the websites where those people can act.',
      introPoints: [
        { title: 'Strategy first', text: 'Every creative decision starts with the business goal and the audience it needs to reach.' },
        { title: 'Creative with purpose', text: 'Design that is bold where it should be, and clear wherever the message matters.' },
        { title: 'Measured marketing', text: 'Campaigns and websites set up so you can see what is working and why.' },
        { title: 'One connected team', text: 'Branding, design, marketing and development working from the same plan.' },
      ],
      servicesHeading: 'What we do',
      servicesIntro: 'Six disciplines that work together, so your brand, marketing and website pull in the same direction.',
      projectsHeading: 'Selected work',
      featuredProjects: [projects['demo-brand-identity-system'], projects['demo-campaign-creative-series'], projects['demo-business-website'], projects['demo-paid-search-programme']],
      whyHeading: 'Why Graphix_',
      whyPoints: [
        { title: 'Strategy-driven creativity', text: 'Ideas are tested against the business goal before they are produced.' },
        { title: 'Business-focused execution', text: 'Deliverables are scoped to outcomes your team can use.' },
        { title: 'Consistent brand communication', text: 'One visual and verbal system across every channel.' },
        { title: 'Performance-oriented marketing', text: 'Campaigns are measured against enquiries and sales, not impressions alone.' },
        { title: 'Creative and technical expertise', text: 'Designers, marketers and developers who understand each other’s work.' },
        { title: 'End-to-end digital solutions', text: 'Brand, content, campaigns and websites from a single partner.' },
      ],
      approachHeading: 'Our approach',
      approachSteps: [
        { number: '01', title: 'Discover', text: 'We learn about your business, audience, competitors and goals before proposing anything.' },
        { number: '02', title: 'Strategize', text: 'We turn what we learned into a clear plan with priorities, messages and measures.' },
        { number: '03', title: 'Create', text: 'We design, write and build, sharing progress so feedback arrives early and often.' },
        { number: '04', title: 'Grow', text: 'We launch, measure and refine, so the work keeps improving after go-live.' },
      ],
      testimonialsHeading: 'Client voices',
      ctaHeadline: "Let's Create Something That Moves Your Business Forward.",
      ctaButtonLabel: 'Start a Project',
      ctaButtonUrl: '/contact',
    },
  })

  await payload.updateGlobal({
    slug: 'page-content',
    overrideAccess: true,
    data: {
      about: {
        heroHeadline: 'A creative and digital marketing agency with a point of view.',
        heroIntro: 'GRAPHIX_ helps businesses look distinctive, sound consistent and grow through marketing that is planned, measured and improved.',
        whoHeading: 'Who we are',
        whoText: 'GRAPHIX_ is a creative and digital marketing agency. We bring together designers, marketers and developers to deliver brand identities, content, campaigns and websites as one connected service. Replace this text with your own description in the admin dashboard.',
        missionHeading: 'Our Mission',
        missionText: 'To make creative work and marketing that help businesses grow, delivered with clarity and care.',
        visionHeading: 'Our Vision',
        visionText: 'To be a trusted creative partner for businesses that want to be remembered and found.',
        expertiseHeading: 'Our Expertise',
        expertise: [
          { title: 'Brand and identity', text: 'Strategy, logos, visual systems and guidelines.' },
          { title: 'Design and content', text: 'Social, advertising, print and presentation design.' },
          { title: 'Marketing and media', text: 'Social media management and paid advertising.' },
          { title: 'Search and websites', text: 'SEO and websites built to be found and enquired through.' },
        ],
        teamHeading: 'The People',
        approachHeading: 'How We Work With Clients',
        approachIntro: 'We work in clear stages with regular check-ins, so you always know where your project stands.',
        ctaHeadline: "Let's Start a Project.",
      },
      services: {
        heroHeadline: 'Services built around how your business grows.',
        heroIntro: 'Six connected disciplines, from brand and design to marketing and websites.',
        overviewHeading: 'Six disciplines, one connected team',
        capabilitiesHeading: 'Our capabilities',
        whyHeading: 'Why choose Graphix_',
        whyPoints: [
          { title: 'One accountable team', text: 'Fewer handoffs and a single point of contact.' },
          { title: 'Clear scope and process', text: 'You know what happens next and when.' },
          { title: 'Built for your team', text: 'Assets, guidelines and websites your team can use.' },
          { title: 'Honest reporting', text: 'We report on what we did and what changed.' },
        ],
        processHeading: 'Our working process',
        steps: [
          { number: '01', title: 'Brief', text: 'We agree goals, audience and constraints.' },
          { number: '02', title: 'Plan', text: 'We outline the approach, timeline and deliverables.' },
          { number: '03', title: 'Produce', text: 'We create the work with regular reviews.' },
          { number: '04', title: 'Improve', text: 'We measure, learn and refine.' },
        ],
        ctaHeadline: "Let's Create Something That Moves Your Business Forward.",
      },
      workInsights: {
        portfolioHeadline: 'Work that connects ideas with results.',
        portfolioIntro: 'A selection of branding, design, website and marketing projects. Demonstration projects are labelled as such until replaced.',
        insightsHeadline: 'Insights, Ideas & Creative Thinking',
        insightsIntro: 'Practical thinking on design, branding, SEO, marketing and technology.',
      },
      contact: {
        contactHeadline: "Let's Connect.",
        contactIntro: 'Tell us about your project and we will respond with next steps. Every enquiry is read by a person.',
        formHeading: 'Tell us about your project',
        formNote: 'Fields marked with an asterisk are required.',
      },
    },
  })
}

async function main() {
  const payload = await getPayload({ config })
  console.log('Seeding demonstration content…')
  const media = await ensureMedia(payload)
  const cats = await ensureCategories(payload)
  const team = await ensureTeam(payload)
  const services = await ensureServices(payload, media)
  const projects = await ensureProjects(payload, media, cats, services)
  await ensurePosts(payload, media, cats, team)
  await ensureTestimonials(payload)
  await ensureGlobals(payload, media, team, projects)
  console.log('Done. Demonstration content is labelled "[Demo]" or "Demonstration"; replace it in the admin dashboard.')
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

