'use client';

import Link from './Door';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Profile } from '@/lib/types';
import { hourText } from '@/lib/hours';
import { ASK, SLIDES } from '@/lib/scenes';
import { opens } from '@/lib/sections';
import { pick, whatsappLink } from '@/lib/site';
import { filmFile, Still, useCalm, usePhone, useSettled } from './Film';
import { useOpenNow } from './Hours';
import { useLocale, WhatsAppIcon } from './Shell';
import { Words } from './Words';

/** Arrows drawn for the reading direction: "next" points the way the reader reads. */
export function Arrows({ onPrev, onNext, prev, next, children }: { onPrev: () => void; onNext: () => void; prev: string; next: string; children?: React.ReactNode }) {
  return (
    <div className="arrows">
      <button type="button" onClick={onPrev} aria-label={prev}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      {children}
      <button type="button" onClick={onNext} aria-label={next}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
    </div>
  );
}

/** Seconds a slide stays when its film cannot play. */
const STILL_FOR = 7;

/**
 * The opening of the home page: four full screens, each with its film and one thing to say. The first one is in the
 * page as words and a picture before any script runs; the films come after the page has loaded.
 */
export function Hero({ profile, whatsapp }: { profile: Profile; whatsapp: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const calm = useCalm();
  const phone = usePhone();
  const settled = useSettled();
  const open = useOpenNow(profile.hours);
  const root = useRef<HTMLElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [now, setNow] = useState(0);
  const [was, setWas] = useState(-1);
  const [fresh, setFresh] = useState(true);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(true);
  const count = SLIDES.length + 1;

  const show = useCallback((next: number) => {
    setNow((old) => {
      const to = (next + count) % count;
      if (to === old) return old;
      setWas(old);
      setFresh(false);
      return to;
    });
  }, [count]);

  // the slide that is leaving stays under the new one until it is covered
  useEffect(() => {
    if (was < 0) return;
    const timer = window.setTimeout(() => { films.current[was]?.pause(); setWas(-1); }, 1150);
    return () => window.clearTimeout(timer);
  }, [was, now]);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // play this slide's film, move its line, and go on when it ends
  useEffect(() => {
    const video = films.current[now];
    const tab = tabs.current[now];
    tabs.current.forEach((other) => other?.style.setProperty('--k', '0'));
    if (!video || !tab || !settled || phone === null || calm) return;
    const slide = now ? SLIDES[now - 1] : null;
    const load = (film: HTMLVideoElement, name: string) => { const src = filmFile(name as never, phone, !isAr); if (film.getAttribute('src') !== src) film.src = src; };
    load(video, slide?.film ?? 'orbit');
    if (held || !seen) { video.pause(); return; }
    video.playbackRate = slide?.rate ?? 1;
    video.play().catch(() => undefined);
    let frame = 0, before = performance.now(), waited = 0, at = -1, asked = false;
    const tick = (time: number) => {
      const step = Math.min(0.1, (time - before) / 1000);
      before = time;
      const end = slide?.end ?? (Number.isFinite(video.duration) ? video.duration : 0);
      if (video.currentTime === at) waited += step;
      at = video.currentTime;
      const part = Math.max(end ? Math.min(1, at / end) : 0, waited / STILL_FOR);
      tab.style.setProperty('--k', String(Math.min(1, part)));
      if (part > 0.55 && !asked) { asked = true; const next = films.current[(now + 1) % count]; if (next) load(next, now + 1 < count ? SLIDES[now].film : 'orbit'); }
      if ((end && at >= end - 0.06) || waited >= STILL_FOR) { if (!document.hidden) return show(now + 1); }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [now, settled, phone, calm, held, seen, show, count, isAr]);

  // a slide starts its film from the beginning
  useEffect(() => { const video = films.current[now]; if (video?.readyState) video.currentTime = 0; }, [now]);

  const from = useRef<number | null>(null);
  const status =
    open === null || !profile.hours
      ? isAr ? 'الدعم متاح على واتساب' : 'Support is open on WhatsApp'
      : open
        ? isAr ? `متاحون الآن على واتساب · حتى ${hourText(profile.hours.to, 'ar')}` : `Open now on WhatsApp · until ${hourText(profile.hours.to, 'en')}`
        : isAr ? 'مغلق الآن · اترك رسالتك وسنرد عليك' : 'Closed now · leave us a message';
  const names = [isAr ? 'ثيماتنا' : 'Our themes', ...SLIDES.map((slide) => pick(slide.tab, locale))];
  const cls = (index: number) => `slide ${index === now ? 'on' : index === was ? 'was' : ''}`;
  const film = (index: number) => (
    <video
      ref={(node) => { films.current[index] = node; }}
      className="film fades"
      muted
      playsInline
      preload="auto"
      onPlaying={(event) => event.currentTarget.classList.add('shown')}
    />
  );

  return (
    <section
      ref={root}
      className={`hero ${fresh ? 'fresh' : ''}`}
      data-headtone={now && SLIDES[now - 1].light ? 'light' : 'dark'}
      aria-roledescription={isAr ? 'شرائح' : 'carousel'}
      aria-label="GT-THEMES"
      onPointerDown={(event) => { from.current = event.clientX; }}
      onPointerUp={(event) => {
        const moved = from.current === null ? 0 : event.clientX - from.current;
        from.current = null;
        if (Math.abs(moved) > 60) show(now + ((moved > 0) === isAr ? 1 : -1));
      }}
    >
      <article className={`${cls(0)} night`} style={{ '--g': '#0d0718' } as React.CSSProperties} inert={now !== 0}>
        <Still film="orbit" first />
        {film(0)}
        <div className="say">
          <p className="status">
            <i className={open === false ? 'shut' : ''} aria-hidden="true" />
            {status}
          </p>
          <h1>
            {pick(profile.hero_title, locale).split(/[،,]/).map((part, index) => (
              <span key={index}><Words text={part.trim()} from={index * 3} />{' '}</span>
            ))}
          </h1>
          <p className="lead">{pick(profile.hero_subtitle, locale)}</p>
          <div className="act">
            <Link href={opens('#themes') ? '#themes' : '/platform/zid/'} className="b1">{isAr ? 'تصفّح الثيمات وشروحها' : 'Browse the themes and guides'}</Link>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="b2"><WhatsAppIcon className="h-5 w-5" />{isAr ? 'تواصل على واتساب' : 'Chat on WhatsApp'}</a>
          </div>
        </div>
      </article>

      {SLIDES.map((slide, index) => (
        <article key={slide.film} className={`${cls(index + 1)} ${slide.light ? 'paper' : 'night low'}`} style={{ '--g': slide.ground } as React.CSSProperties} inert={now !== index + 1}>
          <Still film={slide.film} />
          {film(index + 1)}
          <div className="say">
            <h2>
              {slide.title.map((part, at) => (
                <span key={at}><Words text={pick(part, locale)} from={at * 2} />{' '}</span>
              ))}
            </h2>
            <p className="lead">{pick(slide.text, locale)}</p>
            <div className="act">
              {slide.go.map((go, at) => {
                const ask = go.href.startsWith('whatsapp:') ? ASK[go.href.slice(9) as keyof typeof ASK] : null;
                return ask ? (
                  <a key={at} href={whatsappLink(profile.whatsapp, pick(ask, locale))} target="_blank" rel="noreferrer" className={at ? 'b2' : 'b1'}>{pick(go.label, locale)}</a>
                ) : (
                  <Link key={at} href={go.href} className={at ? 'b2' : 'b1'}>{pick(go.label, locale)}</Link>
                );
              })}
            </div>
          </div>
        </article>
      ))}

      <div className="bar">
        <div className="tabs" role="group" aria-label={isAr ? 'اختيار الشريحة' : 'Choose a slide'}>
          {names.map((name, index) => (
            <button key={index} type="button" aria-pressed={index === now} ref={(node) => { tabs.current[index] = node; }} onClick={() => show(index)}>{name}</button>
          ))}
        </div>
        <Arrows onPrev={() => show(now - 1)} onNext={() => show(now + 1)} prev={isAr ? 'السابق' : 'Previous'} next={isAr ? 'التالي' : 'Next'}>
          {!calm && (
            <button type="button" onClick={() => setHeld((value) => !value)} aria-pressed={held} aria-label={isAr ? 'إيقاف الحركة' : 'Pause the movement'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={held ? 'M9 5l10 7-10 7z' : 'M9 6v12M15 6v12'} /></svg>
            </button>
          )}
        </Arrows>
      </div>
    </section>
  );
}
