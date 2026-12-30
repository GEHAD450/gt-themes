'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ThemeCard } from '@/lib/content';
import type { Platform } from '@/lib/types';
import { SCENES, TRADES } from '@/lib/scenes';
import { marketUrl, pick, picture, PLATFORMS, priceText } from '@/lib/site';
import { filmFile, seekTo, useCalm, usePhone } from './Film';
import { Arrows } from './Hero';
import { useLocale } from './Shell';
import { Words } from './Words';

const place = (slug: string) => { const at = TRADES.indexOf(slug); return at < 0 ? TRADES.length : at; };

/** The themes a trade is offered by, the platform's own order: used by the picker and by the running line. */
export const inOrder = (themes: ThemeCard[]) => [...themes].sort((a, b) => place(a.slug) - place(b.slug));

/**
 * «اختر ثيم متجرك»: one screen that changes. A platform, then a trade, and the shop of that trade opens behind the card
 * of the theme that suits it. Every theme's card is in the page; the chosen one is the one shown.
 */
export function ThemePicker({ themes }: { themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const all = useMemo(() => inOrder(themes), [themes]);
  const platforms = useMemo(() => (['zid', 'salla'] as Platform[]).filter((key) => all.some((theme) => theme.platform === key)), [all]);
  const [slug, setSlug] = useState(() => all.find((theme) => theme.platform === platforms[0])?.slug ?? '');
  const chosen = all.find((theme) => theme.slug === slug) ?? all[0];
  const scene = SCENES[chosen.slug];
  const calm = useCalm();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const layers = useRef<(HTMLVideoElement | null)[]>([]);
  const front = useRef(0);
  const stop = useRef(1e9);
  const turn = useRef(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [mine, setMine] = useState(false);

  const group = all.filter((theme) => theme.platform === chosen.platform);
  const step = useCallback((by: number) => {
    setSlug((old) => {
      const current = all.find((theme) => theme.slug === old) ?? all[0];
      const same = all.filter((theme) => theme.platform === current.platform);
      return same[(same.indexOf(current) + by + same.length) % same.length].slug;
    });
  }, [all]);
  const choose = (to: string) => {
    setMine(true);
    setSlug(to);
    // on a phone the shop opens under the list: bring both into the screen, so the choice is seen to answer
    const strip = list.current?.closest('.trades'), card = root.current?.querySelector('.shop-card');
    if (phone && strip && card && card.getBoundingClientRect().bottom > window.innerHeight) window.scrollTo({ top: window.scrollY + strip.getBoundingClientRect().top - 78, behavior: calm ? 'auto' : 'smooth' });
  };
  const move = (by: number) => { setMine(true); step(by); };

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const close = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); close.disconnect(); } }, { rootMargin: '40% 0px' });
    const inView = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting && entry.intersectionRatio > 0.45), { threshold: [0, 0.5] });
    close.observe(node);
    inView.observe(node);
    return () => { close.disconnect(); inView.disconnect(); };
  }, []);

  // it moves by itself until the visitor takes over
  useEffect(() => {
    if (!seen || mine || calm) return;
    const timer = window.setInterval(() => { if (!document.hidden) step(1); }, 5200);
    return () => window.clearInterval(timer);
  }, [seen, mine, calm, step]);

  // open the chosen trade's shop: the hidden film goes to its second first, then it is uncovered
  useEffect(() => {
    if (!near || phone === null || !scene) return;
    const mineTurn = ++turn.current;
    const next = layers.current[1 - front.current], old = layers.current[front.current];
    if (!next || !old) return;
    front.current = 1 - front.current;
    stop.current = 1e9;
    next.pause();
    const src = filmFile(scene.film, phone, !isAr);
    if (next.getAttribute('src') !== src) { next.src = src; next.load(); }
    (async () => {
      do { await seekTo(next, scene.at + 0.12); if (turn.current !== mineTurn) return; } while (Math.abs(next.currentTime - scene.at - 0.12) > 0.3);
      old.pause();
      old.classList.remove('on');
      old.classList.add('was');
      next.classList.remove('was');
      void next.offsetWidth;
      next.classList.add('on');
      stop.current = scene.at + 1.62;
      if (calm) next.currentTime = stop.current;
      else { next.playbackRate = 0.75; next.play().catch(() => undefined); }
    })();
  }, [near, phone, scene, calm, isAr]);

  // each shop stops before the next one's second
  useEffect(() => {
    if (!near) return;
    let frame = 0;
    const hold = () => {
      const video = layers.current[front.current];
      if (video && !video.paused && video.currentTime >= stop.current) { video.pause(); if (video.currentTime > stop.current + 0.3) video.currentTime = stop.current; }
      frame = requestAnimationFrame(hold);
    };
    frame = requestAnimationFrame(hold);
    return () => cancelAnimationFrame(frame);
  }, [near]);

  // the chosen trade stays in sight on a phone's sideways list
  useEffect(() => {
    const row = list.current, on = row?.querySelector<HTMLElement>('[aria-current="true"]');
    if (row && on && mine) row.scrollTo({ left: on.parentElement!.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
  }, [slug, mine]);

  const from = useRef<number | null>(null);
  return (
    <section
      ref={root}
      id="themes"
      className={`picker ${scene?.light ? 'paper' : 'night'}`}
      style={{ '--g': scene?.ground ?? '#1d0c40' } as React.CSSProperties}
      aria-label={isAr ? 'ثيمات سلة وزد' : 'Salla and Zid themes'}
      onFocus={() => setMine(true)}
    >
      <h2 className="picker-title reveal">
        <Words text={isAr ? 'اختر ثيم متجرك' : 'Pick your store’s theme'} /> <small>{isAr ? 'ثيمات سلة وزد في مكان واحد' : 'Salla and Zid themes in one place'}</small>
      </h2>
      <div className="pick">
        <div className="pick-platform">
          <p className="step" id="step-platform"><b>1</b> {isAr ? 'على أي منصة متجرك؟' : 'Which platform is your store on?'}</p>
          <div className="plat" role="group" aria-labelledby="step-platform">
            {platforms.map((key) => (
              <h3 key={key}>
                <button type="button" aria-pressed={chosen.platform === key} onClick={() => choose(all.find((theme) => theme.platform === key)!.slug)}>
                  {isAr ? `ثيمات ${pick(PLATFORMS[key].name, 'ar')}` : `${pick(PLATFORMS[key].name, 'en')} themes`}
                </button>
              </h3>
            ))}
          </div>
        </div>
        <div className="trades">
          <p className="step" id="step-trade"><b>2</b> {isAr ? 'ماذا تبيع؟' : 'What do you sell?'}</p>
          <ol ref={list} aria-labelledby="step-trade">
            {group.map((theme) => (
              <li key={theme.slug}>
                <button type="button" aria-current={theme.slug === chosen.slug} onClick={() => choose(theme.slug)}>
                  {SCENES[theme.slug] ? pick(SCENES[theme.slug].trade, locale) : pick(theme.name, locale)}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="pick-more">
          <p className="about">{isAr ? 'لكل ثيم شرح مصوّر لأقسامه وإعداداته، تقرؤه قبل أن تشتري.' : 'Each theme has an illustrated guide to its sections and options, to read before buying.'}</p>
          <Link href={`/platform/${chosen.platform}/`} className="all">
            {isAr ? `كل ثيمات ${pick(PLATFORMS[chosen.platform].name, 'ar')}` : `All ${pick(PLATFORMS[chosen.platform].name, 'en')} themes`}
          </Link>
        </div>
      </div>

      <div
        className="stage"
        onPointerDown={(event) => { from.current = event.clientX; }}
        onPointerUp={(event) => {
          const moved = from.current === null ? 0 : event.clientX - from.current;
          from.current = null;
          if (Math.abs(moved) > 50) move((moved > 0) === isAr ? 1 : -1);
        }}
      >
        <video ref={(node) => { layers.current[0] = node; }} className="film" muted playsInline preload="none" aria-hidden="true" />
        <video ref={(node) => { layers.current[1] = node; }} className="film" muted playsInline preload="none" aria-hidden="true" />
        {!scene && chosen.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={picture(chosen.cover, locale, chosen.cover_en)} alt="" className="stage-cover" />
        )}
        <div className="shop-card paper" onPointerEnter={() => setMine(true)}>
          {all.map((theme) => {
            const name = pick(theme.name, locale);
            const live = (theme.demos ?? []).find((demo) => demo.url)?.url;
            const buy = marketUrl(theme, locale);
            const store = pick(PLATFORMS[theme.platform].name, locale);
            const doors = [
              buy && <a key="buy" className="b1" href={buy} target="_blank" rel="noopener">{isAr ? `اشترِ الثيم من ${store}` : `Buy it from ${store}`}</a>,
              live && <a key="live" className={buy ? 'b2' : 'b1'} href={live} target="_blank" rel="noopener">{isAr ? 'معاينة حيّة' : 'Live preview'}</a>,
              <Link key="guide" className={buy || live ? 'b2' : 'b1'} href={`/theme/${theme.slug}/`}>{isAr ? 'الدليل المصوّر' : 'The guide'}</Link>,
            ].filter(Boolean);
            return (
              <article key={theme.slug} hidden={theme.slug !== chosen.slug}>
                <p className="for">{isAr ? 'الثيم المناسب لك' : 'The theme that suits you'}</p>
                <h3><Link href={`/theme/${theme.slug}/`}>{name}</Link></h3>
                {theme.tagline && <p className="tagline">{pick(theme.tagline, locale)}</p>}
                {theme.summary && <p className="summary">{pick(theme.summary, locale)}</p>}
                {buy && theme.price ? (
                  <p className="price">{priceText(theme.price, locale)}{theme.price_was && theme.price_was > theme.price ? <> <s>{priceText(theme.price_was, locale)}</s></> : null}</p>
                ) : (
                  <p className="soon">{isAr ? `قريبًا على ${store}` : `Coming soon to ${store}`}</p>
                )}
                <div className={`act ${doors.length === 2 ? 'two' : ''}`}>{doors}</div>
              </article>
            );
          })}
        </div>
      </div>

      <Arrows onPrev={() => move(-1)} onNext={() => move(1)} prev={isAr ? 'الثيم السابق' : 'Previous theme'} next={isAr ? 'الثيم التالي' : 'Next theme'} />
    </section>
  );
}

/** The gold line of trades that runs under the opening, faster while the page scrolls. */
export function TradesLine({ themes }: { themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const calm = useCalm();
  const ref = useRef<HTMLDivElement>(null);
  const trades = [...new Set(inOrder(themes).filter((theme) => SCENES[theme.slug]).map((theme) => pick(SCENES[theme.slug].trade, locale)))];
  useEffect(() => {
    const row = ref.current;
    if (!row || calm) return;
    let frame = 0, at = 0, last = window.scrollY, speed = 0;
    const way = locale === 'ar' ? 1 : -1;
    const run = () => {
      speed += (Math.abs(window.scrollY - last) - speed) * 0.08;
      last = window.scrollY;
      const part = row.firstElementChild as HTMLElement;
      at = (at + 1.1 + speed * 0.5) % (part.offsetWidth || 1);
      for (const child of row.children) (child as HTMLElement).style.transform = `translateX(${at * way}px)`;
      frame = requestAnimationFrame(run);
    };
    const observer = new IntersectionObserver(([entry]) => { cancelAnimationFrame(frame); if (entry.isIntersecting) { last = window.scrollY; frame = requestAnimationFrame(run); } });
    observer.observe(row);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [calm, locale]);
  const line = [...trades, ...trades].map((trade, index) => <span key={index}>{trade}<i>✦</i></span>);
  return (
    <div className="run" aria-hidden="true" ref={ref}>
      <b>{line}</b>
      <b>{line}</b>
    </div>
  );
}
