export type Locale = 'ar' | 'en';
export type Platform = 'salla' | 'zid';

/** A text in Arabic, with English where there is one (the site falls back to Arabic). */
export interface Text {
  ar: string;
  en?: string;
}

/** A service offered to merchants: a card on the home page. */
export interface Service {
  /** A name from the icon list (`lib/icons.ts`). */
  icon: string;
  title: Text;
  text: Text;
  /** Short lines under the text: what the service covers. */
  points?: Text[];
  /** Small labels on the card: the platforms the service is for. */
  tags?: Text[];
}

/** One reason to choose GT-THEMES: a small card on the home page. */
export interface Feature {
  icon: string;
  title: Text;
  text: Text;
}

/** When support answers: days of the week (0 = Sunday … 6 = Saturday) and hours on a 24-hour clock, in a time zone. */
export interface WorkHours {
  days: number[];
  from: number;
  to: number;
  /** An IANA name: "Africa/Cairo", "Asia/Riyadh". */
  timezone: string;
}

export interface Profile {
  brand: string;
  name: Text;
  role: Text;
  hero_title: Text;
  hero_subtitle: Text;
  /** The opening line about the developer. Words between two pairs of stars (**like this**) stand out. */
  bio: Text;
  /** Short lines under the opening line. */
  bio_points?: Text[];
  services?: Service[];
  features?: Feature[];
  hours?: WorkHours;
  experience: Text[];
  stats: { value: number; label: Text }[];
  skills: string[];
  email: string;
  /** the addresses the contact section names for buying and for help; empty = not shown */
  email_sales?: string;
  email_support?: string;
  phone: string;
  /** Digits only, with the country code: the number WhatsApp opens. */
  whatsapp: string;
  whatsapp_message: Text;
  /** The code Google Search Console gives to prove the site is the owner's (the `content` of its meta tag). */
  google_verification?: string;
  /** Bing Webmaster Tools' code for the msvalidate.01 meta tag */
  bing_verification?: string;
  /**
   * The Google Analytics 4 measurement ID ("G-…"). Without it the site loads no analytics and sets
   * no cookies; with it, the privacy page says so.
   */
  ga4_id?: string;
}

/** An arrow on a section's picture: where it points (percent of the picture) and what it says. */
export interface Marker {
  x: number;
  y: number;
  text: Text;
}

/** One documented part of a theme: a picture, what it is for, how to set it up. */
export interface DocSection {
  id: string;
  title: Text;
  image?: string;
  image_mobile?: string;
  /** Width and height of the pictures, read from the files when the site is built. */
  image_size?: [number, number];
  image_mobile_size?: [number, number];
  /** The size of the picture's English twin (public/en), when there is one. */
  image_en?: [number, number];
  image_mobile_en?: [number, number];
  /** Numbered arrows over the desktop picture, each with a line of explanation. */
  markers?: Marker[];
  text?: Text;
  steps?: { ar: string[]; en?: string[] };
  /** `label`: the option's name as the Arabic editor shows it; `label_en`: its name in English. */
  settings?: { label: string; label_en?: string; note?: Text }[];
  tip?: Text;
}

export interface DocGroup {
  id: string;
  title: Text;
  /** "faq": the group is a list of questions and answers, shown folded and without pictures. */
  kind?: 'faq';
  sections: DocSection[];
}

/** A look of the theme, or a demo store running it: its name, its picture, and its live address once it has one. */
export interface ThemeDemo {
  label: Text;
  /** The live preview's address; empty while it is not public. */
  url: string;
  /** A few words shown instead of the preview button while there is no address ("applied from the theme settings"). */
  note?: Text;
  image?: string;
  image_size?: [number, number];
  image_en?: [number, number];
}

/**
 * What a search engine shows for the theme's page: a title in the words merchants search with
 * («ثيم … لمتاجر … على زد») and one or two sentences. Optional: without it the page uses the
 * theme's name, tagline and summary.
 */
export interface ThemeSeo {
  title?: Text;
  description?: Text;
}

export interface Theme {
  slug: string;
  /**
   * A theme that waits for the owner's word: its page opens by its address only (the guide link of its Zid listing),
   * it is in no list, menu, sitemap or llms.txt, and search engines are told not to index it.
   */
  hidden?: boolean;
  platform: Platform;
  name: Text;
  tagline?: Text;
  summary?: Text;
  seo?: ThemeSeo;
  /**
   * The theme's page in the platform's theme market, where merchants buy it — Zid:
   * `https://themes.zid.sa/ar-sa/theme/<the listing's id>`. Gives the theme page its «اشترِ الثيم» buttons.
   */
  store_url?: string;
  /** The price on the platform's theme market, in Saudi riyals, as the theme's listing shows it. */
  price?: number;
  /** The price before an offer, shown struck through next to `price` (only when higher). */
  price_was?: number;
  /** A short word beside an offer price, such as «عرض إطلاق» / "Launch offer". */
  price_label?: Text;
  cover?: string;
  cover_size?: [number, number];
  /** The size of the cover's English twin (public/en), when there is one. */
  cover_en?: [number, number];
  demos?: ThemeDemo[];
  /** A short recording of one demo store on a phone. */
  video?: ThemeVideo;
  highlights?: Text[];
  /** The updates merchants received, newest first. */
  changelog?: ThemeUpdate[];
  groups: DocGroup[];
}

/** A short phone recording of a live demo store: its home page, then one product page. */
export interface ThemeVideo {
  /** its twin under public/en exists: the store's English side */
  english?: boolean;
  /** The mp4 under /docs/<slug>/ */
  src: string;
  /** Its first frame, shown until it plays */
  poster: string;
  /** Width and height in pixels */
  size: [number, number];
  /** The demo store it records: its place in `demos` */
  demo: number;
  /** Length in seconds */
  seconds: number;
}

/** One update of a theme as it reached the theme market: the day, the version when it is known, and what changed. */
export interface ThemeUpdate {
  /** YYYY-MM-DD */
  date: string;
  version?: string;
  notes: Text[];
}

/** A store that runs one of the themes — managed from the control panel. */
export interface StoreEntry {
  id: string;
  name: string;
  url: string;
  /** The theme's slug. */
  theme: string;
  note?: string;
  /** A picture of the store, uploaded from the control panel. */
  image?: string;
  /** Kept in the panel's list, shown nowhere on the site. */
  hidden?: boolean;
  added: string;
}

/** A blog article: a file in `content/blog/`, written from the control panel. */
export interface Post {
  /** The article's name in its address: lowercase latin letters, digits and dashes. */
  slug: string;
  title: Text;
  /** Two sentences: shown on the blog page and to search engines. */
  summary: Text;
  /** A wide picture (1200×630), also used when the article is shared. */
  cover?: string;
  cover_size?: [number, number];
  /** The size of the cover's English twin (public/en), when there is one. */
  cover_en?: [number, number];
  /** The day it was published: YYYY-MM-DD. */
  date: string;
  tags?: string[];
  /**
   * The themes the article is about (their slugs), shown under it with their guide and buy buttons,
   * and its card on those themes' pages. Without it the article goes with its platform's themes,
   * from its tags «سلة» / «زد».
   */
  themes?: string[];
  /** The article itself, in the simple marks `Prose` understands (## heading, - list, **bold**, [link](address), ![picture](address)). */
  body: Text;
  /** A draft (false) stays out of the site. */
  published: boolean;
}

/** What a library article is about: a platform, one of the services, or selling online in general. */
export type LibraryKind = 'zid' | 'salla' | 'both' | 'setup' | 'manage' | 'service' | 'commerce' | 'season';

/** planned: being written, or waiting for its pictures · ready: written, waiting for its day · scheduled: goes out at `at` · published: on the site. */
export type LibraryStatus = 'planned' | 'ready' | 'scheduled' | 'published';

/** One article of the year's plan, as `content/library/index.json.gz` lists it. */
export interface LibraryEntry {
  slug: string;
  title: string;
  /** The words merchants type into Google that the article answers. */
  phrase: string;
  kind: LibraryKind;
  /** The day the plan suggests: YYYY-MM-DD. */
  suggested: string;
  /** Why that day matters (a season ahead), when it does. */
  note?: string;
  status: LibraryStatus;
  /** When a scheduled article goes out: an ISO time. */
  at?: string;
  /** The day it went out: YYYY-MM-DD. */
  published?: string;
  /** Its length in words, once written. */
  words?: number;
}

/**
 * The articles library: written ahead, kept in the repository out of the site (and compressed, so
 * the text is not readable there) until the owner publishes each one or its scheduled time comes.
 */
export interface Library {
  entries: LibraryEntry[];
}
