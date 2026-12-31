'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';

// Movement for the sections, which are plain HTML from the server. Entrances play once, when a
// part is scrolled to. A part is only ever hidden while it is still below the screen, so without
// this script, or with reduced motion, everything is simply there. Effects that follow the
// scroll position are in globals.css.

const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const IN_OUT = 'cubic-bezier(0.76, 0, 0.24, 1)';
const HEADLINES = ':is(.t-display, .t-h1, .t-h2, .t-figure, .journey-word)';

type Entrance = () => void;

const LINE = 'calc(50% - 2px)';
const ENTRANCES: Record<string, { from: Keyframe[]; options: KeyframeAnimationOptions }> = {
  // A line runs across, then the picture opens from it.
  open: { from: [{ clipPath: `inset(${LINE} 100% ${LINE} 0)` }, { clipPath: `inset(${LINE} 0)`, offset: 0.35 }, { clipPath: 'inset(0)' }], options: { duration: 1100, easing: IN_OUT } },
  fade: { from: [{ opacity: 0 }, { opacity: 1 }], options: { duration: 900, easing: 'ease-out' } },
  rise: { from: [{ opacity: 0, translate: '0 4rem' }, { opacity: 1, translate: '0' }], options: { duration: 1000, easing: OUT } },
  zoom: { from: [{ opacity: 0, scale: '0.94' }, { opacity: 1, scale: '1' }], options: { duration: 1000, easing: OUT } },
};

// The words of a headline rise out of the line they stand on. They are elements of their own
// only while they move; afterwards the headline is plain text again.
function rise(el: HTMLElement) {
  const text = el.textContent ?? '';
  const height = el.offsetHeight;
  const words = text.split(/\s+/).filter(Boolean).map((word) => {
    const span = document.createElement('span');
    span.className = 'inline-block';
    span.textContent = word;
    return span;
  });
  el.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));
  const restore = () => { el.textContent = text; };
  if (el.offsetHeight !== height) return restore(); // the lines would break in other places
  const gap = Math.min(60, 420 / words.length);
  const moves = words.map((word, i) =>
    word.animate([{ translate: '0 120%', clipPath: 'inset(-20% -20% calc(120% - 0.2em))' }, { translate: '0', clipPath: 'inset(-20% -20% -0.2em)' }], { duration: 1000, delay: i * gap, easing: OUT, fill: 'backwards' }),
  );
  void Promise.allSettled(moves.map((m) => m.finished)).then(restore);
}

const isPlain = (el: HTMLElement) => el.childElementCount === 0;

// Hides what waits below the screen and returns what to do when it is reached.
function prepare(area: HTMLElement): Map<Element, Entrance> {
  const kind = area.dataset.animate!;
  const waiting = new Map<Element, Entrance>();
  const isBelow = (el: Element) => el.getBoundingClientRect().top >= window.innerHeight;
  const add = (watched: Element, el: HTMLElement, name: string) => {
    const { from, options } = ENTRANCES[name];
    const animation = el.animate(from, { ...options, fill: 'backwards' });
    animation.pause();
    waiting.set(watched, () => animation.play());
  };
  if (kind === 'reveal') {
    for (const el of area.querySelectorAll<HTMLElement>(HEADLINES)) {
      if (!isPlain(el) || !isBelow(el)) continue;
      const hidden = el.animate({ opacity: [0, 0] }, { duration: 1, fill: 'both' });
      waiting.set(el, () => { hidden.cancel(); rise(el); });
    }
    for (const el of area.querySelectorAll<HTMLElement>('.frame')) if (isBelow(el)) add(el.parentElement!, el, 'open');
  } else if (Object.hasOwn(ENTRANCES, kind) && isBelow(area)) {
    add(area.parentElement!, area, kind);
  }
  return waiting;
}

function entrances(stop: AbortSignal) {
  const waiting = new Map([...document.querySelectorAll<HTMLElement>('main [data-animate]')].flatMap((area) => [...prepare(area)]));
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      waiting.get(target)?.();
      waiting.delete(target);
    }
  }, { rootMargin: '0px 0px -12%' });
  for (const el of waiting.keys()) observer.observe(el);
  const all = () => waiting.forEach((play) => play());
  window.addEventListener('beforeprint', all, { signal: stop });
  stop.addEventListener('abort', () => observer.disconnect());
}

// Browsers leave out a picture that is clipped away, and most of ours open from a line. So they
// are fetched when their section is one screen away.
function fetchAhead(stop: AbortSignal) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      for (const image of target.querySelectorAll('img')) if (image.closest('.section') === target) image.loading = 'eager';
    }
  }, { rootMargin: '100% 0px' });
  for (const section of document.querySelectorAll('main .section')) observer.observe(section);
  stop.addEventListener('abort', () => observer.disconnect());
}

// Marks the item that has been scrolled to, or that is pointed at or focused.
function follow(stop: AbortSignal) {
  for (const list of document.querySelectorAll<HTMLElement>('.stage > ul')) {
    const items = [...list.querySelectorAll<HTMLElement>('[data-item]')];
    const mark = (item: Element) => items.forEach((i) => i.closest('li')!.toggleAttribute('data-active', i === item));
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && mark(e.target)), { rootMargin: '-70% 0px -30%' });
    for (const item of items) {
      observer.observe(item);
      item.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && mark(item), { signal: stop });
      item.addEventListener('focus', () => mark(item), { signal: stop });
    }
    stop.addEventListener('abort', () => observer.disconnect());
  }
}

// A panel may only stay in place while the next one covers it if all of it can be seen.
function pin(stop: AbortSignal) {
  const panels = document.querySelectorAll<HTMLElement>('[data-pin]');
  const check = () => panels.forEach((p) => p.toggleAttribute('data-pinned', p.offsetHeight <= window.innerHeight + 1));
  check();
  window.addEventListener('resize', check, { signal: stop });
}

// With a mouse: buttons lean towards the pointer, and project panels show where it is.
function pointer(stop: AbortSignal) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let held: HTMLElement | null = null;
  document.addEventListener('pointermove', (e) => {
    const target = e.target as Element;
    const button = target.closest<HTMLElement>('main .btn');
    if (held && held !== button) held.style.removeProperty('translate');
    held = button;
    if (button) {
      const { x, y, width, height } = button.getBoundingClientRect();
      button.style.translate = `${((e.clientX - x - width / 2) * 0.18).toFixed(1)}px ${((e.clientY - y - height / 2) * 0.3).toFixed(1)}px`;
    }
    const panel = target.closest<HTMLElement>('[data-cursor]');
    const cursor = panel?.querySelector<HTMLElement>('.cursor');
    if (panel && cursor) {
      const { x, y } = panel.getBoundingClientRect();
      cursor.style.translate = `${(e.clientX - x).toFixed()}px ${(e.clientY - y).toFixed()}px`;
    }
  }, { signal: stop, passive: true });
}

export default function Motion() {
  const path = usePathname();

  // Before the next page is shown; React would run an ordinary effect after it has opened.
  useLayoutEffect(() => {
    const ending = new AbortController();
    const { signal } = ending;
    fetchAhead(signal);
    follow(signal);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      entrances(signal);
      pin(signal);
      pointer(signal);
      // The loading screen opens onto the first headline.
      window.addEventListener('opening', () => {
        const headline = document.querySelector<HTMLElement>(`main .section [data-animate="reveal"] ${HEADLINES}`);
        if (headline && isPlain(headline) && headline.getBoundingClientRect().top < window.innerHeight) rise(headline);
      }, { signal });
    }
    window.dispatchEvent(new Event('ready')); // for the loading screen
    return () => ending.abort();
  }, [path]);

  return null;
}
