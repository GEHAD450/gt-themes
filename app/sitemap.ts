import type { MetadataRoute } from 'next';
import { getPosts, getThemes } from '@/lib/content';
import { absolute } from '@/lib/site';

export const dynamic = 'force-static';

/** The list of pages given to search engines: `sitemap.xml`. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '/',
    '/platform/salla/',
    '/platform/zid/',
    '/demos/',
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
    })),
    ...getPosts().map((post) => ({ url: absolute(`/blog/${post.slug}/`), lastModified: post.date, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
