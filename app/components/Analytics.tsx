'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

/** Which theme a link belongs to: a demo store's host or a Zid market theme id → the theme's slug. */
export type ThemeLinks = Record<string, string>;

/**
 * Google Analytics 4, on the public pages only. The control panel holds the owner's key to the
 * repository: no outside script runs there, and the owner's own visits are not counted.
 *
 * It also counts the two clicks that matter, from any page: a live preview (a link to a demo store,
 * event `preview_<theme>`) and a buy button (a link to the theme on the Zid market, event `buy_<theme>`).
 * Each event carries the theme, the link and the page it was pressed on.
 */
export function Analytics({ id, links }: { id: string; links: ThemeLinks }) {
  const path = usePathname();
  const off = Boolean(path?.startsWith('/admin'));
  useEffect(() => {
    if (off) return;
    const onClick = (event: MouseEvent) => {
      const a = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      let url: URL;
      try { url = new URL(a.href); } catch { return; }
      let kind = '', key = '';
      if (url.hostname.endsWith('.zid.store')) { kind = 'preview'; key = url.hostname; }
      else if (url.hostname === 'themes.zid.sa') { kind = 'buy'; key = (url.pathname.match(/\/theme\/([0-9a-f-]{36})/i) || [])[1]?.toLowerCase() || ''; }
      if (!kind) return;
      const theme = links[key] || 'other';
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      gtag?.('event', `${kind}_${theme.replace(/[^a-z0-9]/gi, '_')}`, { theme, link_url: url.origin + url.pathname, from_page: location.pathname });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [off, links]);
  if (off) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
