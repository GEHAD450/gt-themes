import type { Metadata } from 'next';
import { getPosts, getProfile, getThemes, toCard, toPostCard } from '@/lib/content';
import { HOME_FAQ } from '@/lib/guides';
import { companyFilm } from '@/lib/promos';
import { faqData, filmData, organizationData, themesListData, websiteData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { HomeView } from './components/HomeView';
import { JsonLd } from './components/JsonLd';

export const metadata: Metadata = { alternates: { canonical: absolute('/') } };

export default function HomePage() {
  const profile = getProfile();
  const film = companyFilm();
  return (
    <>
      <JsonLd items={[organizationData(profile), websiteData(profile), themesListData(getThemes()), faqData(HOME_FAQ.map((item) => ({ q: item.q.ar, a: item.a.ar }))), ...(film ? [filmData(film, profile)] : [])]} />
      <HomeView profile={profile} themes={getThemes().map(toCard)} posts={getPosts().slice(0, 3).map(toPostCard)} film={film} />
    </>
  );
}
