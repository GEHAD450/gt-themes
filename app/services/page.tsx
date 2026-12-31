import type { Metadata } from 'next';
import { getProfile } from '@/lib/content';
import { robotsOf } from '@/lib/sections';
import { breadcrumbData, faqData, servicesData } from '@/lib/seo';
import { SERVICE_FAQ, SETUP_FROM } from '@/lib/services';
import { absolute } from '@/lib/site';
import { JsonLd } from '../components/JsonLd';
import { ServicesView } from '../components/ServicesView';

const title = `تجهيز متجر سلة أو زد كاملًا يبدأ من ${SETUP_FROM} ريال`;
const description = `تجهيز متجر إلكتروني على سلة أو زد من الإعدادات حتى آخر منتج، يبدأ من ${SETUP_FROM} ريال، وثيم خاص، وإدارة متاجر وخدمة عملاء شهرية. اعرف ما تشمله كل خدمة وسعرها وخطوات الطلب.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absolute('/services/') },
  robots: robotsOf('page:services'),
  openGraph: { title, description, url: absolute('/services/') },
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd items={[servicesData(), faqData(SERVICE_FAQ.map((item) => ({ q: item.q.ar, a: item.a.ar }))), breadcrumbData([{ name: 'خدماتنا', path: '/services/' }])]} />
      <ServicesView profile={getProfile()} />
    </>
  );
}
