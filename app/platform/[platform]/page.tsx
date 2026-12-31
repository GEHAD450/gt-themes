import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPosts, getProfile, postPlatforms, themesOf, toCard, toPostCard } from '@/lib/content';
import { PLATFORM_GUIDES } from '@/lib/guides';
import { robotsOf } from '@/lib/sections';
import { breadcrumbData, collectionData, faqData, platformSeo } from '@/lib/seo';
import { absolute, isPlatform, PLATFORMS } from '@/lib/site';
import { JsonLd } from '../../components/JsonLd';
import { PlatformView } from '../../components/PlatformView';

export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(PLATFORMS).map((platform) => ({ platform }));

export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }): Promise<Metadata> {
  const { platform } = await params;
  if (!isPlatform(platform)) return {};
  const { title, description, full } = platformSeo(platform);
  const url = absolute(`/platform/${platform}/`);
  return { title: full ? { absolute: full } : title, description, alternates: { canonical: url }, robots: robotsOf(`page:${platform}`), openGraph: { title: full || title, description, url } };
}

export default async function PlatformPage({ params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  if (!isPlatform(platform)) notFound();
  // its newest articles: the ones about this platform alone first
  const posts = getPosts()
    .filter((post) => postPlatforms(post).includes(platform))
    .sort((a, b) => postPlatforms(a).length - postPlatforms(b).length)
    .slice(0, 6);
  const { title, description } = platformSeo(platform);
  return (
    <>
      <JsonLd
        items={[
          breadcrumbData([{ name: `ثيمات ${PLATFORMS[platform].name.ar}`, path: `/platform/${platform}/` }]),
          collectionData(title, description, `/platform/${platform}/`, themesOf(platform).map((theme) => ({ name: `ثيم ${theme.name.ar}`, url: absolute(`/theme/${theme.slug}/`) }))),
          faqData(PLATFORM_GUIDES[platform].faq.map((item) => ({ q: item.q.ar, a: item.a.ar }))),
        ]}
      />
      <PlatformView profile={getProfile()} platform={platform} themes={themesOf(platform).map(toCard)} posts={posts.map(toPostCard)} />
    </>
  );
}
