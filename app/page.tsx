import type { Metadata } from 'next';
import { getPosts, getProfile, getThemes, toCard, toPostCard } from '@/lib/content';
import { organizationData, websiteData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { HomeView } from './components/HomeView';
import { JsonLd } from './components/JsonLd';

export const metadata: Metadata = { alternates: { canonical: absolute('/') } };

export default function HomePage() {
  const profile = getProfile();
  return (
    <>
      <JsonLd items={[organizationData(profile), websiteData(profile)]} />
      <HomeView profile={profile} themes={getThemes().map(toCard)} posts={getPosts().slice(0, 3).map(toPostCard)} />
    </>
  );
}
