import fs from 'node:fs';
import path from 'node:path';
import { latin, optionNames } from './latin';
import { hostOf, ltrSizesIn } from './site';
import type { Platform, Post, Profile, StoreEntry, Theme } from './types';

/**
 * The site's content, read from the `content/` folder when the site is built. Nothing is
 * fetched at run time: a change to one of these files (by hand, or from the control panel,
 * which commits to the repository) shows on the site after the next build.
 */
const CONTENT = path.join(process.cwd(), 'content');

const read = <T,>(file: string): T => ltrSizesIn(JSON.parse(fs.readFileSync(path.join(CONTENT, file), 'utf8')) as T);

export const getProfile = (): Profile => read<Profile>('profile.json');

export const getStores = (): StoreEntry[] => read<StoreEntry[]>('stores.json').filter((store) => !store.hidden);

/** A client's store as the home page shows it. */
export type ClientStore = Omit<StoreEntry, 'hidden' | 'added'> & { themeName: Theme['name']; platform: Platform; themeOpen: boolean };

/** The stores of clients, the newest first. Our own demo stores are never among them: the home page says «client stores». */
export function getClientStores(): ClientStore[] {
  const themes = getAllThemes();
  const demos = new Set(themes.flatMap(demoHosts));
  return getStores()
    .filter((store) => !demos.has(hostOf(store.url)))
    .sort((a, b) => b.added.localeCompare(a.added))
    .flatMap(({ hidden: _hidden, added: _added, ...store }) => {
      const theme = themes.find((item) => item.slug === store.theme);
      return theme ? [{ ...store, themeName: theme.name, platform: theme.platform, themeOpen: !theme.hidden }] : [];
    });
}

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

/** The names of the editors' options in English, gathered once from every theme's guide. */
let names: Map<string, string> | undefined;
const optionsInEnglish = () => (names ??= optionNames(themeFiles().map((name) => read<Theme>(`themes/${name}`))));

/** Every English text of a theme or an article, without the Arabic names it quotes from the editors. */
function inEnglish<T>(value: T): T {
  if (Array.isArray(value)) return value.map(inEnglish) as T;
  if (!value || typeof value !== 'object') return value;
  const all = Object.entries(value as Record<string, unknown>);
  if ('ar' in (value as object) && 'en' in (value as object)) {
    const clean = (text: unknown): unknown => (typeof text === 'string' ? latin(text, optionsInEnglish()) : Array.isArray(text) ? text.map(clean) : text);
    return Object.fromEntries(all.map(([key, text]) => [key, key === 'en' ? clean(text) : text])) as T;
  }
  return Object.fromEntries(all.map(([key, inner]) => [key, inEnglish(inner)])) as T;
}

/** The size of a picture's English twin: the same file under `public/en`. */
const englishOf = (file: string | undefined): [number, number] | undefined => (file ? sizeOf(`/en${file}`) : undefined);

const sized = (theme: Theme): Theme => ({
  ...theme,
  cover_size: sizeOf(theme.cover),
  cover_en: englishOf(theme.cover),
  video: theme.video && { ...theme.video, english: fs.existsSync(path.join(process.cwd(), 'public/en', theme.video.src)) },
  demos: theme.demos?.map((demo) => ({ ...demo, image_size: sizeOf(demo.image), image_en: englishOf(demo.image) })),
  groups: theme.groups.map((group) => ({
    ...group,
    sections: group.sections.map((section) => ({
      ...section,
      image_size: sizeOf(section.image),
      image_mobile_size: sizeOf(section.image_mobile),
      image_en: englishOf(section.image),
      image_mobile_en: englishOf(section.image_mobile),
    })),
  })),
});

/** The order themes are listed in, the newest first; a theme file not named here comes after, by name. */
const ORDER = ['kashta', 'darb', 'diwan', 'bustan', 'marco', 'abaq', 'fuse', 'marc', 'fuse-salla'];

/** Every theme the site shows. A hidden theme is left out; only its own page reads it, through getTheme. */
export const getThemes = (): Theme[] => getAllThemes().filter((theme) => !theme.hidden);

function themeFiles(): string[] {
  const dir = path.join(CONTENT, 'themes');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => name.endsWith('.json')) : [];
}

export function getAllThemes(): Theme[] {
  const themes = themeFiles().map((name) => sized(inEnglish(read<Theme>(`themes/${name}`))));
  const rank = (slug: string) => (ORDER.includes(slug) ? ORDER.indexOf(slug) : ORDER.length);
  return themes.sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug));
}

/** The addresses of a theme's own demo stores. */
export const demoHosts = (theme: Theme): string[] => (theme.demos ?? []).map((demo) => hostOf(demo.url)).filter(Boolean);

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
    .map((name) => inEnglish(read<Post>(`blog/${name}`)))
    .filter((post) => post.published && post.slug && post.title?.ar)
    .map((post) => ({ ...post, cover_size: sizeOf(post.cover), cover_en: englishOf(post.cover) }))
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
export type PostCard = Omit<Post, 'body'> & { /** it can be read in English too */ english: boolean };

export const toPostCard = (post: Post): PostCard => {
  const { body, ...rest } = post;
  return { ...rest, english: Boolean(body.en?.trim()) };
};
