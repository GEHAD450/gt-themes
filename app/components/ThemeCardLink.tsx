'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Eye, LayoutTemplate, ShoppingBag } from 'lucide-react';
import type { ThemeCard } from '@/lib/content';
import { countOf, pick, picture, PLATFORMS, SECTIONS } from '@/lib/site';
import { PriceTag } from './PriceTag';
import { useLocale } from './Shell';

/** A theme as a card: its cover, its name, a way into its guide and — when it has one — its live preview. */
export function ThemeCardLink({ theme }: { theme: ThemeCard }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const platform = PLATFORMS[theme.platform];
  const name = pick(theme.name, locale);
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const guide = `/theme/${theme.slug}/`;
  const preview = (theme.demos ?? []).find((demo) => demo.url)?.url;

  return (
    <article className="reveal card group flex flex-col overflow-hidden transition hover:-translate-y-1.5 hover:border-white/25">
      <Link
        href={guide}
        aria-label={isAr ? `شرح ثيم ${name}` : `The ${name} theme guide`}
        className="relative block aspect-[16/10] overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${platform.color}33, transparent)` }}
      >
        {theme.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={picture(theme.cover, locale, theme.cover_en)}
            alt={isAr ? `واجهة ثيم ${name} على ${pick(platform.name, locale)}` : `The ${name} theme for ${pick(platform.name, locale)}`}
            width={theme.cover_size?.[0]}
            height={theme.cover_size?.[1]}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center" style={{ color: platform.color }}>
            <LayoutTemplate className="h-12 w-12" />
          </div>
        )}
        <span
          className="absolute top-3 rounded-full px-3 py-1 text-[11px] font-bold text-[#0a0a0f] ltr:left-3 rtl:right-3"
          style={{ background: platform.color }}
        >
          {pick(platform.name, locale)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5">
          <h3 className="text-lg font-bold text-white">
            <Link href={guide} className="hover:text-brand-200">
              {name}
            </Link>
          </h3>
          {theme.store_url && theme.price ? <span><PriceTag theme={theme} locale={locale} /></span> : null}
        </div>
        {theme.tagline && <p className="mt-1 text-sm text-brand-300">{pick(theme.tagline, locale)}</p>}
        {theme.summary && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/55">{pick(theme.summary, locale)}</p>}
        <div className={theme.store_url ? 'mt-auto grid grid-cols-2 gap-2 pt-5' : 'mt-auto flex flex-wrap items-center gap-2 pt-5'}>
          {preview ? (
            <a href={preview} target="_blank" rel="noreferrer" className={`btn btn-ghost flex-1 whitespace-nowrap py-2.5 ${theme.store_url ? 'gap-1.5 px-1.5 text-[13px]' : 'px-4'}`}>
              <Eye className="h-4 w-4 shrink-0" />
              {isAr ? 'معاينة حيّة' : 'Live preview'}
            </a>
          ) : (
            <span className="flex-1 whitespace-nowrap rounded-xl border border-dashed border-white/10 px-4 py-2.5 text-center text-xs text-white/40">
              {isAr ? 'المعاينة قريباً' : 'Preview soon'}
            </span>
          )}
          {theme.store_url ? (
            <a
              href={theme.store_url}
              target="_blank"
              rel="noreferrer"
              aria-label={isAr ? `شراء ثيم ${name} من متجر ثيمات ${pick(platform.name, locale)}` : `Buy the ${name} theme from the ${pick(platform.name, locale)} theme store`}
              className="btn btn-primary gap-1.5 whitespace-nowrap px-1.5 py-2.5 text-[13px]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              {isAr ? 'شراء الثيم' : 'Buy theme'}
            </a>
          ) : null}
          <Link
            href={guide}
            className={theme.store_url ? 'col-span-2 flex items-center justify-center gap-1.5 pt-2 text-sm text-white/60 transition hover:text-white' : 'btn btn-primary flex-1 whitespace-nowrap px-4 py-2.5'}
          >
            {isAr ? 'الشرح' : 'Guide'} · {countOf(theme.sections, locale, SECTIONS)}
            <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
