'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight, ExternalLink, ShoppingCart } from 'lucide-react';
import type { ThemeCard } from '@/lib/content';
import type { Profile } from '@/lib/types';
import { STORE_KINDS } from '@/lib/choose';
import { asset, countOf, marketUrl, pick, PLATFORMS, priceText, SECTIONS, whatsappLink } from '@/lib/site';
import { LiveBadge } from './Live';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';

const DESIGNS = { one: 'تصميم واحد', two: 'تصميمان', few: 'تصميمات', many: 'تصميماً', en: ['design', 'designs'] as [string, string] };

/** «أي ثيم يناسب متجرك؟»: kinds of stores, the theme and ready look for each, and the themes side by side. */
export function ChooseView({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} themes={themes} />
    </Shell>
  );
}

function Body({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Which theme suits your store?');
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  const bySlug = new Map(themes.map((theme) => [theme.slug, theme]));
  // themes on sale first, in the site's order
  const compared = [...themes].sort((a, b) => Number(Boolean(b.store_url)) - Number(Boolean(a.store_url)));
  const ask = whatsappLink(profile.whatsapp, isAr ? 'مرحباً، أريد مساعدة في اختيار ثيم لمتجري' : 'Hello, I would like help choosing a theme for my store');

  return (
    <div className="container-px pb-10 pt-12">
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}</span>
      </nav>

      <header className="mt-6 text-center">
        <span className="section-tag">{isAr ? 'اختيار الثيم' : 'Choosing a theme'}</span>
        <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/60">
          {isAr
            ? 'ابحث عن نشاط متجرك لترى الثيم الأنسب له على زد أو سلة، والتصميم الجاهز منه لمتاجر مثل متجرك، ثم جرّبه على متجر تجريبي حيّ قبل الشراء.'
            : 'Find your kind of store to see the theme that suits it on Zid or Salla and its ready-made design for stores like yours, then try it on a live demo store before buying.'}
        </p>
        <nav aria-label={isAr ? 'أنواع المتاجر' : 'Kinds of stores'} className="mt-6 flex flex-wrap justify-center gap-2">
          {STORE_KINDS.map((kind) => (
            <a key={kind.id} href={`#${kind.id}`} className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/75 transition hover:border-white/25 hover:text-white">
              {pick(kind.title, locale)}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {STORE_KINDS.map((kind) => {
          const picks = kind.picks
            .map((choice) => ({ theme: bySlug.get(choice.theme), look: bySlug.get(choice.theme)?.demos?.[choice.look] }))
            .filter((choice): choice is { theme: ThemeCard; look: NonNullable<ThemeCard['demos']>[number] | undefined } => Boolean(choice.theme));
          const first = picks[0];
          if (!first) return null;
          const shown = first.look?.image ? first.look : undefined;
          return (
            <article key={kind.id} id={kind.id} className="reveal card flex scroll-mt-28 flex-col overflow-hidden">
              {shown && (
                <a
                  href={first.look?.url || asset(`/theme/${first.theme.slug}/`)}
                  {...(first.look?.url ? { target: '_blank', rel: 'noopener' } : {})}
                  className="group relative block overflow-hidden"
                  aria-label={isAr ? `افتح ${pick(shown.label, 'ar')}` : `Open ${pick(shown.label, 'en')}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(shown.image)}
                    alt={isAr ? `${pick(shown.label, 'ar')} — ثيم ${pick(first.theme.name, 'ar')}` : `${pick(shown.label, 'en')} — the ${pick(first.theme.name, 'en')} theme`}
                    width={shown.image_size?.[0]}
                    height={shown.image_size?.[1]}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/9] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                  />
                  {first.look?.url && <LiveBadge isAr={isAr} />}
                </a>
              )}
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-black text-white">{pick(kind.title, locale)}</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{pick(kind.needs, locale)}</p>
                <ul className="mt-5 space-y-3 border-t border-white/10 pt-5">
                  {picks.map(({ theme, look }) => {
                    const platform = PLATFORMS[theme.platform];
                    const buy = marketUrl(theme, locale);
                    return (
                      <li key={theme.slug} className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link href={`/theme/${theme.slug}/`} className="font-bold text-white hover:text-brand-200">
                              {isAr ? `ثيم ${pick(theme.name, 'ar')}` : pick(theme.name, 'en')}
                            </Link>
                            <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0a0a0f]" style={{ background: platform.color }}>
                              {pick(platform.name, locale)}
                            </span>
                          </div>
                          {look && <div className="mt-0.5 text-xs text-white/45">{pick(look.label, locale)}</div>}
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          {look?.url && (
                            <a href={look.url} target="_blank" rel="noopener" className="btn btn-ghost px-3 py-1.5 text-xs">
                              <ExternalLink className="h-3.5 w-3.5" />
                              {isAr ? 'المتجر التجريبي' : 'Demo store'}
                            </a>
                          )}
                          {buy ? (
                            <a href={buy} target="_blank" rel="noopener" className="btn btn-primary px-3 py-1.5 text-xs">
                              <ShoppingCart className="h-3.5 w-3.5" />
                              {theme.price ? priceText(theme.price, locale) : isAr ? 'اشترِ الثيم' : 'Buy'}
                            </a>
                          ) : (
                            <span className="rounded-lg border border-dashed border-white/15 px-3 py-1.5 text-xs text-white/50">
                              {isAr ? `بانتظار اعتماد ${pick(platform.name, 'ar')}` : `Awaiting ${pick(platform.name, 'en')}’s approval`}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      {/* the themes side by side */}
      <section id="compare" className="mt-16 scroll-mt-28">
        <h2 className="mb-5 text-center text-3xl font-black">{isAr ? 'مقارنة سريعة بين الثيمات' : 'The themes side by side'}</h2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[48rem] text-start text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-white/50">
                <th scope="col" className="px-5 py-3 text-start font-semibold">{isAr ? 'الثيم' : 'Theme'}</th>
                <th scope="col" className="px-5 py-3 text-start font-semibold">{isAr ? 'يناسب' : 'Suits'}</th>
                <th scope="col" className="px-5 py-3 text-start font-semibold">{isAr ? 'تصميمات جاهزة' : 'Ready designs'}</th>
                <th scope="col" className="px-5 py-3 text-start font-semibold">{isAr ? 'الشرح المصوّر' : 'Illustrated guide'}</th>
                <th scope="col" className="px-5 py-3 text-start font-semibold">{isAr ? 'السعر' : 'Price'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {compared.map((theme) => {
                const platform = PLATFORMS[theme.platform];
                const suits = STORE_KINDS.filter((kind) => kind.picks.some((choice) => choice.theme === theme.slug)).map((kind) => pick(kind.title, locale));
                const live = (theme.demos ?? []).filter((demo) => demo.url).length;
                const designs = (theme.demos ?? []).length;
                return (
                  <tr key={theme.slug} className="align-top">
                    <th scope="row" className="px-5 py-4 text-start font-normal">
                      <Link href={`/theme/${theme.slug}/`} className="font-bold text-white hover:text-brand-200">
                        {pick(theme.name, locale)}
                      </Link>
                      <span className="ms-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0a0a0f]" style={{ background: platform.color }}>
                        {pick(platform.name, locale)}
                      </span>
                    </th>
                    <td className="px-5 py-4 text-white/70">{suits.join(isAr ? '، ' : ', ')}</td>
                    <td className="px-5 py-4 text-white/70">
                      {designs > 0 ? countOf(designs, locale, DESIGNS) : '—'}
                      {live > 0 && (
                        <Link href={`/demos/#${theme.slug}`} className="mt-1 block text-xs font-semibold text-brand-300 hover:text-brand-200">
                          {isAr ? 'جرّبها حيّة' : 'Try them live'}
                        </Link>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/theme/${theme.slug}/#guide`} className="text-white/70 underline decoration-white/20 underline-offset-4 hover:text-white">
                        {countOf(theme.sections, locale, SECTIONS)}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-bold text-white">
                      {theme.store_url && theme.price ? priceText(theme.price, locale) : <span className="font-normal text-white/50">{isAr ? `بانتظار اعتماد ${pick(platform.name, 'ar')}` : 'Awaiting approval'}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* how to choose */}
      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-2xl font-black">{isAr ? 'كيف تختار بين ثيمين؟' : 'Choosing between two themes'}</h2>
        <ol className="mt-5 space-y-4">
          {(isAr
            ? [
                'ابدأ بنشاط متجرك الأساسي: الثيم المصمَّم لنوع منتجاتك يعرضها بالأقسام التي يحتاجها عميلك، مثل مُحدِّد المقاس للأزياء وهرم النوتات للعطور ومقارنة المواصفات للأجهزة.',
                'افتح المتجر التجريبي من جوالك: أغلب زوّار متجرك يأتون من الجوال، فجرّب الهيدر وصفحة المنتج والسلة بنفسك.',
                'اقرأ شرح الثيم قبل الشراء: سترى كل قسم وإعداداته، وتعرف ما يمكنك تغييره دون كود.',
              ]
            : [
                'Start from what your store mainly sells: a theme made for your products shows them with the sections your customers need, such as a size finder for fashion, a notes pyramid for perfume or a spec comparison for devices.',
                'Open the demo store on your phone: most of your visitors come from phones, so try the header, the product page and the cart yourself.',
                'Read the theme’s guide before buying: you will see every section and its options, and what you can change without code.',
              ]
          ).map((tip, index) => (
            <li key={index} className="flex gap-3 leading-relaxed text-white/75">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500/20 text-sm font-bold text-brand-200">{index + 1}</span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm text-white/55">
          {isAr ? 'وقبل أن تدفع، راجع ' : 'Before you pay, go through '}
          <Link href="/blog/choose-store-theme/" className="font-semibold text-brand-300 underline decoration-brand-400/40 underline-offset-4 hover:text-brand-200">
            {isAr ? '7 أشياء افحصها قبل شراء ثيم لمتجرك' : '7 things to check before buying a theme'}
          </Link>
          .
        </p>
      </section>

      <div className="card mx-auto mt-14 flex max-w-3xl flex-col items-center gap-4 p-7 text-center sm:flex-row sm:text-start">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-white">{isAr ? 'لم تجد نشاط متجرك هنا؟' : 'Your kind of store is not here?'}</h2>
          <p className="mt-1 text-sm text-white/55">
            {isAr ? 'أرسل لنا نوع منتجاتك ورابط متجرك، ونقترح عليك الثيم الأنسب، أو نبني لك ثيماً خاصاً بهويتك.' : 'Send us what you sell and your store’s address, and we will suggest the best theme — or build one for your brand alone.'}
          </p>
        </div>
        <a href={ask} target="_blank" rel="noreferrer" className="btn bg-[#25d366] text-[#06270f] hover:bg-[#1fbe5c]">
          <WhatsAppIcon className="h-5 w-5" />
          {isAr ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
        </a>
      </div>
    </div>
  );
}
