'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Film } from '@/lib/scenes';
import { asset } from '@/lib/site';

const PHONE = '(max-width: 899px)';
const watch = (query: string) => (tell: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener('change', tell);
  return () => media.removeEventListener('change', tell);
};

/** A phone (true), a computer (false), or not known yet: the built page (null). */
export const usePhone = (): boolean | null => useSyncExternalStore<boolean | null>(watch(PHONE), () => window.matchMedia(PHONE).matches, () => null);

/** The visitor asked for less movement, or saves data: the films stay still pictures. */
export const useCalm = (): boolean =>
  useSyncExternalStore(
    watch('(prefers-reduced-motion: reduce)'),
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData),
    () => false,
  );

/** True once the page itself has finished loading: films wait for it, so they never slow the words down. */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let timer = 0;
    const go = () => { timer = window.setTimeout(() => setSettled(true), 250); };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener('load', go); };
  }, []);
  return settled;
}

export const filmFile = (film: Film, phone: boolean, ending: 'mp4' | 'webp' = 'mp4') => asset(`/film/${phone ? 'v' : 'w'}-${film}.${ending}`);

/** A film's still: the tall one on phones, the wide one on computers, in the page from the start. */
export function Still({ film, first, wideOnly }: { film: Film; first?: boolean; wideOnly?: boolean }) {
  return (
    <picture>
      {wideOnly ? <source media={PHONE} srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" /> : <source media={PHONE} srcSet={filmFile(film, true, 'webp')} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={filmFile(film, false, 'webp')} alt="" className="film" decoding={first ? 'sync' : 'async'} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} />
    </picture>
  );
}

/** Seeks a film and waits until it stands there. */
export const seekTo = (video: HTMLVideoElement, time: number) =>
  new Promise<void>((done) => {
    const go = () => { video.addEventListener('seeked', () => done(), { once: true }); video.currentTime = time; };
    if (video.readyState) return go();
    video.addEventListener('loadedmetadata', go, { once: true });
    video.preload = 'auto'; // it was told to wait for nobody until now
  });

/** A film that plays by itself behind something while it is on screen. */
export function FilmBack({ film, wideOnly, rate = 0.6 }: { film: Film; wideOnly?: boolean; rate?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const phone = usePhone();
  const calm = useCalm();
  const settled = useSettled();
  const plays = settled && !calm && phone !== null && !(wideOnly && phone);

  useEffect(() => {
    const video = ref.current;
    if (!video || !plays) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return video.pause();
      if (!video.getAttribute('src')) video.src = filmFile(film, Boolean(phone));
      video.playbackRate = rate;
      video.play().catch(() => undefined);
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [film, phone, plays, rate]);

  return (
    <>
      <Still film={film} wideOnly={wideOnly} />
      <video ref={ref} className="film fades" muted loop playsInline preload="none" onPlaying={(event) => event.currentTarget.classList.add('shown')} />
    </>
  );
}
