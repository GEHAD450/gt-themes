import type { MetadataRoute } from 'next';
import { getPosts, getThemes } from '@/lib/content';
import { absolute } from '@/lib/site';
import { embedUrl, TUTORIALS, tutorialsOf, type Tutorial } from '@/lib/tutorials';

export const dynamic = 'force-static';

/** A video as a sitemap lists it on a page that plays it (Google's video sitemap). */
const videoEntry = (tutorial: Tutorial) => ({
  title: tutorial.title.ar,
  thumbnail_loc: absolute(tutorial.poster),
  description: tutorial.description.ar,
  player_loc: embedUrl(tutorial.youtube),
  duration: Math.round(tutorial.seconds),
  publication_date: tutorial.uploaded,
  family_friendly: 'yes' as const,
});

/** The list of pages given to search engines: `sitemap.xml`. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '/',
    '/platform/salla/',
    '/platform/zid/',
    '/demos/',
    '/tutorials/',
    '/which-theme/',
    '/blog/',
    ...getThemes().map((theme) => `/theme/${theme.slug}/`),
    '/about/',
    '/support/',
    '/privacy/',
  ];
  const quiet = ['/about/', '/support/', '/privacy/'];
  return [
    ...pages.map((page) => ({
      url: absolute(page),
      changeFrequency: quiet.includes(page) ? ('monthly' as const) : ('weekly' as const),
      priority: page === '/' ? 1 : page === '/privacy/' ? 0.3 : page === '/support/' ? 0.4 : page === '/about/' ? 0.5 : 0.8,
      // a theme's guide plays its videos too
      ...(page.startsWith('/theme/') && tutorialsOf(page.split('/')[2]).length > 0 ? { videos: tutorialsOf(page.split('/')[2]).map(videoEntry) } : {}),
    })),
    ...TUTORIALS.map((tutorial) => ({
      url: absolute(`/tutorials/${tutorial.slug}/`),
      lastModified: tutorial.uploaded,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      videos: [videoEntry(tutorial)],
    })),
    ...getPosts().map((post) => ({ url: absolute(`/blog/${post.slug}/`), lastModified: post.date, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
