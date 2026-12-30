'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ExternalLink, ShoppingCart } from 'lucide-react';
import type { ThemeCard } from '@/lib/content';
import type { Profile, ThemeDemo } from '@/lib/types';
import { liveStores, marketUrl, pick, picture, PLATFORMS, whatsappLink } from '@/lib/site';
import { PriceTag } from './PriceTag';
import { hostOf, LiveBadge } from './Live';
import { useCalm } from './Film';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';

/** Every live demo store, theme by theme: real stores on the platform that run the themes. */
export function DemosView({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} themes={themes} />
    </Shell>
  );
}

/**
 * A theme and its live stores: the store's first screen on one side, the words in the middle of the other. A theme with
 * several stores shows them one after the other, until the reader picks one.
 */
function Stand({ theme, flip }: { theme: ThemeCard; flip: boolean }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const calm = useCalm();
  const platform = PLATFORMS[theme.platform];
  const name = pick(theme.name, locale);
  const buy = marketUrl(theme, locale);
  const demos = (theme.demos ?? []).filter((demo) => demo.url);
  const [on, setOn] = useState(0);
  const [mine, setMine] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || mine || calm || demos.length < 2) return;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => { if (!document.hidden) setOn((old) => (old + 1) % demos.length); }, 3600);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => { observer.disconnect(); window.clearInterval(timer); };
  }, [mine, calm, demos.length]);

  return (
    <section ref={ref} id={theme.slug} className={`stand ${flip ? 'flip' : ''} scroll-mt-28`} onFocus={() => setMine(true)} onPointerEnter={() => setMine(true)}>
      <div className="stand-pic reveal" data-tilt="">
        {demos.map((demo, index) => {
          const label = pick(demo.label, locale);
          return (
            <a key={demo.url} href={demo.url} target="_blank" rel="noopener" className={index === on ? 'on' : ''} tabIndex={index === on ? undefined : -1} aria-label={isAr ? `افتح متجر ${label} التجريبي` : `Open the ${label} demo store`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={picture(demo.image, locale, demo.image_en)} alt={isAr ? `متجر ${label} التجريبي` : `The ${label} demo store`} width={demo.image_size?.[0]} height={demo.image_size?.[1]} loading="lazy" decoding="async" />
            </a>
          );
        })}
        <LiveBadge isAr={isAr} />
      </div>
      <div className="stand-text">
        <h2>
          {isAr ? `ثيم ${name}` : name}
          <span className="chip" style={{ background: platform.color }}>{pick(platform.name, locale)}</span>
        </h2>
        {theme.tagline && <p className="tagline">{pick(theme.tagline, locale)}</p>}
        {buy && theme.price ? <PriceTag theme={theme} locale={locale} big /> : null}
        <ul className="stand-list">
          {demos.map((demo, index) => (
            <li key={demo.url} className={index === on ? 'on' : ''}>
              <div>
                <h3>{demos.length > 1 ? <button type="button" aria-pressed={index === on} onClick={() => { setMine(true); setOn(index); }}>{pick(demo.label, locale)}</button> : pick(demo.label, locale)}</h3>
                <span dir="ltr">{hostOf(demo.url)}</span>
              </div>
              <a href={demo.url} target="_blank" rel="noopener" className="btn btn-ghost px-4 py-2">
                <ExternalLink className="h-4 w-4" />
                {isAr ? 'افتح المتجر' : 'Open the store'}
              </a>
            </li>
          ))}
        </ul>
        <div className="act">
          <Link href={`/theme/${theme.slug}/`} className="b2">{isAr ? 'شرح الثيم' : 'The guide'}</Link>
          {buy && (
            <a href={buy} target="_blank" rel="noopener" className="b1">
              <ShoppingCart className="h-5 w-5" />
              {isAr ? 'اشترِ الثيم' : 'Buy the theme'}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Body({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Live demo stores');
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  // the themes that can be bought today come first
  const live = themes.filter((theme) => (theme.demos ?? []).some((demo) => demo.url)).sort((a, b) => Number(Boolean(marketUrl(b, 'ar'))) - Number(Boolean(marketUrl(a, 'ar'))));
  const waiting = themes.filter((theme) => !(theme.demos ?? []).some((demo) => demo.url));
  const count = live.reduce((sum, theme) => sum + (theme.demos ?? []).filter((demo) => demo.url).length, 0);
  const send = whatsappLink(profile.whatsapp, isAr ? 'مرحباً، فعّلت أحد ثيمات GT-THEMES على متجري، وهذا رابطه:' : 'Hello, my store runs a GT-THEMES theme. Here is its address:');

  return (
    <div className="container-px pb-10 pt-12">
      <PageHead film="worlds">
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{isAr ? 'متاجر تجريبية حيّة' : 'Live demo stores'}</span>
      </nav>

      <header className="mt-6 text-center">
        <span className="section-tag">{isAr ? 'جرّب قبل أن تشتري' : 'Try before you buy'}</span>
        <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{isAr ? 'متاجر تجريبية حيّة لثيمات زد' : 'Live demo stores of our Zid themes'}</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/60">
          {isAr
            ? `${liveStores(count, 'ar')} على زد تعمل بثيماتنا، كل متجر لنشاط مختلف. افتح أي متجر من جوالك أو الكمبيوتر، وتصفّح الأقسام وصفحات المنتجات كما سيراها عملاؤك، ثم اختر الثيم الذي يناسب متجرك.`
            : `${liveStores(count, 'en')} on Zid running our themes, each for a different kind of store. Open any of them on your phone or computer, browse the sections and product pages as your customers will, then pick the theme for your store.`}
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-xs text-white/40">
          {isAr ? 'متاجر تجريبية من GT-THEMES لعرض الثيمات، وليست متاجر عملاء.' : 'Demo stores by GT-THEMES to show the themes, not client stores.'}
        </p>
        <nav aria-label={isAr ? 'الثيمات في هذه الصفحة' : 'Themes on this page'} className="mt-6 flex flex-wrap justify-center gap-2">
          {live.map((theme) => (
            <a key={theme.slug} href={`#${theme.slug}`} className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/75 transition hover:border-white/25 hover:text-white">
              {pick(theme.name, locale)}
            </a>
          ))}
          <Link href="/which-theme/" className="rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 text-sm font-semibold text-brand-200 transition hover:border-brand-400/60">
            {isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}
          </Link>
        </nav>
      </header>
      </PageHead>

      <div className="stands">
        {live.map((theme, index) => <Stand key={theme.slug} theme={theme} flip={index % 2 === 1} />)}
      </div>

      {waiting.length > 0 && (
        <section className="mt-16">
          <h2 className="flex items-center gap-3 text-2xl font-black">
            <span className="h-7 w-1.5 rounded-full" style={{ background: PLATFORMS.salla.color }} />
            {isAr ? 'ثيمات سلة: المعاينة الحيّة بعد اعتماد سلة' : 'Salla themes: live previews once Salla approves them'}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/55">
            {isAr ? 'أشكالها الجاهزة معروضة بالصور في صفحة كل ثيم، مع شرح مصوّر لكل قسم.' : 'Their ready-made looks are shown in pictures on each theme’s page, with an illustrated guide to every section.'}
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {waiting.map((theme) => (
              <li key={theme.slug}>
                <Link href={`/theme/${theme.slug}/`} className="card group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-white/25">
                  {theme.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={picture(theme.cover, locale, theme.cover_en)} alt="" width={theme.cover_size?.[0]} height={theme.cover_size?.[1]} loading="lazy" decoding="async" className="h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover object-top" />
                  )}
                  <span className="min-w-0">
                    <span className="block font-bold text-white group-hover:text-brand-200">{pick(theme.name, locale)}</span>
                    {theme.tagline && <span className="mt-1 block text-sm leading-relaxed text-white/55">{pick(theme.tagline, locale)}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="card mt-16 flex flex-col items-center gap-4 p-7 text-center sm:flex-row sm:text-start">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-white">{isAr ? 'فعّلت أحد ثيماتنا على متجرك؟' : 'Running one of our themes?'}</h2>
          <p className="mt-1 text-sm text-white/55">{isAr ? 'أرسل رابط متجرك لنضيفه مع متاجر العملاء في صفحة الثيم.' : 'Send your store’s address and we will list it with the client stores on the theme’s page.'}</p>
        </div>
        <a href={send} target="_blank" rel="noreferrer" className="btn bg-[#25d366] text-[#06270f] hover:bg-[#1fbe5c]">
          <WhatsAppIcon className="h-5 w-5" />
          {isAr ? 'أرسل رابط متجرك' : 'Send your store'}
        </a>
      </div>
    </div>
  );
}
