import type { Metadata } from 'next';
import { STORE_KINDS } from '@/lib/choose';
import { getProfile, getThemes, toCard } from '@/lib/content';
import { robotsOf } from '@/lib/sections';
import { breadcrumbData, collectionData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { ChooseView } from '../components/ChooseView';
import { JsonLd } from '../components/JsonLd';

const title = 'أي ثيم يناسب متجرك؟ اختيار ثيم زد أو سلة حسب نشاط المتجر';
const description =
  'دليل اختيار ثيم لمتجرك على زد أو سلة حسب نشاطه: أزياء وعبايات، ستريت وير، عطور وعود، تجميل، معطّرات منزل، إلكترونيات وجوالات، سماعات، ومنتجات رقمية — مع متجر تجريبي حيّ لكل نوع ومقارنة بين الثيمات.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absolute('/which-theme/') },
  robots: robotsOf('page:which-theme'),
  openGraph: { title, description, url: absolute('/which-theme/') },
};

export default function WhichThemePage() {
  const themes = getThemes();
  const items = STORE_KINDS.map((kind) => ({ name: kind.title.ar, url: absolute(`/which-theme/#${kind.id}`) }));
  return (
    <>
      <JsonLd items={[collectionData(title, description, '/which-theme/', items), breadcrumbData([{ name: 'أي ثيم يناسب متجرك؟', path: '/which-theme/' }])]} />
      <ChooseView profile={getProfile()} themes={themes.map(toCard)} />
    </>
  );
}
