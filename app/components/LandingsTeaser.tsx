'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LANDINGS, LANDING_PRICE } from '@/lib/landings';
import { asset, pick } from '@/lib/site';
import Link from './Door';
import { useLocale } from './Shell';
import { Big } from './Words';

/** The landing pages on the home page: a row of phones, each on the ground of its own page, that slides under the finger. */
export function LandingsTeaser() {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  return (
    <section id="landings" className="band pale">
      <Big title={isAr ? 'تعلن عن منتج؟' : 'Advertising a product?'} accent={isAr ? 'صفحة هبوط على زد' : 'A landing page on Zid'}>
        <p className="lead">
          {isAr
            ? `صفحة لمنتج واحد يفتحها إعلانك مباشرة: فيديو أو صورة في الواجهة، والشراء من الصفحة نفسها، بسعر ${LANDING_PRICE} ريال.`
            : `A page for one product that your advert opens directly: a video or a picture at the top, and buying on the page itself, for ${LANDING_PRICE} SAR.`}
        </p>
      </Big>
      <ul className="lp-row">
        {LANDINGS.map((page) => (
          <li key={page.id}>
            <Link href={`/landing-pages/#${page.id}`} style={{ '--lg': page.ground, '--li': page.ink } as React.CSSProperties}>
              <b>{pick(page.name, locale)}</b>
              <span className="lp-line">{pick(page.line, locale)}</span>
              <span className="lp-pic">
                <img src={asset(`/landings/${page.id}.webp`)} alt="" width={600} height={1298} loading="lazy" decoding="async" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="act after">
        <Link href="/landing-pages/" className="b1">
          {isAr ? 'شاهد صفحات الهبوط' : 'See the landing pages'}
          <Arrow className="h-5 w-5" />
        </Link>
      </div>
    </section>
  );
}
