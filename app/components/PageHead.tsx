'use client';

import type { Film } from '@/lib/scenes';
import { FilmBack } from './Film';

/** The colour each film stands on, which the words stand on too. */
const GROUNDS: Record<Film, string> = { orbit: '#0d0718', worlds: '#170d22', custom: '#d9d0ee', desk: '#3f1590', salla: '#17181c' };

/**
 * The band of colour every page opens with: the way back, the title and its words. On a computer a film may move
 * behind it; on a phone the band is plain colour, so the page's words come first and nothing heavy is loaded.
 */
export function PageHead({ film, tone = film === 'custom' ? 'light' : 'dark', ground = film && GROUNDS[film], children }: { film?: Film; tone?: 'dark' | 'light'; ground?: string; children: React.ReactNode }) {
  return (
    <div className={`page-head ${tone === 'light' ? 'paper' : 'night'} ${film ? 'with-film' : ''}`} data-headtone={tone} style={ground ? ({ '--g': ground } as React.CSSProperties) : undefined}>
      <div className="page-head-back" aria-hidden="true">
        {film && <FilmBack film={film} wideOnly />}
      </div>
      {children}
    </div>
  );
}
