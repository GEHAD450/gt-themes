import type { Metadata } from 'next';
import { getPost, getPosts, getProfile, morePosts, themesForPost, toCard, toPostCard } from '@/lib/content';
import { articleData, breadcrumbData } from '@/lib/seo';
import { absolute } from '@/lib/site';
import { BlogIndex, BlogPost } from '../../components/BlogViews';
import { JsonLd } from '../../components/JsonLd';

export const dynamicParams = false;

/** A site of files needs at least one page here to be built: with no article yet, this one says so. */
const EMPTY = 'soon';

export const generateStaticParams = () => {
  const posts = getPosts();
  return posts.length > 0 ? posts.map((post) => ({ slug: post.slug })) : [{ slug: EMPTY }];
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: 'المدونة', robots: { index: false } };
  const url = absolute(`/blog/${post.slug}/`);
  const images = post.cover ? [{ url: absolute(post.cover), width: post.cover_size?.[0], height: post.cover_size?.[1] }] : undefined;
  return {
    title: post.title.ar,
    description: post.summary.ar,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: post.title.ar, description: post.summary.ar, url, publishedTime: post.date, images },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = getProfile();
  const post = getPost(slug);
  if (!post) return <BlogIndex profile={profile} posts={[]} />;

  const more = morePosts(post).map(toPostCard);
  const themes = themesForPost(post).map(toCard);
  const trail = [
    { name: 'المدونة', path: '/blog/' },
    { name: post.title.ar, path: `/blog/${post.slug}/` },
  ];

  return (
    <>
      {/* what search engines read about the article, and its place in the site */}
      <JsonLd items={[articleData(post, profile), breadcrumbData(trail)]} />
      <BlogPost profile={profile} post={post} more={more} themes={themes} />
    </>
  );
}
