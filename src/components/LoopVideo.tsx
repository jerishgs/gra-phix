'use client';

import { useEffect, useRef, useState } from 'react';

const connection = () => (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;

// Silent looping video. It is loaded only once the page itself has finished, and never for people
// who asked for less motion or less data: they keep the picture behind it, and may still press
// play. It plays only while on screen and can always be paused.
// Search engines judge the speed of a page by when its largest element appeared. Over a picture that
// ends before the screen does, the video ends two pixels earlier, so that the picture, which is there
// first, stays the largest. What fills the whole screen does not count.
// "cut" is a smaller file for phones with the part they show (cms/artwork.ts).
export default function LoopVideo({ src, cut, poster, className = '', overPicture, playLabel, pauseLabel }: { src: string; cut?: { src: string; ratio: number }; poster?: string; className?: string; overPicture?: boolean; playLabel: string; pauseLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const [ready, setReady] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const file = narrow && cut ? cut.src : src;

  // In a wider box the cut would be enlarged, and no longer lie exactly over the picture.
  useEffect(() => {
    const video = ref.current;
    if (!video || !cut) return;
    const measure = () => setNarrow(video.clientWidth < 768 && video.clientWidth <= video.clientHeight * cut.ratio);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(video);
    return () => observer.disconnect();
  }, [cut]);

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
  }, [paused, file]);

  const video = <video ref={ref} src={file} poster={poster} muted loop playsInline preload="none" onPlaying={() => setReady(true)} className={`${className} ${overPicture ? '[@media(max-aspect-ratio:1/1)]:h-[calc(100%+2px)]' : ''} transition-opacity duration-700 ${poster || ready ? '' : 'opacity-0'}`} />;
  return (
    <>
      {overPicture ? <div className="absolute inset-0 overflow-clip [@media(max-aspect-ratio:1/1)]:bottom-[2px]">{video}</div> : video}
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? playLabel : pauseLabel} className="play-button">
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-current"><path d={paused ? 'M2 0v12l9-6z' : 'M1.5 0h3v12h-3zM7.5 0h3v12h-3z'} /></svg>
      </button>
    </>
  );
}
