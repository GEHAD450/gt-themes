import type { Metadata } from 'next';
import { getClientStores, getPosts, getProfile, getThemes, toCard, toPostCard } from '@/lib/content';
import { HOME_FAQ } from '@/lib/guides';
import { companyFilm } from '@/lib/promos';
import { isOn } from '@/lib/sections';
import { faqData, filmData, organizationData, themesListData, websiteData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { HomeView } from './components/HomeView';
import { JsonLd } from './components/JsonLd';

export const metadata: Metadata = { alternates: { canonical: absolute('/') } };

export default function HomePage() {
  const profile = getProfile();
  const film = isOn('home:film') ? companyFilm() : null;
  // the newest three, and the newest three that can be read in English: each language shows its own
  const posts = getPosts().map(toPostCard);
  const english = posts.filter((post) => post.english).slice(0, 3);
  return (
    <>
      <JsonLd items={[organizationData(profile), websiteData(profile), themesListData(getThemes()), ...(isOn('home:questions') ? [faqData(HOME_FAQ.map((item) => ({ q: item.q.ar, a: item.a.ar })))] : []), ...(film ? [filmData(film, profile)] : [])]} />
      <HomeView profile={profile} themes={getThemes().map(toCard)} posts={posts.filter((post, index) => index < 3 || english.includes(post))} film={film} stores={isOn('home:stores') ? getClientStores() : []} />
    </>
  );
}
