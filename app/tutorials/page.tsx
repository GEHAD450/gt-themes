import type { Metadata } from 'next';
import { getProfile, tutorialThemes } from '@/lib/content';
import { robotsOf } from '@/lib/sections';
import { breadcrumbData, collectionData, faqData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { TUTORIALS, TUTORIALS_PAGE } from '@/lib/tutorials';
import { JsonLd } from '../components/JsonLd';
import { TutorialsView } from '../components/Tutorials';

const url = absolute('/tutorials/');
const { title, description } = TUTORIALS_PAGE;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: robotsOf('page:tutorials'),
  openGraph: {
    title,
    description,
    url,
    images: TUTORIALS[0] ? [{ url: absolute(TUTORIALS[0].poster), width: 1280, height: 720 }] : undefined,
  },
};

export default function TutorialsPage() {
  return (
    <>
      <JsonLd
        items={[
          breadcrumbData([{ name: 'شروحات التركيب', path: '/tutorials/' }]),
          collectionData(title, description, '/tutorials/', TUTORIALS.map((tutorial) => ({ name: tutorial.title.ar, url: absolute(`/tutorials/${tutorial.slug}/`) }))),
          faqData(TUTORIALS_PAGE.faq.map((item) => ({ q: item.q.ar, a: item.a.ar }))),
        ]}
      />
      <TutorialsView profile={getProfile()} themes={tutorialThemes()} />
    </>
  );
}
