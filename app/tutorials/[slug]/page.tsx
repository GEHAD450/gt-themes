import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfile, tutorialThemes } from '@/lib/content';
import { breadcrumbData, videoData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { embedUrl, getTutorial, TUTORIALS, tutorialPageTitle } from '@/lib/tutorials';
import { JsonLd } from '../../components/JsonLd';
import { TutorialView } from '../../components/Tutorials';

export const dynamicParams = false;

export const generateStaticParams = () => TUTORIALS.map((tutorial) => ({ slug: tutorial.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tutorial = getTutorial(slug);
  if (!tutorial) return {};
  const title = tutorialPageTitle(tutorial);
  const description = tutorial.description.ar;
  const url = absolute(`/tutorials/${tutorial.slug}/`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'video.other',
      title,
      description,
      url,
      images: [{ url: absolute(tutorial.poster), width: 1280, height: 720 }],
      videos: [{ url: embedUrl(tutorial.youtube), width: 1280, height: 720, type: 'text/html' }],
    },
  };
}

export default async function TutorialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tutorial = getTutorial(slug);
  if (!tutorial) notFound();
  const themes = tutorialThemes();
  return (
    <>
      <JsonLd
        items={[
          videoData(tutorial, getProfile(), true),
          breadcrumbData([
            { name: 'شروحات التركيب', path: '/tutorials/' },
            { name: tutorial.title.ar, path: `/tutorials/${tutorial.slug}/` },
          ]),
        ]}
      />
      <TutorialView profile={getProfile()} tutorial={tutorial} theme={themes.find((theme) => theme.slug === tutorial.theme) ?? null} themes={themes} />
    </>
  );
}
