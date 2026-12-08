/**
 * Generates derived brand assets from the ORIGINAL logo file
 * (public/logo/graphix-logo.svg). The original is never modified.
 *
 *  - public/logo/graphix-logo-wordmark.svg : same paths, only the viewBox is
 *    cropped to the artwork's bounding box so the wordmark can be displayed
 *    without the empty 1080×1080 canvas. No path data is altered.
 *  - src/app/icon.png, src/app/apple-icon.png : favicon + touch icon derived
 *    from the wordmark on a white square.
 *  - seed-assets/placeholders/*.png : abstract, text-free placeholder artwork
 *    built only from the three brand colours, used for demonstration content.
 *
 * Run: npm run favicon   (requires sharp, already a dependency)
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const originalPath = path.join(root, 'public/logo/graphix-logo.svg')
const wordmarkPath = path.join(root, 'public/logo/graphix-logo-wordmark.svg')

const BLACK = '#000000'
const RED = '#F40008'
const WHITE = '#FFFFFF'

const svg = await readFile(originalPath, 'utf8')

// Collect coordinate pairs from every path's d attribute (absolute coords).
const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1])
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
for (const d of paths) {
  const nums = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = nums[i], y = nums[i + 1]
    minX = Math.min(minX, x); maxX = Math.max(maxX, x)
    minY = Math.min(minY, y); maxY = Math.max(maxY, y)
  }
}
if (!Number.isFinite(minX)) throw new Error('No logo paths found')

const pad = 6
const vx = Math.floor(minX - pad)
const vy = Math.floor(minY - pad)
const vw = Math.ceil(maxX - minX + pad * 2)
const vh = Math.ceil(maxY - minY + pad * 2)

// Crop only the viewBox; keep every path byte-for-byte.
const wordmark = svg
  .replace(/<svg([^>]*?)width="1080" height="1080" viewBox="0 0 1080 1080">/,
    `<svg$1width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}">`)
  .replace(/<rect width="1080" height="1080" fill="#FFFFFF"\/>\n?/, '')

if (wordmark === svg) throw new Error('Could not crop SVG root element')
await writeFile(wordmarkPath, wordmark, 'utf8')
console.log(`wordmark viewBox: ${vx} ${vy} ${vw} ${vh}`)

// Square favicon / touch icon from the wordmark on white.
const wordmarkBuffer = await sharp(Buffer.from(wordmark), { density: 600 })
  .resize({ width: 440, fit: 'contain', background: WHITE })
  .png()
  .toBuffer()

async function squareIcon(size) {
  return sharp({
    create: { width: size, height: size, channels: 4, background: WHITE },
  })
    .composite([{ input: await sharp(wordmarkBuffer).resize({ width: Math.round(size * 0.8) }).png().toBuffer(), gravity: 'center' }])
    .png()
    .toBuffer()
}

await mkdir(path.join(root, 'src/app'), { recursive: true })
await writeFile(path.join(root, 'src/app/icon.png'), await squareIcon(512))
await writeFile(path.join(root, 'src/app/apple-icon.png'), await squareIcon(180))
console.log('favicon + apple icon written')

// ---------- Placeholder artwork (abstract, text-free, brand colours only) ----------
const outDir = path.join(root, 'seed-assets/placeholders')
await mkdir(outDir, { recursive: true })

const W = 1600, H = 1000

const artworks = {
  'placeholder-studio-red-arc.png': `
    <rect width="${W}" height="${H}" fill="${BLACK}"/>
    <circle cx="1180" cy="420" r="420" fill="${RED}"/>
    <rect x="0" y="640" width="${W}" height="6" fill="${WHITE}"/>
    <rect x="260" y="0" width="6" height="${H}" fill="${WHITE}" opacity="0.5"/>`,
  'placeholder-grid-light.png': `
    <rect width="${W}" height="${H}" fill="${WHITE}"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${i * 160}" y="0" width="2" height="${H}" fill="${BLACK}" opacity="0.12"/>`).join('')}
    ${Array.from({ length: 7 }, (_, i) => `<rect x="0" y="${i * 160}" width="${W}" height="2" fill="${BLACK}" opacity="0.12"/>`).join('')}
    <rect x="480" y="200" width="640" height="600" fill="${BLACK}"/>
    <rect x="1040" y="560" width="300" height="300" fill="${RED}"/>`,
  'placeholder-stripes-black.png': `
    <rect width="${W}" height="${H}" fill="${BLACK}"/>
    ${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 130 - 200}" y="-200" width="34" height="1400" fill="${i % 4 === 0 ? RED : WHITE}" opacity="${i % 4 === 0 ? 1 : 0.18}" transform="rotate(24 800 500)"/>`).join('')}`,
  'placeholder-split-red.png': `
    <rect width="${W}" height="${H}" fill="${RED}"/>
    <rect x="0" y="0" width="760" height="${H}" fill="${BLACK}"/>
    <circle cx="1120" cy="500" r="250" fill="${WHITE}"/>
    <rect x="1000" y="800" width="520" height="40" fill="${BLACK}"/>`,
  'placeholder-outline-white.png': `
    <rect width="${W}" height="${H}" fill="${WHITE}"/>
    <rect x="180" y="120" width="620" height="760" fill="none" stroke="${BLACK}" stroke-width="10"/>
    <rect x="360" y="260" width="620" height="760" fill="${RED}"/>
    <line x1="0" y1="${H - 90}" x2="${W}" y2="${H - 90}" stroke="${BLACK}" stroke-width="4"/>`,
  'placeholder-orbit-black.png': `
    <rect width="${W}" height="${H}" fill="${BLACK}"/>
    <circle cx="800" cy="500" r="330" fill="none" stroke="${WHITE}" stroke-width="3" opacity="0.6"/>
    <circle cx="800" cy="500" r="200" fill="none" stroke="${RED}" stroke-width="14"/>
    <circle cx="1130" cy="500" r="26" fill="${RED}"/>
    <circle cx="470" cy="500" r="12" fill="${WHITE}"/>`,
  'placeholder-block-mix.png': `
    <rect width="${W}" height="${H}" fill="${WHITE}"/>
    <rect x="0" y="0" width="520" height="520" fill="${BLACK}"/>
    <rect x="520" y="0" width="520" height="520" fill="${RED}"/>
    <rect x="1040" y="0" width="560" height="520" fill="${WHITE}" stroke="${BLACK}" stroke-width="6"/>
    <rect x="0" y="520" width="1040" height="480" fill="${RED}"/>
    <circle cx="1280" cy="760" r="240" fill="${BLACK}"/>`,
}

for (const [name, body] of Object.entries(artworks)) {
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`
  await sharp(Buffer.from(doc)).png({ compressionLevel: 9 }).toFile(path.join(outDir, name))
}
console.log(`placeholder artwork: ${Object.keys(artworks).length} files`)
