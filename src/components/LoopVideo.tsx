'use client';

import { useEffect, useRef, useState } from 'react';

const connection = () => (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;

// Silent looping video. It is loaded only once the page itself has finished, and never for people
// who asked for less motion or less data: they keep the picture behind it, and may still press
// play. It plays only while on screen and can always be paused.
export default function LoopVideo({ src, poster, className = '', playLabel, pauseLabel }: { src: string; poster?: string; className?: string; playLabel: string; pauseLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const [ready, setReady] = useState(false);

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
  }, [paused]);

  return (
    <>
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" onPlaying={() => setReady(true)} className={`${className} transition-opacity duration-700 ${poster || ready ? '' : 'opacity-0'}`} />
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? playLabel : pauseLabel} className="play-button">
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-current"><path d={paused ? 'M2 0v12l9-6z' : 'M1.5 0h3v12h-3zM7.5 0h3v12h-3z'} /></svg>
      </button>
    </>
  );
}
