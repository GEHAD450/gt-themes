import type { Text } from './types';

/**
 * A kind of store, and the themes that suit it: each pick is a theme (its slug) and the look of
 * that theme made for such a store (an index into its `demos`). The first pick is the one to try
 * first; a pick whose theme is not on sale yet shows as waiting for its platform.
 * What a kind "needs" names only sections the themes really have (their highlights and guides).
 */
export interface StoreKind {
  id: string;
  title: Text;
  needs: Text;
  picks: { theme: string; look: number }[];
}

const t = (ar: string, en: string): Text => ({ ar, en });

export const STORE_KINDS: StoreKind[] = [
  {
    id: 'fashion',
    title: t('أزياء نسائية وعبايات', 'Women’s fashion and abayas'),
    needs: t('مُحدِّد مقاس من جدول مقاساتك، وتسوّق الإطلالة بنقاط على الصورة، ومُنسّق إطلالة يحسب إجمالي الطقم.', 'A size finder from your own size chart, shop-the-look hotspots, and an outfit builder that totals the set.'),
    picks: [
      { theme: 'marco', look: 0 },
      { theme: 'marc', look: 0 },
    ],
  },
  {
    id: 'streetwear',
    title: t('ستريت وير وملابس رجالية', 'Streetwear and menswear'),
    needs: t('استايل فولت بالأسود والليموني، وزر «أضِف الإطلالة كاملة»، وعدّاد للعروض على البطاقات.', 'The VAULT style in black and lime, an «add the whole look» button, and offer countdowns on cards.'),
    picks: [
      { theme: 'marco', look: 1 },
      { theme: 'marc', look: 1 },
    ],
  },
  {
    id: 'perfume',
    title: t('عطور وعود وبخور', 'Perfume, oud and incense'),
    needs: t('هرم النوتات لعرض المقدمة والقلب والأساس، وبانر رئيسي بشرائح أو فيديو، وتسوّق الإطلالة.', 'A notes pyramid for top, heart and base notes, a hero of slides or video, and shop-the-look.'),
    picks: [
      { theme: 'abaq', look: 0 },
      { theme: 'marco', look: 2 },
      { theme: 'marc', look: 2 },
    ],
  },
  {
    id: 'beauty',
    title: t('تجميل وعناية بالبشرة', 'Beauty and skincare'),
    needs: t('مقارنة قبل وبعد بمؤشر يُسحب، وتسوّق الإطلالة، وتصميم نَدى الجاهز لمتاجر التجميل.', 'A before/after slider, shop-the-look, and the ready-made NADA design for beauty stores.'),
    picks: [{ theme: 'abaq', look: 1 }],
  },
  {
    id: 'furniture',
    title: t('أثاث وديكور ومتاجر كبيرة', 'Furniture, décor and large catalogues'),
    needs: t('قائمة أقسام بالصور حتى المستوى الثالث، وصور غرف تُفتح منها المنتجات، وعدّاد عرض داخل البطاقة.', 'A picture menu down to third-level categories, room pictures that open their products, and an offer countdown inside the card.'),
    picks: [{ theme: 'diwan', look: 0 }],
  },
  {
    id: 'grocery',
    title: t('بقالة وخضار وفواكه وأغذية', 'Grocery, fresh produce and food'),
    needs: t('قائمة أقسام كاملة حتى المستوى الثالث، و«كوّن سلتك» بخصم يزيد مع الأصناف، ووصفة تضيف مقاديرها للسلة، وخيارات الوزن والتقطيع.', 'A full category menu down to the third level, a build-your-basket discount that grows with each item, a recipe that adds its ingredients to the cart, and weight and cut options.'),
    picks: [{ theme: 'bustan', look: 0 }],
  },
  {
    id: 'cars',
    title: t('قطع غيار وإكسسوارات السيارات', 'Car parts and accessories'),
    needs: t('اختيار السيارة بالشركة والطراز والسنة، وعلامة «يناسب سيارتك» على القطع، وباقة صيانة بخصم، وحجز موعد تركيب.', 'Choosing the car by make, model and year, a «Fits your car» mark on parts, a service kit with a discount and fitting appointments.'),
    picks: [{ theme: 'darb', look: 0 }],
  },
  {
    id: 'camping',
    title: t('خيام وأدوات التخييم والرحلات', 'Tents, camping and trip gear'),
    needs: t('قائمة تجهيز تحسب ما تحتاجه الرحلة وتضيف الناقص للسلة، وتسوّق من صورة المخيم، ووضع نهاري وليلي للمتجر، ودليل مقاسات للخيام.', 'A packing list that works out what the trip needs and adds what is missing to the cart, shopping from a camp picture, a day and night mode for the store, and a tent size guide.'),
    picks: [{ theme: 'kashta', look: 0 }],
  },
  {
    id: 'home-fragrance',
    title: t('معطّرات المنزل والشموع', 'Home fragrance and candles'),
    needs: t('هرم النوتات، وتسوّق الإطلالة بنقاط على صورة الغرفة، وتصميم سَكَن الجاهز لمعطّرات المنزل.', 'A notes pyramid, shop-the-look hotspots on a room picture, and the ready-made SAKAN design for home fragrance.'),
    picks: [{ theme: 'abaq', look: 2 }],
  },
  {
    id: 'devices',
    title: t('كاميرات ودرونز وجوالات', 'Cameras, drones and phones'),
    needs: t('مقارنة المواصفات بين الأجهزة، ومساعد اختيار الجهاز، وبناء الباقة.', 'A side-by-side spec comparison, a device finder and a bundle builder.'),
    picks: [
      { theme: 'fuse', look: 0 },
      { theme: 'fuse-salla', look: 1 },
    ],
  },
  {
    id: 'audio',
    title: t('سماعات وصوتيات وألعاب', 'Headphones, audio and gaming'),
    needs: t('مساعد يدلّ العميل على السماعة المناسبة، وبناء الباقة قطعة قطعة، وهيرو أكورديون بالصور.', 'A finder that points customers to the right headphones, a piece-by-piece bundle builder, and an accordion hero.'),
    picks: [
      { theme: 'fuse', look: 1 },
      { theme: 'fuse-salla', look: 2 },
    ],
  },
  {
    id: 'digital',
    title: t('منتجات رقمية وبطاقات شحن', 'Digital products and top-up cards'),
    needs: t('مساعد يدلّ العميل على البطاقة المناسبة، وتصميم جاهز للأكواد والاشتراكات وبطاقات الألعاب.', 'A finder that points customers to the right card, and a ready-made design for codes, subscriptions and game cards.'),
    picks: [
      { theme: 'fuse', look: 2 },
      { theme: 'fuse-salla', look: 0 },
    ],
  },
];
