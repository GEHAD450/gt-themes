'use client';

import { useEffect, useRef, useState } from 'react';
import { ASK, PAINTS } from '@/lib/scenes';
import { pick, whatsappLink } from '@/lib/site';
import { filmFile, seekTo, Still, useCalm, usePhone } from './Film';
import { useLocale } from './Shell';
import { Words } from './Words';

/** «اختر لونك»: press a colour and the 3D shop is repainted in it. What a custom theme is, shown instead of told. */
export function OwnColours({ whatsapp }: { whatsapp: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const calm = useCalm();
  const phone = usePhone();
  const ref = useRef<HTMLVideoElement>(null);
  const until = useRef(0);
  const turn = useRef(0);
  const [on, setOn] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { threshold: 0.2 });
    observer.observe(video.parentElement!);
    return () => observer.disconnect();
  }, []);

  // on arrival the shop paints itself once, then waits in violet
  useEffect(() => {
    const video = ref.current;
    if (!video || !near || phone === null) return;
    const mine = ++turn.current;
    video.src = filmFile('custom', phone, !isAr);
    seekTo(video, 0.02).then(() => {
      if (turn.current !== mine) return;
      video.classList.add('shown');
      if (!calm) { until.current = 2.9; video.play().catch(() => undefined); }
    });
    let frame = 0;
    const hold = () => {
      if (until.current && !video.paused && video.currentTime >= until.current - 0.2) { video.pause(); if (video.currentTime > until.current) video.currentTime = until.current - 0.1; }
      frame = requestAnimationFrame(hold);
    };
    frame = requestAnimationFrame(hold);
    return () => cancelAnimationFrame(frame);
  }, [near, phone, calm, isAr]);

  const paint = async (index: number) => {
    const video = ref.current, { from, to } = PAINTS[index];
    setOn(index);
    if (!video || phone === null) return;
    const mine = ++turn.current;
    if (!video.getAttribute('src')) video.src = filmFile('custom', phone, !isAr);
    video.pause();
    until.current = 0;
    const moves = to - from > 1 && !calm;
    await seekTo(video, moves ? from + 0.05 : from + 0.2);
    if (turn.current !== mine) return;
    video.classList.add('shown');
    if (!calm) video.animate([{ scale: 1.035 }, { scale: 1 }], { duration: 700, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    if (moves) { until.current = to; video.play().catch(() => undefined); }
  };

  return (
    <section id="own" className="own paper" style={{ '--c': PAINTS[on].colour } as React.CSSProperties}>
      <Still film="custom" />
      <video ref={ref} className="film fades" muted playsInline preload="none" aria-hidden="true" />
      <div className="say">
        <h2 className="reveal">
          <Words text={isAr ? 'اختر لونك،' : 'Pick your colour,'} /> <em><Words text={isAr ? 'وشاهد متجرك يتغيّر' : 'and watch the store change'} from={2} /></em>
        </h2>
        <p className="lead">{isAr ? 'هكذا نبني الثيم الخاص: نبدأ من هويتك، ثم تأخذ كل قطعة في المتجر لونها منها.' : 'This is how we build a custom theme: we start from your identity, and every part of the store takes its colour from it.'}</p>
        <div className="swatches" role="group" aria-label={isAr ? 'ألوان المتجر' : 'Store colours'}>
          {PAINTS.map((paintOf, index) => (
            <button key={index} type="button" aria-pressed={index === on} style={{ '--k': paintOf.colour } as React.CSSProperties} onClick={() => paint(index)}>
              <i aria-hidden="true" />
              {pick(paintOf.name, locale)}
            </button>
          ))}
        </div>
        <a href={whatsappLink(whatsapp, pick(ASK.custom, locale))} target="_blank" rel="noreferrer" className="b1">{isAr ? 'اطلب ثيمك الخاص' : 'Order your own theme'}</a>
      </div>
    </section>
  );
}
