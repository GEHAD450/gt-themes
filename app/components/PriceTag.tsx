import { pick, priceText } from '@/lib/site';
import type { Locale, Text } from '@/lib/types';

/** A theme's price as a tag: the price now, the old one struck through, and the offer's word (e.g. «عرض إطلاق»). */
export function PriceTag({
  theme,
  locale,
  big = false,
}: {
  theme: { price?: number; price_was?: number; price_label?: Text };
  locale: Locale;
  big?: boolean;
}) {
  if (!theme.price) return null;
  const was = theme.price_was && theme.price_was > theme.price ? theme.price_was : 0;
  const label = theme.price_label ? pick(theme.price_label, locale) : '';
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={big ? 'text-2xl font-black text-white' : 'text-sm font-bold text-white/85'}>{priceText(theme.price, locale)}</span>
      {was ? <s className={`${big ? 'text-base' : 'text-xs'} text-white/45`}>{priceText(was, locale)}</s> : null}
      {label ? (
        <span className="self-center rounded-full border border-brand-400/40 bg-brand-500/15 px-2 py-0.5 text-[11px] font-bold leading-4 text-brand-200">{label}</span>
      ) : null}
    </span>
  );
}
