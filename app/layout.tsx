import type { Metadata } from 'next';
import './globals.css';
import { getProfile, getThemes } from '@/lib/content';
import { CLOSED_SCRIPT } from '@/lib/closed';
import { SITE_DESCRIPTION as description } from '@/lib/seo';
import { absolute, ga4IdOf, SITE_URL } from '@/lib/site';
import { Analytics, type ThemeLinks } from './components/Analytics';
import { LocaleProvider } from './components/Shell';

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: 'GT-THEMES — ثيمات سلة وزد وتجهيز المتاجر', template: '%s — GT-THEMES' },
  description,
  openGraph: {
    type: 'website',
    siteName: 'GT-THEMES',
    locale: 'ar_AR',
    title: 'GT-THEMES — ثيمات سلة وزد وتجهيز المتاجر',
    description,
    images: [{ url: absolute('/brand/og.png'), width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
  // the owner's proof to Google Search Console that the site is hers (set from the control panel)
  verification: {
    google: getProfile().google_verification || undefined,
    // Bing Webmaster Tools (ChatGPT search reads Bing)
    other: getProfile().bing_verification ? { 'msvalidate.01': getProfile().bing_verification as string } : undefined,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // the Google Analytics 4 ID from the control panel
  const ga4 = ga4IdOf(getProfile().ga4_id);
  // demo store hosts and Zid market theme ids → theme, so a click on «معاينة حيّة» or «شراء الثيم» names its theme
  const links: ThemeLinks = {};
  for (const theme of getThemes()) {
    for (const demo of theme.demos ?? []) {
      if (!demo.url) continue;
      try { links[new URL(demo.url).hostname] = theme.slug; } catch { /* not a link */ }
    }
    const market = theme.store_url?.match(/\/theme\/([0-9a-f-]{36})/i)?.[1];
    if (market) links[market.toLowerCase()] = theme.slug;
  }
  return (
    <html lang="ar" dir="rtl">
      <head>
        {/* a browser on the list in lib/closed.ts leaves before anything is drawn */}
        <script dangerouslySetInnerHTML={{ __html: CLOSED_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&family=JetBrains+Mono:wght@400;700&family=Inter:wght@300;400;600;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <LocaleProvider>{children}</LocaleProvider>
        {/* visits are counted only once an ID is set in the control panel; the privacy page then says so */}
        {ga4 && <Analytics id={ga4} links={links} />}
      </body>
    </html>
  );
}
