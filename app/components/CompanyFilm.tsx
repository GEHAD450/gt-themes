'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import type { FILM } from '@/lib/promos';
import { pick, whatsappLink } from '@/lib/site';
import { embedUrl } from '@/lib/tutorials';
import { useLocale, WhatsAppIcon } from './Shell';

/** The company's film: a still picture that becomes the player when it is pressed, so the page loads nothing from YouTube before that. */
export function CompanyFilm({ film, whatsapp }: { film: typeof FILM; whatsapp: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const [on, setOn] = useState(false);
  const title = pick(film.title, locale);
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  return (
    <section id="film" className="container-px scroll-mt-28 py-14">
      <div className="reveal card relative grid items-center gap-10 overflow-hidden p-6 sm:p-10 md:grid-cols-[auto_1fr] md:gap-14">
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[20rem] overflow-hidden rounded-[2rem] border border-white/10 bg-black shadow-2xl shadow-brand-900/50">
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
              <img src={film.poster} alt={title} width={720} height={1280} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/0">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-white text-brand-700 shadow-2xl shadow-black/50 transition group-hover:scale-110">
                  <Play className="ms-1 h-8 w-8 fill-current" />
                </span>
              </span>
            </button>
          )}
        </div>
        <div>
          <h2 className="text-3xl font-black leading-snug text-white sm:text-4xl">{isAr ? 'GT-THEMES في 50 ثانية' : 'GT-THEMES in 50 seconds'}</h2>
          <p className="mt-5 max-w-xl text-lg leading-loose text-white/75">{pick(film.description, locale)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/platform/zid/" className="btn btn-primary">
              {isAr ? 'تصفّح ثيمات زد' : 'Browse the Zid themes'}
              <Arrow className="h-4 w-4" />
            </Link>
            <a href={whatsappLink(whatsapp, isAr ? 'مرحباً، أريد تصميم ثيم خاص لمتجري.' : 'Hello, I would like a custom theme for my store.')} target="_blank" rel="noreferrer" className="btn btn-ghost">
              <WhatsAppIcon className="h-4 w-4 text-[#25d366]" />
              {isAr ? 'اطلب ثيماً خاصاً' : 'Ask for a custom theme'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
