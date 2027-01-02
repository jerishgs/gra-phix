'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const connection = () => (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;

// On these screens the picture is hardly wider than high (globals.css).
const upright = () => window.matchMedia('(max-aspect-ratio: 7/10)');
const onTurn = (turned: () => void) => {
  const query = upright();
  query.addEventListener('change', turned);
  return () => query.removeEventListener('change', turned);
};

// Silent looping video. It is loaded only once the page itself has finished, and never for people
// who asked for less motion or less data: they keep the picture behind it, and may still press
// play. It plays only while on screen and can always be paused.
// Search engines judge the speed of a page by when its largest element appeared. Over a picture that
// ends before the screen does, the video ends two pixels earlier, so that the picture, which is there
// first, stays the largest. What fills the whole screen does not count.
export default function LoopVideo({ src: wide, phoneSrc, poster, className = '', overPicture, playLabel, pauseLabel }: { src: string; phoneSrc?: string; poster?: string; className?: string; overPicture?: boolean; playLabel: string; pauseLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const [ready, setReady] = useState(false);
  const phone = useSyncExternalStore(onTurn, () => upright().matches, () => false);
  const src = (phone && phoneSrc) || wide;

  useEffect(() => {
    const { saveData, effectiveType = '4g' } = connection() ?? {};
    if (saveData || effectiveType !== '4g' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = () => setPaused(false);
    if (document.readyState === 'complete') return start();
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) return video.pause();
    const observer = new IntersectionObserver(([entry]) => {
      // The browser may refuse to start it, for example to save power.
      if (entry.isIntersecting) video.play().catch((error: Error) => { if (error.name === 'NotAllowedError') setPaused(true); });
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [paused, src]);

  const video = <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" onPlaying={() => setReady(true)} className={`${className} ${overPicture ? '[@media(max-aspect-ratio:1/1)]:h-[calc(100%+2px)]' : ''} transition-opacity duration-700 ${poster || ready ? '' : 'opacity-0'}`} />;
  return (
    <>
      {overPicture ? <div className="absolute inset-0 overflow-clip [@media(max-aspect-ratio:1/1)]:bottom-[2px]">{video}</div> : video}
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? playLabel : pauseLabel} className="play-button">
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-current"><path d={paused ? 'M2 0v12l9-6z' : 'M1.5 0h3v12h-3zM7.5 0h3v12h-3z'} /></svg>
      </button>
    </>
  );
}
