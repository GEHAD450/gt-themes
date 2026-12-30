'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import type { FILM } from '@/lib/promos';
import { pick, picture, whatsappLink } from '@/lib/site';
import { embedUrl } from '@/lib/tutorials';
import { useLocale, WhatsAppIcon } from './Shell';
import { Big } from './Words';

/** The company's film: a still picture that becomes the player when it is pressed, so the page loads nothing from YouTube before that. */
export function CompanyFilm({ film, whatsapp }: { film: typeof FILM; whatsapp: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const [on, setOn] = useState(false);
  const title = pick(film.title, locale);
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  return (
    <section id="film" className="band film-band night">
      <div className="film-grid">
        <div className="film-phone">
          {on ? (
            <iframe
              src={`${embedUrl(film.youtube)}?autoplay=1&rel=0&playsinline=1`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button type="button" onClick={() => setOn(true)} aria-label={isAr ? `تشغيل الفيديو: ${title}` : `Play the video: ${title}`} className="group absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={picture(film.poster, locale, [720, 1280])} alt={title} width={720} height={1280} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/0">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-snow text-brand-700 shadow-2xl shadow-black/50 transition group-hover:scale-110">
                  <Play className="ms-1 h-8 w-8 fill-current" />
                </span>
              </span>
            </button>
          )}
        </div>
        <div>
          <Big title={isAr ? 'GT-THEMES في 50 ثانية' : 'GT-THEMES in 50 seconds'} />
          <p className="lead">{pick(film.description, locale)}</p>
          <div className="act">
            <Link href="/platform/zid/" className="b1">
              {isAr ? 'تصفّح ثيمات زد' : 'Browse the Zid themes'}
              <Arrow className="h-4 w-4" />
            </Link>
            <a href={whatsappLink(whatsapp, isAr ? 'مرحباً، أريد تصميم ثيم خاص لمتجري.' : 'Hello, I would like a custom theme for my store.')} target="_blank" rel="noreferrer" className="b2">
              <WhatsAppIcon className="h-5 w-5" />
              {isAr ? 'اطلب ثيماً خاصاً' : 'Ask for a custom theme'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
