import type { Metadata } from 'next';
import { getProfile, getThemes, toCard } from '@/lib/content';
import { robotsOf } from '@/lib/sections';
import { aboutData, breadcrumbData, organizationData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { AboutView } from '../components/AboutView';
import { JsonLd } from '../components/JsonLd';

const title = 'من نحن: GT-THEMES لثيمات سلة وزد وتجهيز المتاجر';
const description =
  'تعرّف على GT-THEMES: ثيمات لمتاجر سلة وزد مصمّمة للجوال أولاً، وتجهيز كامل للمتاجر، وشرح مصوّر لكل ثيم، ودعم مباشر على واتساب ممّن بنى الثيم نفسه.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absolute('/about/') },
  robots: robotsOf('page:about'),
  openGraph: { title, description, url: absolute('/about/') },
};

export default function AboutPage() {
  const profile = getProfile();
  return (
    <>
      <JsonLd items={[organizationData(profile), aboutData(profile, description), breadcrumbData([{ name: 'من نحن', path: '/about/' }])]} />
      <AboutView profile={profile} themes={getThemes().map(toCard)} />
    </>
  );
}
