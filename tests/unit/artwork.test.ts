import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ARTWORK, PHONE_CUTS, fileUrl, isArtwork, phoneCut } from '../../src/cms/artwork.ts';
import { cleanMedia } from '../../src/cms/fields.ts';
import { parseMarkdown } from '../../src/cms/markdown.ts';

const file = (path: string) => new URL(`../../public/${path}`, import.meta.url);

// The size in a JPEG's frame header, or in the track header of an MP4.
function sizeOf(data: Buffer, path: string): { width: number; height: number } {
  if (path.endsWith('.mp4')) {
    const at = data.indexOf('tkhd') + 4 + 76; // version 0 of the box
    return { width: data.readUInt32BE(at) >> 16, height: data.readUInt32BE(at + 4) >> 16 };
  }
  for (let i = 2; i < data.length; i += 2 + data.readUInt16BE(i + 2)) {
    if ([0xc0, 0xc1, 0xc2].includes(data[i + 1])) return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) };
  }
  throw new Error(`no size in ${path}`);
}

test('the artwork list matches the files in public/art', () => {
  assert.deepEqual(readdirSync(file('art')).map((f) => `art/${f}`).sort(), [...ARTWORK.map((a) => a.path), ...PHONE_CUTS.map((c) => c.path)].sort());
  for (const a of ARTWORK) {
    const data = readFileSync(file(a.path));
    assert.deepEqual({ ...sizeOf(data, a.path), size: data.length }, { width: a.width, height: a.height, size: a.size }, a.path);
    assert.equal(a.kind, a.path.endsWith('.mp4') ? 'video' : 'image');
  }
  for (const { path, width, height } of PHONE_CUTS) assert.deepEqual(sizeOf(readFileSync(file(path)), path), { width, height }, path);
  assert.equal(new Set(ARTWORK.map((a) => a.id)).size, ARTWORK.length);
});

test('artwork can be used wherever an uploaded file can', () => {
  for (const { id, path, alt, width, height } of ARTWORK) assert.deepEqual(cleanMedia({ id, path, alt, width, height }), { id, path, alt, width, height });
  const [node] = parseMarkdown('![A spiral](media:art/hero.jpg?w=2400&h=1350)');
  assert.deepEqual(node, { type: 'image', path: 'art/hero.jpg', alt: 'A spiral', width: 2400, height: 1350 });
});

test('a video has a smaller cut for phones only where it shows the same part as the picture', () => {
  assert.equal(phoneCut('art/hero.mp4', 'right-center')?.path, 'art/hero-phone.mp4');
  assert.equal(phoneCut('art/hero.mp4', 'center'), undefined);
  assert.equal(phoneCut('2026/upload.mp4', 'right-center'), undefined);
});

test('only the listed artwork is served from the site itself', () => {
  const id = ARTWORK[0].id;
  for (const path of ['art/../secret.jpg', 'art/unknown.jpg', 'art/', '/art/hero.jpg', 'logo/graphix-logo-black.svg']) assert.equal(cleanMedia({ id, path, width: 1, height: 1 }), null, path);
  assert.equal(fileUrl('https://db.example/media/', 'art/hero.jpg'), '/art/hero.jpg');
  assert.equal(fileUrl('https://db.example/media/', '2026/x.jpg'), 'https://db.example/media/2026/x.jpg');
  assert.ok(isArtwork('art/hero.jpg') && !isArtwork('2026/x.jpg'));
  assert.ok(existsSync(file('logo/graphix-logo-black.svg')));
});
