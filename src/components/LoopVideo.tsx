'use client';

import { useEffect, useRef, useState } from 'react';

// Silent looping video. It loads and plays only while on screen, stays still for people who
// asked for less motion, and can always be paused.
export default function LoopVideo({ src, poster, className, playLabel, pauseLabel }: { src: string; poster?: string; className?: string; playLabel: string; pauseLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) return video.pause();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => setPaused(true)); // the browser refused autoplay
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [paused]);

  return (
    <>
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" className={className} />
      <button type="button" onClick={() => setPaused(!paused)} className="absolute right-4 bottom-4 z-10 rounded-full bg-black/60 px-4 py-2 text-sm font-semibold text-white">
        {paused ? playLabel : pauseLabel}
      </button>
    </>
  );
}
