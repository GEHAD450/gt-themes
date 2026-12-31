import type { Metadata } from 'next';
import { getPosts, getProfile, toPostCard } from '@/lib/content';
import { robotsOf } from '@/lib/sections';
import { breadcrumbData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { BlogIndex } from '../components/BlogViews';
import { JsonLd } from '../components/JsonLd';

const description = 'مقالات عملية لأصحاب متاجر سلة وزد: مقاسات الصور، إضافة الفيديو، اختيار الثيم، وتجهيز المتجر قبل الانطلاق.';

export const metadata: Metadata = {
  title: 'المدونة',
  description,
  alternates: { canonical: absolute('/blog/') },
  robots: robotsOf('page:blog'),
  openGraph: { title: 'مدونة GT-THEMES', description, url: absolute('/blog/') },
};

export default function BlogPage() {
  return (
    <>
      <JsonLd items={[breadcrumbData([{ name: 'المدونة', path: '/blog/' }])]} />
      <BlogIndex profile={getProfile()} posts={getPosts().map(toPostCard)} />
    </>
  );
}
