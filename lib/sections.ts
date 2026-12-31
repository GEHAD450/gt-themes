import data from '@/content/sections.json';
import type { Platform } from './types';

/**
 * The parts of the site its owner shows and hides from the control panel («إظهار وإخفاء»).
 * content/sections.json holds what was switched: a part it does not name is shown.
 */
const switched = data as Record<string, boolean>;

export interface Part {
  key: string;
  name: string;
  /** What hiding it means, where that is not plain from its name. */
  note?: string;
}

/** The sections of the home page, in the order they come. The first screen and «تواصل» always stay: every door of the site leads there. */
export const HOME_PARTS: Part[] = [
  { key: 'home:trades', name: 'شريط أنواع المتاجر' },
  { key: 'home:themes', name: 'اختيار الثيم (المنصة ثم نوع المتجر)' },
  { key: 'home:stores', name: 'متاجر فعّلت ثيماتنا', note: 'متاجره تُضاف من تبويب «متاجر فعّلت الثيمات»، ولا يظهر القسم وهو بدون متاجر عملاء.' },
  { key: 'home:platforms', name: 'اختر منصة متجرك (الكتاب)', note: 'يختفي وحده لو صفحة سلة أو صفحة زد مخفية.' },
  { key: 'home:own', name: 'جرّب ألوانك' },
  { key: 'home:services', name: 'الخدمات' },
  { key: 'home:film', name: 'فيلم الشركة' },
  { key: 'home:compare', name: 'مقارنة الثيمات والأسعار' },
  { key: 'home:about', name: 'من وراء GT-THEMES' },
  { key: 'home:why', name: 'لماذا GT-THEMES' },
  { key: 'home:questions', name: 'أسئلة قبل الاختيار' },
  { key: 'home:blog', name: 'أحدث المقالات', note: 'يختفي وحده لو صفحة المدونة مخفية.' },
];

/** The pages that can leave the menu, the footer, the links and the search engines. Support and privacy always stay. */
export const PAGE_PARTS: (Part & { path: string })[] = [
  { key: 'page:services', path: '/services/', name: 'خدماتنا وأسعارها' },
  { key: 'page:salla', path: '/platform/salla/', name: 'ثيمات سلة' },
  { key: 'page:zid', path: '/platform/zid/', name: 'ثيمات زد' },
  { key: 'page:demos', path: '/demos/', name: 'متاجر تجريبية' },
  { key: 'page:tutorials', path: '/tutorials/', name: 'شروحات الفيديو', note: 'صفحة كل فيديو تبقى مفتوحة لمن معه رابطها.' },
  { key: 'page:which-theme', path: '/which-theme/', name: 'أي ثيم يناسب متجرك؟' },
  { key: 'page:blog', path: '/blog/', name: 'المدونة', note: 'المقالات نفسها تبقى مفتوحة لمن يصل إليها من جوجل.' },
  { key: 'page:about', path: '/about/', name: 'من نحن' },
];

/** The small things that stay on the screen on every page. */
export const SITE_PARTS: Part[] = [
  { key: 'site:splash', name: 'شاشة التحميل', note: 'لوجو GT يتحرك أقل من ثانية ونصف، مرة واحدة في كل زيارة.' },
  { key: 'site:top', name: 'زر الرجوع إلى أعلى', note: 'يظهر بعد النزول في الصفحة.' },
  { key: 'site:whatsapp', name: 'زر واتساب العائم' },
];

/** What a part cannot stand without. */
const NEEDS: Record<string, string[]> = { 'home:platforms': ['page:salla', 'page:zid'], 'home:blog': ['page:blog'] };

export const isOn = (key: string): boolean => switched[key] !== false && (NEEDS[key] ?? []).every(isOn);

export const platformOn = (platform: Platform): boolean => isOn(`page:${platform}`);

/** Whether an address of the site leads to something shown: a page above, or a section of the page itself («#compare»). */
export function opens(href: string): boolean {
  if (href.startsWith('#')) return isOn(`home:${href.slice(1)}`);
  const path = href.split(/[#?]/)[0];
  if (path === '/landing-pages/') return isOn('landings');
  const page = PAGE_PARTS.find((part) => part.path === path);
  return !page || isOn(page.key);
}

/** A hidden page still opens for whoever has its address, and tells search engines to leave it out. */
export const robotsOf = (key: string) => (isOn(key) ? undefined : { index: false, follow: true });
