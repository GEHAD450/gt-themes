'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight, ExternalLink, ShoppingCart, Store } from 'lucide-react';
import type { ThemeCard } from '@/lib/content';
import type { Profile, ThemeDemo } from '@/lib/types';
import { asset, liveStores, marketUrl, pick, PLATFORMS, whatsappLink } from '@/lib/site';
import { PriceTag } from './PriceTag';
import { hostOf, LiveBadge } from './Live';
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

/** A live demo store as a card: its first screen, its name and address, and a way in. */
export function DemoCard({ theme, demo }: { theme: ThemeCard; demo: ThemeDemo }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const platform = PLATFORMS[theme.platform];
  const label = pick(demo.label, locale);

  return (
    <li className="reveal card group flex flex-col overflow-hidden">
      <a href={demo.url} target="_blank" rel="noopener" className="relative block overflow-hidden" aria-label={isAr ? `افتح متجر ${label} التجريبي` : `Open the ${label} demo store`}>
        {demo.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset(demo.image)}
            alt={isAr ? `متجر ${label} التجريبي` : `The ${label} demo store`}
            width={demo.image_size?.[0]}
            height={demo.image_size?.[1]}
            loading="lazy"
            decoding="async"
            className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="grid aspect-[16/10] w-full place-items-center" style={{ background: `linear-gradient(135deg, ${platform.color}33, transparent)` }}>
            <Store className="h-10 w-10" style={{ color: platform.color }} />
          </span>
        )}
        <LiveBadge isAr={isAr} />
      </a>
      {/* the button sits on its own line, so cards in a row match whatever the name's length */}
      <div className="flex flex-1 flex-col items-start gap-3 p-4">
        <div className="w-full min-w-0">
          <h3 className="font-bold text-white">{label}</h3>
          <span dir="ltr" className={`mt-0.5 block truncate font-mono text-xs text-white/40 ${isAr ? 'text-right' : 'text-left'}`}>
            {hostOf(demo.url)}
          </span>
        </div>
        <a href={demo.url} target="_blank" rel="noopener" className="btn btn-ghost mt-auto px-4 py-2">
          <ExternalLink className="h-4 w-4" />
          {isAr ? 'افتح المتجر' : 'Open the store'}
        </a>
      </div>
    </li>
  );
}

function Body({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Live demo stores');
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  const live = themes.filter((theme) => (theme.demos ?? []).some((demo) => demo.url));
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

      {live.map((theme) => {
        const platform = PLATFORMS[theme.platform];
        const name = pick(theme.name, locale);
        const buy = marketUrl(theme, locale);
        const demos = (theme.demos ?? []).filter((demo) => demo.url);
        return (
          <section key={theme.slug} id={theme.slug} className="mt-16 scroll-mt-28">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="flex flex-wrap items-center gap-3 text-2xl font-black sm:text-3xl">
                  <span className="h-7 w-1.5 rounded-full" style={{ background: platform.color }} />
                  {isAr ? `ثيم ${name}` : name}
                  <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#0a0a0f]" style={{ background: platform.color }}>
                    {pick(platform.name, locale)}
                  </span>
                </h2>
                {theme.tagline && <p className="mt-2 text-white/60">{pick(theme.tagline, locale)}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                {buy && theme.price ? <PriceTag theme={theme} locale={locale} big /> : null}
                <Link href={`/theme/${theme.slug}/`} className="btn btn-ghost px-4 py-2">
                  {isAr ? 'شرح الثيم' : 'The guide'}
                </Link>
                {buy && (
                  <a href={buy} target="_blank" rel="noopener" className="btn btn-primary px-4 py-2">
                    <ShoppingCart className="h-4 w-4" />
                    {isAr ? 'اشترِ الثيم' : 'Buy the theme'}
                  </a>
                )}
              </div>
            </div>
            <ul className={`grid gap-5 ${demos.length >= 3 ? 'md:grid-cols-3' : demos.length === 2 ? 'md:grid-cols-2' : 'max-w-md'}`}>
              {demos.map((demo) => (
                <DemoCard key={demo.url} theme={theme} demo={demo} />
              ))}
            </ul>
          </section>
        );
      })}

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
                    <img src={asset(theme.cover)} alt="" width={theme.cover_size?.[0]} height={theme.cover_size?.[1]} loading="lazy" decoding="async" className="h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover object-top" />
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
