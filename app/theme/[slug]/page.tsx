import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllThemes, getProfile, getStores, getTheme, getThemes, postsForTheme, toPostCard } from '@/lib/content';
import { buyerQuestions, plainAnswer, siblingOf } from '@/lib/faq';
import { breadcrumbData, faqData, themeDescription, themeAppData, themeGuideData, themeTitle, promoData, videoData } from '@/lib/seo';
import { absolute, PLATFORMS } from '@/lib/site';
import { promosOf } from '@/lib/promos';
import { tutorialsOf } from '@/lib/tutorials';
import { JsonLd } from '../../components/JsonLd';
import { ThemeDocs } from '../../components/ThemeDocs';

export const dynamicParams = false;

export const generateStaticParams = () => getAllThemes().map((theme) => ({ slug: theme.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const theme = getTheme(slug);
  if (!theme) return {};
  const title = themeTitle(theme);
  const description = themeDescription(theme);
  const url = absolute(`/theme/${theme.slug}/`);
  const images = theme.cover ? [{ url: absolute(theme.cover), width: theme.cover_size?.[0], height: theme.cover_size?.[1] }] : undefined;
  const robots = theme.hidden ? { index: false, follow: false } : undefined;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images }, robots };
}

export default async function ThemePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const theme = getTheme(slug);
  if (!theme) notFound();
  const profile = getProfile();
  const questions = buyerQuestions(theme, profile, siblingOf(theme, getThemes()));
  const trail = [
    { name: `ثيمات ${PLATFORMS[theme.platform].name.ar}`, path: `/platform/${theme.platform}/` },
    { name: theme.name.ar, path: `/theme/${theme.slug}/` },
  ];
  // the questions before buying, then the guide's own questions: one list for search engines
  const asked = [
    ...questions.map((question) => ({ q: question.q.ar, a: plainAnswer(question.a.ar) })),
    ...theme.groups
      .filter((group) => group.kind === 'faq')
      .flatMap((group) => group.sections)
      .filter((section) => section.text?.ar)
      .map((section) => ({ q: section.title.ar, a: plainAnswer(section.text?.ar ?? '') })),
  ];
  return (
    <>
      <JsonLd
        items={[
          themeGuideData(theme, profile),
          themeAppData(theme),
          breadcrumbData(trail),
          ...tutorialsOf(theme.slug).map((tutorial) => videoData(tutorial, profile, false)),
          ...promosOf(theme.slug).map((promo) => promoData(promo, profile)),
          ...(asked.length > 0 ? [faqData(asked)] : []),
        ]}
      />
      <ThemeDocs
        profile={profile}
        theme={theme}
        stores={getStores().filter((store) => store.theme === slug)}
        posts={postsForTheme(theme).map(toPostCard)}
        questions={questions}
        promos={promosOf(theme.slug)}
      />
    </>
  );
}
