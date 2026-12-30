import type { Theme } from './types';

/**
 * The names the Arabic editors of Zid and Salla show, in English: the English pages carry no Arabic letters, not even
 * inside a quote. A theme's own option names come with the theme (label_en); these are the ones no theme file names.
 */
const NAMES: Record<string, string> = {
  'قبل': 'Before',
  'سيارات المتجر': 'Store cars',
  'بطاقة المنتج': 'Product card',
  'النافذة المنبثقة': 'Pop-up window',
  'الألوان': 'Colours',
  'الخطوط': 'Fonts',
  'شريط الإعلانات': 'Announcement bar',
  'القائمة': 'Menu',
  'لون التطريز': 'Embroidery colour',
  'منتجات بتبويبات': 'Products in tabs',
  'كتالوج الإطلالات': 'Look catalogue',
  'شاشة التحميل': 'Loading screen',
  'دليل المقاسات': 'Size guide',
  'تخصيص المنتج': 'Product customization',
  'بانر القصّة (وسائط)': 'Story banner (media)',
  'القصص / الفصول': 'Stories / chapters',
  'البحث': 'Search',
  'الأسئلة الشائعة': 'FAQ',
  'متجر الثيمات': 'Theme store',
  'المتجر وقنوات البيع': 'Store and sales channels',
  'بعد': 'After',
  'خيارات المنتج': 'Product options',
  'المقاسات': 'Sizes',
  'عروض لك': 'Offers for you',
  'آخر سطر': 'Last line',
  'حسابات التواصل': 'Social accounts',
  'جديد': 'New',
  'إعدادات الهيدر (رأس الصفحة)': 'Header settings',
  'الإعدادات العامة للثيم': 'General theme settings',
  'عام': 'General',
  'إعدادات المنتجات': 'Product settings',
  'إعدادات الصفحات الداخلية': 'Inner page settings',
  'إعدادات الفوتر (أسفل الصفحة)': 'Footer settings',
  'الأزرار العائمة': 'Floating buttons',
  'علامة الفوتر': 'Footer mark',
  'الوسائط فوق النص': 'Media above the text',
  'أيقونات الهيدر': 'Header icons',
  'درج القائمة': 'Menu drawer',
  'شريط سينمائي مستمر': 'Endless cinema strip',
  'المحتوى الرئيسي': 'Main content',
  'سبوتلايت تكتيكي (FUSES)': 'Tactical spotlight (FUSES)',
  'رابط الزر الثانوي': 'Second button link',
  'طبقة خطوط سكان (scanline)': 'Scanline layer',
  'اتجاه محتوى هذه الشريحة': 'Content side of this slide',
  'أكورديون صور': 'Picture accordion',
  'سلايدشو': 'Slideshow',
  'شريط المزايا المتحرّك': 'Moving benefits strip',
  'تسوّق حسب الفئة': 'Shop by category',
  'المنتجات (بطاقة غنية)': 'Products (rich card)',
  'مقارنة الأجهزة': 'Device comparison',
  'أكمل عدّتك (باقة)': 'Complete your kit (bundle)',
  'مساعد اختيار الجهاز': 'Device finder',
  'ميديا + منتجات': 'Media + products',
  'بانر العد التنازلي': 'Countdown banner',
  'شبكة المزايا (بنتو)': 'Benefits grid (bento)',
  'شركاؤنا / الماركات': 'Partners / brands',
  'فيديو يوتيوب (ستايل FUSES)': 'YouTube video (FUSES style)',
  'المدونة (ستايل FUSES)': 'Blog (FUSES style)',
  'فاصل زخرفي': 'Decorative divider',
  'فاصل / موجة': 'Divider / wave',
  'صفحة المنتج والعرض السريع': 'Product page and quick view',
  'صف المزايا تحت زر السلة': 'Benefits row under the cart button',
  'ألوان شارات البطاقة': 'Card badge colours',
  'عدّاد العرض على بطاقات الخصم': 'Offer countdown on discount cards',
  'صورة خاصة لكل نوع صفحة': 'A picture for each page type',
  'الخلفية الثانوية (الأشرطة والأقسام المميّزة)': 'Second background (strips and featured sections)',
  'ألوان الهيدر': 'Header colours',
  'المنتجات المخفّضة': 'Discounted products',
  'تصنيف محدد': 'A chosen category',
  'المعدّل العام': 'Overall rating',
  'عدد التقييمات': 'Number of reviews',
  'استايل الثيم': 'Theme style',
  'كم ضيفًا على السُفرة؟ (حاسبة)': 'How many guests? (calculator)',
  'محتار؟ (عجلة تختار الوجبة)': 'Undecided? (a wheel picks the meal)',
  'علبتك على ذوقك (تُملأ قطعة قطعة)': 'Your own box (filled piece by piece)',
  'أصناف مختارة (شبكة أو سير يمشي)': 'Chosen dishes (grid or moving belt)',
  'عدّاد لموعد كبير (رمضان، العيد)': 'Countdown to a big day (Ramadan, Eid)',
  'الفاتورة (السلة)': 'The bill (cart)',
  'طلب المناسبات (صفحة المناسبات)': 'Event orders (events page)',
  'صفحة غير موجودة (404)': 'Page not found (404)',
};

const ARABIC = /[\u0600-\u06ff]/;

/** The option names every theme's own guide knows in both languages. */
export function optionNames(themes: Pick<Theme, 'groups'>[]): Map<string, string> {
  const names = new Map<string, string>(Object.entries(NAMES));
  for (const theme of themes) for (const group of theme.groups) for (const section of group.sections) for (const setting of section.settings ?? []) if (setting.label_en) names.set(setting.label, setting.label_en);
  return names;
}

/** An English text without Arabic letters: «شكل الهيرو» (Hero layout) becomes “Hero layout”, «شكل الهيرو» alone too. */
export function latin(line: string, names: Map<string, string>): string {
  if (!ARABIC.test(line)) return line;
  return line
    // a name with a name inside it: «زر «عروض لك» العائم» (Floating offers button)
    .replace(/«[^«»]*«[^«»]+»[^«»]*»\s*\(([^()]+)\)/g, (all, english: string) => (ARABIC.test(english) ? all : `“${english[0].toUpperCase()}${english.slice(1)}”`))
    .replace(/«([^«»]+)»\s*\(([^()]+)\)/g, (all, label: string, english: string) => (ARABIC.test(label) && !ARABIC.test(english) ? `“${english[0].toUpperCase()}${english.slice(1)}”` : all))
    .replace(/«([^«»]+)»/g, (all, label: string) => (names.has(label.trim()) ? `“${names.get(label.trim())}”` : all))
    .replace(/Arabic digits \([٠-٩]+\)/g, 'Arabic digits');
}
