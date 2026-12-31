import type { Metadata } from 'next';
import { getProfile, getThemes, toCard } from '@/lib/content';
import { robotsOf } from '@/lib/sections';
import { breadcrumbData, collectionData } from '@/lib/seo';
import { absolute, pick } from '@/lib/site';
import { DemosView } from '../components/DemosView';
import { JsonLd } from '../components/JsonLd';

const title = 'متاجر تجريبية حيّة لثيمات زد: جرّب الثيم قبل الشراء';
const description =
  'متاجر زد تجريبية حقيقية تعمل بثيمات GT-THEMES: أزياء وعبايات، عطور وتجميل، إلكترونيات، أثاث، بقالة، قطع غيار سيارات، وتخييم. افتح أي متجر من جوالك وجرّب الثيم قبل أن تشتريه.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absolute('/demos/') },
  robots: robotsOf('page:demos'),
  openGraph: { title, description, url: absolute('/demos/') },
};

export default function DemosPage() {
  const themes = getThemes();
  const stores = themes.flatMap((theme) =>
    (theme.demos ?? []).filter((demo) => demo.url).map((demo) => ({ name: `${pick(demo.label, 'ar')} (ثيم ${theme.name.ar})`, url: demo.url }))
  );
  return (
    <>
      <JsonLd items={[collectionData(title, description, '/demos/', stores), breadcrumbData([{ name: 'متاجر تجريبية حيّة', path: '/demos/' }])]} />
      <DemosView profile={getProfile()} themes={themes.map(toCard)} />
    </>
  );
}
