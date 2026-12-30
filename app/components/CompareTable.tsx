'use client';

import Link from 'next/link';
import type { ThemeCard } from '@/lib/content';
import { STORE_KINDS } from '@/lib/choose';
import { countOf, marketUrl, pick, picture, PLATFORMS, SECTIONS } from '@/lib/site';
import { PriceTag } from './PriceTag';
import { useLocale } from './Shell';

const DESIGNS = { one: 'تصميم واحد', two: 'تصميمان', few: 'تصميمات', many: 'تصميماً', en: ['design', 'designs'] as [string, string] };

/** The themes side by side: what each suits, its ready designs, its guide and its price. Themes on sale come first. */
export function CompareTable({ themes, pictures }: { themes: ThemeCard[]; /** a small picture of each theme beside its name, where the page shows no other */ pictures?: boolean }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const compared = [...themes].sort((a, b) => Number(Boolean(b.store_url)) - Number(Boolean(a.store_url)));

  return (
    <div className="compare">
      <table>
        <thead>
          <tr>
            <th scope="col">{isAr ? 'الثيم' : 'Theme'}</th>
            <th scope="col">{isAr ? 'يناسب' : 'Suits'}</th>
            <th scope="col">{isAr ? 'تصميمات جاهزة' : 'Ready designs'}</th>
            <th scope="col">{isAr ? 'الشرح المصوّر' : 'Illustrated guide'}</th>
            <th scope="col">{isAr ? 'السعر' : 'Price'}</th>
            <th scope="col"><span className="sr-only">{isAr ? 'الشراء والمعاينة' : 'Buy and preview'}</span></th>
          </tr>
        </thead>
        <tbody>
          {compared.map((theme) => {
            const platform = PLATFORMS[theme.platform];
            const store = pick(platform.name, locale);
            const suits = STORE_KINDS.filter((kind) => kind.picks.some((choice) => choice.theme === theme.slug)).map((kind) => pick(kind.title, locale));
            const live = (theme.demos ?? []).filter((demo) => demo.url);
            const designs = (theme.demos ?? []).length;
            const buy = marketUrl(theme, locale);
            return (
              <tr key={theme.slug}>
                <th scope="row">
                  {pictures && theme.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={picture(theme.cover, locale, theme.cover_en)} alt={isAr ? `واجهة ثيم ${pick(theme.name, 'ar')} على ${pick(platform.name, 'ar')}` : `The ${pick(theme.name, 'en')} theme for ${pick(platform.name, 'en')}`} width={theme.cover_size?.[0]} height={theme.cover_size?.[1]} loading="lazy" decoding="async" className="pic" />
                  )}
                  <Link href={`/theme/${theme.slug}/`}>{pick(theme.name, locale)}</Link>{' '}
                  <i className={theme.platform}>{'\u200c'}{store}</i>
                </th>
                <td className="suits">{suits.join(isAr ? '، ' : ', ')}</td>
                <td className="designs">
                  {designs > 0 ? countOf(designs, locale, DESIGNS) : '—'}
                  {live.length > 0 && (
                    <>
                      {' '}
                      <Link href={`/demos/#${theme.slug}`}>{isAr ? 'جرّبها حيّة' : 'Try them live'}</Link>
                    </>
                  )}
                </td>
                <td className="guide">
                  <Link href={`/theme/${theme.slug}/#guide`}>{countOf(theme.sections, locale, SECTIONS)}</Link>
                </td>
                <td className="cost">
                  {buy && theme.price ? <PriceTag theme={theme} locale={locale} big /> : <span className="wait">{isAr ? `بانتظار اعتماد ${pick(platform.name, 'ar')}` : 'Awaiting approval'}</span>}
                </td>
                <td className="doors">
                  <div className="act">
                    {buy && <a className="b1" href={buy} target="_blank" rel="noopener">{isAr ? `اشترِ الثيم من ${store}` : `Buy it from ${store}`}</a>}
                    {live[0] ? (
                      <a className={buy ? 'b2' : 'b1'} href={live[0].url} target="_blank" rel="noopener">{isAr ? 'معاينة حيّة' : 'Live preview'}</a>
                    ) : (
                      <Link className="b2" href={`/theme/${theme.slug}/`}>{isAr ? 'الدليل المصوّر' : 'The guide'}</Link>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
