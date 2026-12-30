'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ThemeCard } from '@/lib/content';
import type { Platform } from '@/lib/types';
import { pick, picture, PLATFORMS } from '@/lib/site';
import { useCalm } from './Film';
import { LogoMark } from './Logo';
import { useLocale } from './Shell';

/** The theme that stands for each platform in the book, and the two that go by while its sheets turn. */
const FACE: Record<Platform, string> = { zid: 'marco', salla: 'fuse-salla' };
const PASSING = ['diwan', 'kashta'];

/** Milliseconds from the first sheet to the last one lying down (app/site.css, «the book»). */
const TURNING = 2300;

/**
 * The two platforms as the two pages of a book. In the page itself the book lies open; when the reader comes near it is
 * closed, and it opens as it arrives: the cover turns, two sheets follow, then the page of Zid lies down beside Salla's.
 * On a phone it opens upwards, like a notebook. Once open it is flat again, so its words are as sharp as any others.
 */
export function PlatformBook({ themes }: { themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const calm = useCalm();
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'open' | 'shut' | 'turning'>('open');
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const theme = (slug: string) => themes.find((item) => item.slug === slug && item.cover);

  useEffect(() => {
    const node = ref.current;
    if (!node || calm || typeof IntersectionObserver === 'undefined') return;
    if (node.getBoundingClientRect().top < window.innerHeight * 0.7) return; // it is already being read
    setState('shut');
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setState('turning');
      timer = window.setTimeout(() => setState('open'), TURNING);
    }, { threshold: 0.4 });
    observer.observe(node);
    return () => { observer.disconnect(); window.clearTimeout(timer); setState('open'); };
  }, [calm]);

  return (
    <div ref={ref} className={`book ${state}`}>
      <div className="book-in">
        {(['zid', 'salla'] as Platform[]).map((key) => {
          const best = theme(FACE[key]) ?? themes.find((item) => item.platform === key && item.cover);
          return (
            <Link key={key} href={`/platform/${key}/`} className={`leaf ${key}`}>
              {best && (
                <span className="leaf-pic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={picture(best.cover, locale, best.cover_en)} alt={isAr ? `ثيم ${pick(best.name, 'ar')} على ${pick(PLATFORMS[key].name, 'ar')}` : `The ${pick(best.name, 'en')} theme on ${pick(PLATFORMS[key].name, 'en')}`} width={best.cover_size?.[0]} height={best.cover_size?.[1]} loading="lazy" decoding="async" />
                </span>
              )}
              <h3>{pick(PLATFORMS[key].name, locale)}</h3>
              <p>{pick(PLATFORMS[key].desc, locale)}</p>
              <span className="go">
                {isAr ? `ثيمات ${pick(PLATFORMS[key].name, 'ar')}` : `${pick(PLATFORMS[key].name, 'en')} themes`}
                <Arrow className="h-5 w-5" />
              </span>
            </Link>
          );
        })}
        {/* the cover and the sheets: what turns, front and back */}
        <span className="sheet cover" style={{ '--n': 0 } as React.CSSProperties} aria-hidden="true"><i><LogoMark /></i></span>
        <span className="back cover" style={{ '--n': 0 } as React.CSSProperties} aria-hidden="true" />
        {PASSING.map((slug, index) => {
          const passing = theme(slug);
          return [
            <span key={slug} className="sheet" style={{ '--n': index + 1 } as React.CSSProperties} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {passing && <img src={picture(passing.cover, locale, passing.cover_en)} alt="" loading="lazy" decoding="async" />}
            </span>,
            <span key={`${slug}-back`} className="back" style={{ '--n': index + 1 } as React.CSSProperties} aria-hidden="true" />,
          ];
        })}
      </div>
    </div>
  );
}
