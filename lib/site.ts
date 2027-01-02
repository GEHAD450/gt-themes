import type { Locale, Platform, Text, Theme } from './types';

/** The folder the site is served from ("" on its own domain, "/gt-themes" on a project site). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** The site's full address, without a trailing slash: what search engines and shared links are given. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://gt-themes.com').replace(/\/+$/, '');

/** A page or a file of the site as a full address ("/blog/" → "https://…/blog/"). */
export const absolute = (path: string): string => `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

/** The theme's page in its platform's theme market, in the reader's language: where it is bought ('' when it has none). */
export const marketUrl = (theme: Pick<Theme, 'store_url'>, locale: Locale): string =>
  !theme.store_url ? '' : locale === 'ar' ? theme.store_url : theme.store_url.replace('/ar-sa/', '/en-sa/');

/** A file of the `public` folder (a picture named in the content files), with the base path. */
export const asset = (file: string | undefined | null): string => {
  if (!file) return '';
  if (/^(https?:)?\/\//.test(file) || file.startsWith('data:')) return file;
  return `${BASE_PATH}${file.startsWith('/') ? '' : '/'}${file}`;
};

/** The same picture for the reader's language: the English one lives in `public/en` under the same name, when there is one. */
export const picture = (file: string | undefined | null, locale: Locale, english?: [number, number]): string => asset(file && locale === 'en' && english ? `/en${file}` : file);

/**
 * A size such as "1440×900" inside Arabic text: the two numbers are separate runs to the
 * browser, so a right-to-left line shows them swapped — "900×1440", the wrong picture size.
 * The size is wrapped in the invisible marks that keep it one left-to-right piece.
 */
// (the pattern uses no look-behind: iPhones before iOS 16.4 cannot read one, and the page's whole script would stop)
export const ltrSizes = (text: string): string =>
  text.replace(/(\u2066?)(\d[\d.,]*\s?×\s?\d[\d.,]*)/g, (whole, marked: string, size: string) => (marked ? whole : `\u2066${size}\u2069`));

/** `ltrSizes` for every text of a content file. */
export function ltrSizesIn<T>(value: T): T {
  if (typeof value === 'string') return ltrSizes(value) as T;
  if (Array.isArray(value)) return value.map((item) => ltrSizesIn(item)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, ltrSizesIn(item)])) as T;
  return value;
}

/** The usual tags of the blog, in English. */
const TAGS_EN: Record<string, string> = {
  'سلة': 'Salla',
  'زد': 'Zid',
  'أمازون': 'Amazon',
  'الصور': 'Pictures',
  'الفيديو': 'Video',
  'السرعة': 'Speed',
  'اختيار الثيم': 'Choosing a theme',
  'تجهيز المتجر': 'Store setup',
  'الثيمات': 'Themes',
  'نصائح': 'Tips',
};

/**
 * A tag in the reader's language. A tag is written in Arabic; its English can follow a bar
 * («الدفع | Payments»), and the usual tags are known without it.
 */
export function tagText(tag: string, locale: Locale): string {
  const [ar, en] = tag.split('|').map((part) => part.trim());
  return locale === 'en' ? en || TAGS_EN[ar] || ar : ar;
}

/** The text in the reader's language, Arabic when there is no translation. */
export const pick = (text: Text | undefined | null, locale: Locale): string =>
  !text ? '' : (locale === 'en' ? text.en : text.ar) || text.ar || text.en || '';

/**
 * The two platforms. `seo`: the title and description search engines show for the platform's
 * page — keep the kinds of stores in the description in step with the platform's themes.
 */
export const PLATFORMS: Record<Platform, { name: Text; color: string; /** the colour's dark shade, for letters on a light ground */ ink: string; desc: Text; seo: { title: string; description: string; full?: string } }> = {
  salla: {
    name: { ar: 'سلة', en: 'Salla' },
    color: '#1ec08b',
    ink: '#0a5f45',
    desc: { ar: 'ثيمات سلة مع شرح كل قسم وطريقة إعداده', en: 'Salla themes, every section explained' },
    seo: {
      title: 'ثيمات سلة وقوالب جاهزة لمتجرك',
      description: 'ثيمات سلة من GT-THEMES لمتاجر الأزياء والعبايات والإلكترونيات والمنتجات الرقمية: لكل ثيم شرح مصوّر لأقسامه وطريقة إعداده.',
    },
  },
  zid: {
    name: { ar: 'زد', en: 'Zid' },
    color: '#a78bfa',
    ink: '#5b21b6',
    desc: { ar: 'ثيمات زد مع شرح كل قسم وطريقة إعداده', en: 'Zid themes, every section explained' },
    seo: {
      title: 'ثيمات زد احترافية بمعاينة حيّة',
      // the whole title in Google, without the site's «— GT-THEMES» ending: this page owns the phrase «ثيمات زد»
      full: 'ثيمات زد احترافية بمعاينة حيّة | GT-THEMES',
      description: 'ثيمات زد من GT-THEMES لكل نوع متجر: أزياء وعطور وإلكترونيات وأثاث وبقالة. جرّب كل ثيم على متجر تجريبي حقيقي قبل الشراء، بأسعار إطلاق تبدأ من 450 ريال.',
    },
  },
};

export const isPlatform = (value: string): value is Platform => value === 'salla' || value === 'zid';

/** A count with its noun as Arabic grammar wants it: «قسمان», «٤ أقسام», «٣٩ قسماً» — "39 sections" in English. */
export function countOf(count: number, locale: Locale, noun: { one: string; two: string; few: string; many: string; en: [string, string] }): string {
  if (locale === 'en') return `${count} ${count === 1 ? noun.en[0] : noun.en[1]}`;
  if (count === 1) return noun.one;
  if (count === 2) return noun.two;
  const tail = count % 100;
  return `${count} ${tail >= 3 && tail <= 10 ? noun.few : noun.many}`;
}

export const SECTIONS = { one: 'قسم واحد', two: 'قسمان', few: 'أقسام', many: 'قسماً', en: ['section', 'sections'] as [string, string] };
export const THEMES = { one: 'ثيم واحد', two: 'ثيمان', few: 'ثيمات', many: 'ثيماً', en: ['theme', 'themes'] as [string, string] };

/** «متجر تجريبي حيّ», «متجران تجريبيان حيّان», «٣ متاجر تجريبية حيّة» — "3 live demo stores" in English. */
export function liveStores(count: number, locale: Locale): string {
  if (locale === 'en') return `${count} live demo ${count === 1 ? 'store' : 'stores'}`;
  if (count === 1) return 'متجر تجريبي حيّ';
  if (count === 2) return 'متجران تجريبيان حيّان';
  const tail = count % 100;
  return `${count} ${tail >= 3 && tail <= 10 ? 'متاجر تجريبية حيّة' : 'متجراً تجريبياً حيّاً'}`;
}

/** A price in Saudi riyals as merchants read it: «977.50 ر.س», "SAR 977.50"; whole amounts without decimals. */
/** A price in running text, with its offer when there is one: «250 ر.س (عرض إطلاق بدل 690 ر.س)». */
export function offerText(theme: { price?: number; price_was?: number; price_label?: Text }, locale: Locale): string {
  if (!theme.price) return '';
  const now = priceText(theme.price, locale), label = theme.price_label ? pick(theme.price_label, locale) : '';
  if (!theme.price_was || theme.price_was <= theme.price) return label ? `${now} (${label})` : now;
  const was = priceText(theme.price_was, locale);
  return locale === 'ar' ? `${now} (${label ? label + ' ' : ''}بدل ${was})` : `${now} (${label ? label + ', ' : ''}was ${was})`;
}

export function priceText(amount: number, locale: Locale): string {
  const figure = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return locale === 'ar' ? `${figure} ر.س` : `SAR ${figure}`;
}

/** The Google Analytics 4 ID when it has the shape Google gives it ("G-…"); '' otherwise, and then no analytics loads. */
export const ga4IdOf = (id: string | undefined): string => {
  const value = (id ?? '').trim().toUpperCase();
  return /^G-[A-Z0-9]{4,20}$/.test(value) ? value : '';
};

/** The address that opens a WhatsApp chat with the number, with a first message ready. */
export const whatsappLink = (number: string, message?: string): string =>
  `https://wa.me/${number.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

/**
 * The brand's social accounts: shown as icons in the footer, and given to search engines as
 * the Organization's `sameAs` so Google ties these profiles to the brand (more trust).
 */
export const SOCIAL_LINKS: { name: string; label: string; href: string }[] = [
  { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/gt_themes' },
  { name: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@gtthemes' },
  { name: 'x', label: 'X', href: 'https://x.com/GT_THEMES' },
  { name: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@GT-THEMES' },
  { name: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/1475265932339136' },
];

/** The host of an address, "" when it is not one. */
export const hostOf = (url: string): string => {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
};

/**
 * A theme page's heading, in the shape people search for: «ثيم درب» + «لمتاجر قطع غيار السيارات على زد».
 * Taken from the page's own title; a theme whose title has another shape keeps its name alone.
 */
export const themeHeading = (theme: Theme, locale: 'ar' | 'en'): { lead: string; rest?: string } => {
  const title = (locale === 'ar' ? theme.seo?.title?.ar : theme.seo?.title?.en) ?? '';
  const name = (locale === 'ar' ? theme.name.ar : theme.name.en) ?? theme.name.ar;
  const lead = locale === 'ar' ? `ثيم ${name}` : `${name}:`;
  return title.startsWith(`${lead} `) ? { lead, rest: title.slice(lead.length + 1) } : { lead: name };
};
