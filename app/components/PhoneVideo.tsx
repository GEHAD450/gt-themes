'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { asset } from '@/lib/site';
import type { ThemeVideo } from '@/lib/types';

/**
 * A phone recording in a phone-shaped frame. Only its first frame loads with the page; it plays muted and
 * looped while it is on screen and pauses off screen. It does not start by itself for people who ask for
 * less motion, and the button under it pauses or plays it (a pause by the visitor is kept).
 */
export function PhoneVideo({ video, label, isAr }: { video: ThemeVideo; label: string; isAr: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  /** the English side of the store has a film of its own */
  const side = !isAr && video.english ? '/en' : '';
  /** paused by the visitor, or not to start by itself: coming back on screen does not play it */
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    el.muted = true; // the property, which lets a page start a video without a tap
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) held.current = true;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) el.pause();
        else if (!held.current) el.play().catch(() => undefined);
      },
      { threshold: 0.35 }
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [side]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      held.current = false;
      el.muted = true;
      el.play().catch(() => undefined);
    } else {
      held.current = true;
      el.pause();
    }
  };

  return (
    <figure className="mx-auto flex w-[230px] shrink-0 flex-col items-center gap-3 sm:w-[250px]">
      <div className="w-full rounded-[2.4rem] border border-white/15 bg-black p-2 shadow-2xl shadow-black/50">
        <video
          ref={ref}
          key={side}
          src={asset(side + video.src)}
          poster={asset(side + video.poster)}
          width={video.size[0]}
          height={video.size[1]}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label={isAr ? `فيديو بلا صوت: متجر ${label} التجريبي على شاشة جوال` : `Silent video: the ${label} demo store on a phone screen`}
          className="block h-auto w-full rounded-[1.9rem] bg-black"
        />
      </div>
      <button type="button" onClick={toggle} className="btn btn-ghost px-4 py-2 text-sm">
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        {playing ? (isAr ? 'إيقاف الفيديو' : 'Pause') : isAr ? 'تشغيل الفيديو' : 'Play'}
      </button>
    </figure>
  );
}
