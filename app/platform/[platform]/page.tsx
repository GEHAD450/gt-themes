import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfile, themesOf, toCard } from '@/lib/content';
import { breadcrumbData, platformSeo } from '@/lib/seo';
import { absolute, isPlatform, PLATFORMS } from '@/lib/site';
import { JsonLd } from '../../components/JsonLd';
import { PlatformView } from '../../components/PlatformView';

export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(PLATFORMS).map((platform) => ({ platform }));

export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }): Promise<Metadata> {
  const { platform } = await params;
  if (!isPlatform(platform)) return {};
  const { title, description } = platformSeo(platform);
  const url = absolute(`/platform/${platform}/`);
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function PlatformPage({ params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  if (!isPlatform(platform)) notFound();
  return (
    <>
      <JsonLd items={[breadcrumbData([{ name: `ثيمات ${PLATFORMS[platform].name.ar}`, path: `/platform/${platform}/` }])]} />
      <PlatformView profile={getProfile()} platform={platform} themes={themesOf(platform).map(toCard)} />
    </>
  );
}
