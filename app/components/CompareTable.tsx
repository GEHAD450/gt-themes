'use client';

import Link from 'next/link';
import type { ThemeCard } from '@/lib/content';
import { STORE_KINDS } from '@/lib/choose';
import { countOf, offerText, pick, PLATFORMS, SECTIONS } from '@/lib/site';
import { useLocale } from './Shell';

const DESIGNS = { one: 'تصميم واحد', two: 'تصميمان', few: 'تصميمات', many: 'تصميماً', en: ['design', 'designs'] as [string, string] };

/** The themes side by side: what each suits, its ready designs, its guide and its price. Themes on sale come first. */
export function CompareTable({ themes }: { themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const compared = [...themes].sort((a, b) => Number(Boolean(b.store_url)) - Number(Boolean(a.store_url)));

  return (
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
                  <span className="ms-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0a0a0f]" style={{ background: platform.color }}>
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
                  {theme.store_url && theme.price ? offerText(theme, locale) : <span className="font-normal text-white/50">{isAr ? `بانتظار اعتماد ${pick(platform.name, 'ar')}` : 'Awaiting approval'}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
