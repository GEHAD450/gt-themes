import type { Text } from './types';

/**
 * The themes' short adverts: vertical videos under a minute, on YouTube (Shorts) and the social accounts. Each plays
 * in its theme's guide (/theme/<theme>/) and is described there to search engines. An advert shows on the site from the
 * first build after `uploaded` (the moment YouTube makes it public): a private video would show an empty player.
 */
export interface Promo {
  /** The theme's slug. */
  theme: string;
  /** The YouTube video's id. */
  youtube: string;
  /** When it goes public on YouTube (an ISO time). */
  uploaded: string;
  /** Its length in seconds. */
  seconds: number;
  /** Its picture, 720×1280, under public/. */
  poster: string;
  title: Text;
  /** What search engines show under the title. */
  description: Text;
}

const t = (ar: string, en: string): Text => ({ ar, en });

export const PROMOS: Promo[] = [
  {
    theme: 'bustan',
    youtube: '8xmn-lxJ_K0',
    uploaded: '2026-12-24T16:00:00Z',
    seconds: 51,
    poster: '/videos/promo-bustan.jpg',
    title: t('تصميم متجر خضار وبقالة على زد: إعلان ثيم بستان', 'A grocery store design on Zid: the BUSTAN theme'),
    description: t(
      'ثيم بستان لمتاجر الخضار والبقالة والأغذية على زد: أقسام بالصور، و«كوّن سلتك» بخصم يكبر مع كل صنف، ووصفة تُضاف مقاديرها بضغطة، وخمسة أشكال جاهزة.',
      'BUSTAN for grocery and food stores on Zid: picture categories, a build-your-basket offer that grows with every item, recipes added in one tap, and five ready looks.',
    ),
  },
  {
    theme: 'diwan',
    youtube: 'ZanVnqZNTx8',
    uploaded: '2026-12-26T16:00:00Z',
    seconds: 42,
    poster: '/videos/promo-diwan.jpg',
    title: t('تصميم متجر أثاث على زد: إعلان ثيم ديوان', 'A furniture store design on Zid: the DIWAN theme'),
    description: t(
      'خمسة تصميمات جاهزة لمتاجر الأثاث والمتاجر الكبيرة على زد: صور غرف بنقاط تعرض القطعة وسعرها، وطبقات المنتج من الداخل، ومقارنة بين القطع، وعروض بعدّاد.',
      'Five ready designs for furniture and large stores on Zid: room pictures with points that show each piece and its price, the layers inside a product, a comparison, and timed offers.',
    ),
  },
  {
    theme: 'marco',
    youtube: '-vH8hQul6Qk',
    uploaded: '2026-12-28T16:00:00Z',
    seconds: 53,
    poster: '/videos/promo-marco.jpg',
    title: t('تصميم متجر عبايات وأزياء على زد: إعلان ثيم ماركو', 'An abaya and fashion store design on Zid: the MARCO theme'),
    description: t(
      'ثيم ماركو لمتاجر الأزياء والعبايات على زد: الإطلالة كاملة من صورة واحدة، ومحدّد المقاس، ومنسّق الإطلالات بالإجمالي، ودليل المقاسات، وثلاثة تصاميم جاهزة.',
      'MARCO for fashion and abaya stores on Zid: a whole look from one picture, a size finder, an outfit builder with its total, a size guide, and three ready designs.',
    ),
  },
  {
    theme: 'fuse',
    youtube: 'cayfD4zz4fg',
    uploaded: '2026-12-30T16:00:00Z',
    seconds: 51,
    poster: '/videos/promo-fuse.jpg',
    title: t('تصميم متجر إلكترونيات على زد: إعلان ثيم فيوز', 'An electronics store design on Zid: the FUSE theme'),
    description: t(
      'ثيم فيوز لمتاجر الإلكترونيات والأجهزة الذكية على زد: مقارنة المواصفات، وثلاثة أسئلة ترشّح الجهاز المناسب، وعدّة يكوّنها الزبون بإجماليها، وثلاثة تصاميم جاهزة.',
      'FUSE for electronics stores on Zid: a specification comparison, three questions that suggest the right device, a kit the shopper builds with its total, and three ready designs.',
    ),
  },
  {
    theme: 'abaq',
    youtube: '5-9x65BOvxQ',
    uploaded: '2027-01-01T16:00:00Z',
    seconds: 47,
    poster: '/videos/promo-abaq.jpg',
    title: t('تصميم متجر عطور على زد: إعلان ثيم عبق', 'A perfume store design on Zid: the ABAQ theme'),
    description: t(
      'ثيم عبق لمتاجر العطور والعود على زد: هرم النوتات من المقدمة إلى الأساس، ومؤشر قبل وبعد، وصورة تعرض العطر وسعره بلمسة، وثلاثة تصاميم جاهزة.',
      'ABAQ for perfume and oud stores on Zid: the scent pyramid from top to base notes, a before-and-after slider, a picture that shows each scent and its price, and three ready designs.',
    ),
  },
  {
    theme: 'darb',
    youtube: 'Acg0j9Wn790',
    uploaded: '2027-01-04T16:00:00Z',
    seconds: 48,
    poster: '/videos/promo-darb.jpg',
    title: t('تصميم متجر قطع غيار سيارات على زد: إعلان ثيم درب', 'A car parts store design on Zid: the DARB theme'),
    description: t(
      'ثيم درب لمتاجر السيارات وقطع الغيار على زد: اختيار السيارة وعرض القطع المناسبة لها، وباقة صيانة بخصم يكبر مع كل قطعة، وجدول الصيانة حسب قراءة العداد، وحجز موعد التركيب عبر واتساب، وخمسة أشكال جاهزة.',
      'DARB for car and spare parts stores on Zid: a car finder that shows the parts that fit, a service kit whose discount grows with every part, a service plan by mileage, fitting bookings over WhatsApp, and five ready looks.',
    ),
  },
  {
    theme: 'kashta',
    youtube: '7mnCTrt9I3Q',
    uploaded: '2027-01-07T16:00:00Z',
    seconds: 47,
    poster: '/videos/promo-kashta.jpg',
    title: t('تصميم متجر تخييم ورحلات على زد: إعلان ثيم كشتة', 'A camping store design on Zid: the KASHTA theme'),
    description: t(
      'ثيم كشتة لمتاجر التخييم والرحلات على زد: قائمة تجهيز حسب عدد الأشخاص والليالي، وإضافة الناقص للسلة بضغطة، والتسوّق من صورة المخيم، والتبديل بين النهار والليل، وخمسة أشكال جاهزة.',
      'KASHTA for camping and outdoor stores on Zid: a packing list by people and nights, everything missing added to the cart in one tap, shopping from the camp picture, a day and night switch, and five ready looks.',
    ),
  },
];

/** The company's own film, on the home page: every theme and the custom design service, in fifty seconds. */
export const FILM: Omit<Promo, 'theme'> = {
  youtube: 'tIbR5SgsIaw',
  uploaded: '2026-12-25T16:00:00Z',
  seconds: 50,
  poster: '/videos/gt-themes-film.jpg',
  title: t('تصميم متاجر زد: GT-THEMES في 50 ثانية', 'Zid store design: GT-THEMES in 50 seconds'),
  description: t(
    'ثيمات زد جاهزة لمتاجر الأزياء والعطور والإلكترونيات والأغذية والأثاث، وتصميم ثيم خاص بهوية المتجر وألوانه وأقسامه.',
    'Ready Zid themes for fashion, perfume, electronics, food and furniture stores, and custom themes built around a store\'s own identity, colours and sections.',
  ),
};

/** The film once it is public, when the site is built. */
export const companyFilm = (now: number = Date.now()): typeof FILM | null => (Date.parse(FILM.uploaded) <= now ? FILM : null);

/** A theme's adverts that are already public, when the site is built. */
export const promosOf = (theme: string, now: number = Date.now()): Promo[] =>
  PROMOS.filter((promo) => promo.theme === theme && Date.parse(promo.uploaded) <= now);


