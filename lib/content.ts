import fs from 'node:fs';
import path from 'node:path';
import { ltrSizesIn } from './site';
import type { Platform, Post, Profile, StoreEntry, Text, Theme } from './types';

/**
 * The site's content, read from the `content/` folder when the site is built. Nothing is
 * fetched at run time: a change to one of these files (by hand, or from the control panel,
 * which commits to the repository) shows on the site after the next build.
 */
const CONTENT = path.join(process.cwd(), 'content');

const read = <T,>(file: string): T => ltrSizesIn(JSON.parse(fs.readFileSync(path.join(CONTENT, file), 'utf8')) as T);

export const getProfile = (): Profile => read<Profile>('profile.json');

export const getStores = (): StoreEntry[] => read<StoreEntry[]>('stores.json');

/**
 * A WebP picture's width and height, from the first bytes of the file. The pages give them to
 * the browser so a picture's place is kept before it loads: no jump while reading, and a link
 * to a section lands on that section.
 */
function sizeOf(file: string | undefined): [number, number] | undefined {
  if (!file || !file.startsWith('/')) return undefined;
  try {
    const handle = fs.openSync(path.join(process.cwd(), 'public', file), 'r');
    const head = Buffer.alloc(32);
    fs.readSync(handle, head, 0, 32, 0);
    fs.closeSync(handle);
    if (head.toString('ascii', 0, 4) !== 'RIFF' || head.toString('ascii', 8, 12) !== 'WEBP') return undefined;
    const kind = head.toString('ascii', 12, 16);
    if (kind === 'VP8 ') return [head.readUInt16LE(26) & 0x3fff, head.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') {
      const bits = head.readUInt32LE(21);
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
    }
    if (kind === 'VP8X') return [head.readUIntLE(24, 3) + 1, head.readUIntLE(27, 3) + 1];
  } catch {
    /* a picture named in the content but not in the folder: the page simply shows none */
  }
  return undefined;
}

/**
 * English texts quote an option by the name the Arabic editor shows («شكل الهيرو»), so the
 * merchant finds it on screen. Where the guide knows the option's English name, it follows
 * the quote — «شكل الهيرو» (Hero layout) — unless the writer already explained it in brackets.
 */
function glossed(theme: Theme): Theme {
  const names = new Map<string, string>();
  for (const group of theme.groups) {
    for (const section of group.sections) {
      for (const setting of section.settings ?? []) if (setting.label_en) names.set(setting.label, setting.label_en);
    }
  }
  if (names.size === 0) return theme;
  const gloss = (line: string): string => line.replace(/«([^«»]+)»(?!\s*\()/g, (quote, label: string) => (names.has(label) ? `${quote} (${names.get(label)})` : quote));
  const english = <T extends Text | undefined>(value: T): T => (value?.en ? ({ ...value, en: gloss(value.en) } as T) : value);
  return {
    ...theme,
    groups: theme.groups.map((group) => ({
      ...group,
      sections: group.sections.map((section) => ({
        ...section,
        text: english(section.text),
        tip: english(section.tip),
        steps: section.steps?.en ? { ...section.steps, en: section.steps.en.map(gloss) } : section.steps,
        settings: section.settings?.map((setting) => ({ ...setting, note: english(setting.note) })),
        markers: section.markers?.map((marker) => ({ ...marker, text: english(marker.text) })),
      })),
    })),
  };
}

const sized = (theme: Theme): Theme => ({
  ...theme,
  cover_size: sizeOf(theme.cover),
  demos: theme.demos?.map((demo) => ({ ...demo, image_size: sizeOf(demo.image) })),
  groups: theme.groups.map((group) => ({
    ...group,
    sections: group.sections.map((section) => ({
      ...section,
      image_size: sizeOf(section.image),
      image_mobile_size: sizeOf(section.image_mobile),
    })),
  })),
});

/** The order themes are listed in, the newest first; a theme file not named here comes after, by name. */
const ORDER = ['kashta', 'darb', 'diwan', 'bustan', 'marco', 'abaq', 'fuse', 'marc', 'fuse-salla'];

/** Every theme the site shows. A hidden theme is left out; only its own page reads it, through getTheme. */
export const getThemes = (): Theme[] => getAllThemes().filter((theme) => !theme.hidden);

export function getAllThemes(): Theme[] {
  const dir = path.join(CONTENT, 'themes');
  if (!fs.existsSync(dir)) return [];
  const themes = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => sized(glossed(read<Theme>(`themes/${name}`))));
  const rank = (slug: string) => (ORDER.includes(slug) ? ORDER.indexOf(slug) : ORDER.length);
  return themes.sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug));
}

export const getTheme = (slug: string): Theme | undefined => getAllThemes().find((theme) => theme.slug === slug);

export const themesOf = (platform: Platform): Theme[] => getThemes().filter((theme) => theme.platform === platform);

/** What the video pages show of each theme: its name, and where it is bought. */
export const tutorialThemes = (): Pick<Theme, 'slug' | 'name' | 'store_url' | 'price' | 'price_was' | 'price_label'>[] =>
  getThemes().map((theme) => ({ slug: theme.slug, name: theme.name, store_url: theme.store_url, price: theme.price, price_was: theme.price_was, price_label: theme.price_label }));

/** A theme as the cards and menus need it — without its documentation and its list of updates. */
export type ThemeCard = Omit<Theme, 'groups' | 'changelog' | 'video'> & { sections: number };

export const toCard = (theme: Theme): ThemeCard => {
  const { groups, changelog: _changelog, video: _video, ...rest } = theme;
  return { ...rest, sections: groups.reduce((total, group) => total + group.sections.length, 0) };
};

/** The published articles of the blog, newest first. */
export function getPosts(): Post[] {
  const dir = path.join(CONTENT, 'blog');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => read<Post>(`blog/${name}`))
    .filter((post) => post.published && post.slug && post.title?.ar)
    .map((post) => ({ ...post, cover_size: sizeOf(post.cover) }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/**
 * A link to an article that is not out yet (or was taken down) keeps its words and loses the
 * address, so no reader lands on a missing page. The link is back by itself with the build that
 * publishes that article.
 */
const withLiveLinks = (post: Post, live: Set<string>): Post => {
  const clean = (text: string): string =>
    text.replace(/\[([^\]]+)\]\(\/blog\/([a-z0-9-]+)\/?(?:#[^)\s]*)?\)/g, (link, words: string, slug: string) => (live.has(slug) ? link : words));
  return { ...post, body: { ...post.body, ar: clean(post.body.ar), ...(post.body.en ? { en: clean(post.body.en) } : {}) } };
};

export function getPost(slug: string): Post | undefined {
  const posts = getPosts();
  const post = posts.find((item) => item.slug === slug);
  return post && withLiveLinks(post, new Set(posts.map((item) => item.slug)));
}

/** The tag that names each platform in an article's tags («سلة | Salla» counts as «سلة»). */
const PLATFORM_TAGS: Record<Platform, string> = { salla: 'سلة', zid: 'زد' };

/** The platforms an article is about, read from its tags. */
export const postPlatforms = (post: Pick<Post, 'tags'>): Platform[] => {
  const tags = (post.tags ?? []).map((tag) => tag.split('|')[0].trim());
  return (Object.keys(PLATFORM_TAGS) as Platform[]).filter((platform) => tags.includes(PLATFORM_TAGS[platform]));
};

/** The themes shown under an article: the ones it names, else its one platform's themes, else every theme. */
export function themesForPost(post: Post): Theme[] {
  const themes = getThemes();
  const named = (post.themes ?? []).map((slug) => themes.find((theme) => theme.slug === slug)).filter((theme): theme is Theme => Boolean(theme));
  if (named.length > 0) return named;
  const platforms = postPlatforms(post);
  return platforms.length === 1 ? themes.filter((theme) => theme.platform === platforms[0]) : themes;
}

/**
 * The articles shown on a theme's page, newest first within each kind: those that name the theme,
 * then those about its platform alone, then those about both platforms, then the general ones.
 * An article about the other platform only is never shown.
 */
export function postsForTheme(theme: Theme, count = 3): Post[] {
  const kind = (post: Post): number => {
    if ((post.themes ?? []).includes(theme.slug)) return 0;
    const platforms = postPlatforms(post);
    if (platforms.length === 0) return 3;
    if (!platforms.includes(theme.platform)) return -1;
    return platforms.length === 1 ? 1 : 2;
  };
  return getPosts()
    .map((post) => ({ post, kind: kind(post) }))
    .filter(({ kind }) => kind >= 0)
    .sort((a, b) => a.kind - b.kind || b.post.date.localeCompare(a.post.date))
    .slice(0, count)
    .map(({ post }) => post);
}

/** The articles to read after one: those sharing one of its platforms first, then the newest. */
export function morePosts(post: Post, count = 2): Post[] {
  const mine = postPlatforms(post);
  const apart = (other: Post) => (postPlatforms(other).some((platform) => mine.includes(platform)) ? 0 : 1);
  return getPosts()
    .filter((other) => other.slug !== post.slug)
    .sort((a, b) => apart(a) - apart(b) || b.date.localeCompare(a.date))
    .slice(0, count);
}

/** An article as the lists need it — without its text. */
export type PostCard = Omit<Post, 'body'>;

export const toPostCard = (post: Post): PostCard => {
  const { body: _body, ...rest } = post;
  return rest;
};
