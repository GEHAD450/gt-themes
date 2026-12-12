'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';

/**
 * Google Analytics 4, on the public pages only. The control panel holds the owner's key to the
 * repository: no outside script runs there, and the owner's own visits are not counted.
 */
export function Analytics({ id }: { id: string }) {
  const path = usePathname();
  if (path?.startsWith('/admin')) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
