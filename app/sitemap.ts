import type { MetadataRoute } from 'next';
import { getPosts, getThemes } from '@/lib/content';
import { opens } from '@/lib/sections';
import { absolute } from '@/lib/site';
import { companyFilm, promosOf } from '@/lib/promos';
import { embedUrl, TUTORIALS, tutorialsOf, type Tutorial } from '@/lib/tutorials';

export const dynamic = 'force-static';

/** A video as a sitemap lists it on a page that plays it (Google's video sitemap): a tutorial or an advert. */
const videoEntry = (tutorial: Pick<Tutorial, 'title' | 'poster' | 'description' | 'youtube' | 'seconds' | 'uploaded'>) => ({
  title: tutorial.title.ar,
  thumbnail_loc: absolute(tutorial.poster),
  description: tutorial.description.ar,
  player_loc: embedUrl(tutorial.youtube),
  duration: Math.round(tutorial.seconds),
  publication_date: tutorial.uploaded,
  family_friendly: 'yes' as const,
});

/** The list of pages given to search engines: `sitemap.xml`. */
/** The videos a page plays: a theme's guide has its tutorials and its adverts, the home page has the company's film. */
const videosOf = (page: string) => {
  const theme = page.startsWith('/theme/') ? page.split('/')[2] : '';
  const film = page === '/' ? companyFilm() : null;
  const videos = (theme ? [...tutorialsOf(theme), ...promosOf(theme)] : film ? [film] : []).map(videoEntry);
  return videos.length > 0 ? { videos } : {};
};

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '/',
    '/platform/salla/',
    '/platform/zid/',
    '/services/',
    '/landing-pages/',
    '/demos/',
    '/tutorials/',
    '/which-theme/',
    '/blog/',
    ...getThemes().map((theme) => `/theme/${theme.slug}/`),
    '/about/',
    '/support/',
    '/privacy/',
  ].filter(opens);
  const quiet = ['/about/', '/support/', '/privacy/'];
  return [
    ...pages.map((page) => ({
      url: absolute(page),
      changeFrequency: quiet.includes(page) ? ('monthly' as const) : ('weekly' as const),
      priority: page === '/' ? 1 : page === '/privacy/' ? 0.3 : page === '/support/' ? 0.4 : page === '/about/' ? 0.5 : 0.8,
      // a theme's guide plays its videos too
      ...videosOf(page),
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
