import type { Text } from './types';

/**
 * The 3D films of the site (public/film): `w-` is the wide cut for computers, `v-` the tall one for phones, each with a
 * still (.webp). They are cut from the company's own film (D:\GT-THEMES\social\tutorials\company, render.cjs).
 *
 * A theme's world: the film it is in, the second it starts at, its trade, and the colour of its ground (a theme with no
 * world yet is shown by its cover picture instead).
 */
export type Film = 'orbit' | 'worlds' | 'custom' | 'desk' | 'salla';
export type Scene = { film: Film; at: number; trade: Text; ground: string; /** a light ground wants dark letters */ light?: boolean };

const t = (ar: string, en: string): Text => ({ ar, en });

export const SCENES: Record<string, Scene> = {
  marco: { film: 'worlds', at: 0, trade: t('أزياء', 'Fashion'), ground: '#8a4f33' },
  abaq: { film: 'worlds', at: 2, trade: t('عطور', 'Perfume'), ground: '#170d22' },
  fuse: { film: 'worlds', at: 4, trade: t('إلكترونيات', 'Electronics'), ground: '#0b3f3c' },
  bustan: { film: 'worlds', at: 6, trade: t('أغذية', 'Food'), ground: '#e07f0c', light: true },
  diwan: { film: 'worlds', at: 8, trade: t('أثاث', 'Furniture'), ground: '#8a9bdc', light: true },
  darb: { film: 'worlds', at: 10, trade: t('سيارات', 'Cars'), ground: '#0c0d10' },
  kashta: { film: 'worlds', at: 12, trade: t('تخييم', 'Camping'), ground: '#121832' },
  juman: { film: 'worlds', at: 14, trade: t('جمال', 'Beauty'), ground: '#d97f99', light: true },
  marc: { film: 'salla', at: 0, trade: t('أزياء', 'Fashion'), ground: '#4a1226' },
  'fuse-salla': { film: 'salla', at: 2, trade: t('إلكترونيات', 'Electronics'), ground: '#17181c' },
};

/** The order the trades are offered in: the themes on sale first, then the ones on their way. */
export const TRADES = ['marco', 'abaq', 'fuse', 'bustan', 'diwan', 'darb', 'kashta', 'juman', 'marc', 'fuse-salla'];

/** The words of the opening slides after the first one, whose title and line come from the control panel. */
export const SLIDES: { film: Film; tab: Text; ground: string; light?: boolean; rate?: number; end?: number; title: [Text, Text]; text: Text; go: { href: string; label: Text }[] }[] = [
  {
    film: 'worlds',
    tab: t('لكل تجارة', 'Every trade'),
    ground: '#170d22',
    end: 10,
    title: [t('لكل تجارة', 'A world'), t('عالمها', 'for every trade')],
    text: t(
      'ثيمات زد جاهزة للأزياء والعطور والإلكترونيات والأغذية والأثاث، تجرّبها على متجر حيّ قبل أن تشتري.',
      'Zid themes ready for fashion, perfume, electronics, food and furniture. Try each on a live store before you buy.',
    ),
    go: [
      { href: '#themes', label: t('اختر عالمك', 'Pick yours') },
      { href: '#compare', label: t('قارن الأسعار', 'Compare prices') },
    ],
  },
  {
    film: 'custom',
    tab: t('ثيم خاص', 'Custom'),
    ground: '#d9d0ee',
    light: true,
    title: [t('ثيم خاص', 'A theme'), t('بهويتك وحدك', 'that is only yours')],
    text: t('ألوانك وخطوطك وأقسامك، في ثيم يُبنى لمتجرك ولا يشبه غيره.', 'Your colours, your type, your sections, in a theme built for your store alone.'),
    go: [
      { href: '#own', label: t('جرّب ألوانك', 'Try your colours') },
      { href: 'whatsapp:custom', label: t('اطلب ثيمك', 'Order your theme') },
    ],
  },
  {
    film: 'desk',
    tab: t('متجر جاهز', 'Store setup'),
    ground: '#3f1590',
    rate: 0.55,
    title: [t('متجرك جاهز', 'Your store'), t('لأول طلب', 'ready for its first order')],
    text: t(
      'نجهّز المتجر كاملًا من الصفر حتى الانطلاق: التصنيفات والمنتجات والصور والواجهة.',
      'We set the whole store up, from zero to launch: categories, products, pictures and the storefront.',
    ),
    go: [
      { href: '#services', label: t('خدماتنا', 'Our services') },
      { href: 'whatsapp:setup', label: t('ابدأ متجرك', 'Start your store') },
    ],
  },
];

/** What a WhatsApp button says for the visitor. */
export const ASK = {
  custom: t('مرحبًا، أريد طلب ثيم خاص لمتجري.', 'Hello, I would like a custom theme for my store.'),
  setup: t('مرحبًا، أريد تجهيز متجري من الصفر.', 'Hello, I would like my store set up from scratch.'),
};

/** The colours a visitor can paint the 3D shop with: where each one stands in the film «custom» (seconds), and its own shade. */
export const PAINTS: { name: Text; colour: string; from: number; to: number }[] = [
  { name: t('بنفسجي', 'Violet'), colour: '#6d28d9', from: 5.5, to: 5.92 },
  { name: t('أخضر', 'Green'), colour: '#0f766e', from: 3, to: 3.42 },
  { name: t('برتقالي', 'Orange'), colour: '#c2410c', from: 3.5, to: 3.92 },
  { name: t('ذهبي', 'Gold'), colour: '#8f6212', from: 4, to: 5.3 },
];
