import type { Metadata } from 'next';
import { getProfile } from '@/lib/content';
import { breadcrumbData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { JsonLd } from '../components/JsonLd';
import { SupportView } from '../components/SupportView';

const description = 'الدعم والاسترجاع في GT-THEMES: ما يشمله الدعم المجاني بعد شراء ثيم زد أو سلة، ومواعيد الرد، والتحديثات المجانية، وكيف يتم استرداد المبلغ.';

export const metadata: Metadata = {
  title: 'الدعم والاسترجاع',
  description,
  alternates: { canonical: absolute('/support/') },
  openGraph: { title: 'الدعم والاسترجاع — GT-THEMES', description, url: absolute('/support/') },
};

export default function SupportPage() {
  return (
    <>
      <JsonLd items={[breadcrumbData([{ name: 'الدعم والاسترجاع', path: '/support/' }])]} />
      <SupportView profile={getProfile()} />
    </>
  );
}
