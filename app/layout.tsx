import type { Metadata } from 'next';
import './globals.css';
import './site.css';
import { getProfile, getThemes } from '@/lib/content';
import { CLOSED_SCRIPT } from '@/lib/closed';
import { SITE_DESCRIPTION as description } from '@/lib/seo';
import { absolute, asset, ga4IdOf, SITE_URL } from '@/lib/site';
import { isOn } from '@/lib/sections';
import { Analytics, type ThemeLinks } from './components/Analytics';
import { LocaleProvider } from './components/Shell';
import { Splash } from './components/Splash';

const face = (family: string, file: string, weight: string, range: string) =>
  `@font-face{font-family:'${family}';src:url(${asset(`/fonts/${file}.woff2`)}) format('woff2');font-weight:${weight};font-display:swap;unicode-range:${range}}`;
const FONTS = [
  face('Alexandria', 'alexandria-arabic', '400 900', 'U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC'),
  face('Alexandria', 'alexandria-latin', '400 900', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'),
  face('Inter Caps', 'inter-caps', '700', 'U+2D, U+41-5A'),
].join('');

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
        {/* the letters come from the site itself: nothing is asked of another server before the words show (Shell.tsx asks for them early) */}
        <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      </head>
      <body>
        {isOn('site:splash') && <Splash />}
        <LocaleProvider>{children}</LocaleProvider>
        {/* visits are counted only once an ID is set in the control panel; the privacy page then says so */}
        {ga4 && <Analytics id={ga4} links={links} />}
      </body>
    </html>
  );
}
