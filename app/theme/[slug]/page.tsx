import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfile, getStores, getTheme, getThemes, postsForTheme, toPostCard } from '@/lib/content';
import { breadcrumbData, themeDescription, themeGuideData, themeTitle } from '@/lib/seo';
import { absolute, PLATFORMS } from '@/lib/site';
import { JsonLd } from '../../components/JsonLd';
import { ThemeDocs } from '../../components/ThemeDocs';

export const dynamicParams = false;

export const generateStaticParams = () => getThemes().map((theme) => ({ slug: theme.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const theme = getTheme(slug);
  if (!theme) return {};
  const title = themeTitle(theme);
  const description = themeDescription(theme);
  const url = absolute(`/theme/${theme.slug}/`);
  const images = theme.cover ? [{ url: absolute(theme.cover), width: theme.cover_size?.[0], height: theme.cover_size?.[1] }] : undefined;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images } };
}

export default async function ThemePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const theme = getTheme(slug);
  if (!theme) notFound();
  const profile = getProfile();
  const trail = [
    { name: `ثيمات ${PLATFORMS[theme.platform].name.ar}`, path: `/platform/${theme.platform}/` },
    { name: theme.name.ar, path: `/theme/${theme.slug}/` },
  ];
  return (
    <>
      <JsonLd items={[themeGuideData(theme, profile), breadcrumbData(trail)]} />
      <ThemeDocs
        profile={profile}
        theme={theme}
        stores={getStores().filter((store) => store.theme === slug)}
        posts={postsForTheme(theme).map(toPostCard)}
      />
    </>
  );
}
