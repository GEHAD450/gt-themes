import type { Metadata } from 'next';
import { getProfile } from '@/lib/content';
import { breadcrumbData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { JsonLd } from '../components/JsonLd';
import { PrivacyView } from '../components/PrivacyView';

const description = 'سياسة الخصوصية لموقع GT-THEMES: ما يُحفظ في متصفحك، وما تراه خدمات الاستضافة والخطوط وواتساب، ومتى نستخدم الإحصاءات.';

export const metadata: Metadata = {
  title: 'سياسة الخصوصية',
  description,
  alternates: { canonical: absolute('/privacy/') },
  openGraph: { title: 'سياسة الخصوصية — GT-THEMES', description, url: absolute('/privacy/') },
};

export default function PrivacyPage() {
  return (
    <>
      <JsonLd items={[breadcrumbData([{ name: 'سياسة الخصوصية', path: '/privacy/' }])]} />
      <PrivacyView profile={getProfile()} />
    </>
  );
}
