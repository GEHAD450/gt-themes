import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfile } from '@/lib/content';
import { LANDINGS_LIVE, LANDING_FAQ, LANDING_PRICE } from '@/lib/landings';
import { breadcrumbData, faqData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { JsonLd } from '../components/JsonLd';
import { LandingsView } from '../components/LandingsView';

const title = 'صفحات هبوط لمتاجر زد: صفحة لمنتج واحد تبيع من رابط الإعلان';
const description = `صفحات هبوط جاهزة لمنتجك على زد بسعر ${LANDING_PRICE} ريال: فيديو أو صورة في الواجهة، وشراء من الصفحة نفسها، ونصوص بالعربية والإنجليزية. شاهد المعاينة وطريقة التركيب.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absolute('/landing-pages/') },
  openGraph: { title, description, url: absolute('/landing-pages/') },
  robots: LANDINGS_LIVE ? undefined : { index: false, follow: false },
};

export default function LandingPages() {
  // Shown on this computer only until the pages are open in Zid's store.
  if (!LANDINGS_LIVE && process.env.NODE_ENV === 'production') notFound();
  return (
    <>
      <JsonLd items={[faqData(LANDING_FAQ.map((item) => ({ q: item.q.ar, a: item.a.ar }))), breadcrumbData([{ name: 'صفحات الهبوط على زد', path: '/landing-pages/' }])]} />
      <LandingsView profile={getProfile()} />
    </>
  );
}
