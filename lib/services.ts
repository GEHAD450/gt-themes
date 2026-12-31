import type { Answer } from './guides';
import type { Text } from './types';

const t = (ar: string, en: string): Text => ({ ar, en });

/** The one place the services' prices are written: the services page, the home page and the search engines' data read them from here. */
export const SETUP_FROM = 999;
export const CUSTOM_PRICE = 3500;
export const CARE_MONTHLY = 1500;
export const MANAGE_MONTHLY = 2800;

/** A service with its price, as the services page shows it. */
export interface PricedService {
  id: 'setup' | 'custom' | 'care' | 'manage';
  name: Text;
  text: Text;
  price: number;
  /** The price is where it starts, not a fixed one. */
  from?: boolean;
  /** Paid every month. */
  monthly?: boolean;
  priceNote: Text;
  points: Text[];
  /** What is written in the WhatsApp message for this service. */
  ask: Text;
}

export const PRICED: PricedService[] = [
  {
    id: 'setup',
    name: t('تجهيز متجر سلة أو زد كاملًا', 'Full Salla or Zid store setup'),
    text: t('متجرك مرتّب ومضبوط من الإعدادات حتى آخر منتج، وتستلمه جاهزًا لأول طلب.', 'Your store arranged and set, from its settings to the last product, handed over ready for its first order.'),
    price: SETUP_FROM,
    from: true,
    priceNote: t('يزيد السعر بحسب عدد المنتجات وما يحتاجه متجرك، ونرسل لك السعر النهائي قبل أن نبدأ.', 'It grows with the number of products and what your store needs. You get the final price before we start.'),
    points: [
      t('ضبط الإعدادات الأساسية والعملة والضريبة', 'Basic settings, currency and tax'),
      t('تركيب الثيم وضبط الألوان والشعار', 'Theme installed, with your colours and logo'),
      t('ترتيب الصفحة الرئيسية والقوائم والتصنيفات', 'Home page, menus and categories arranged'),
      t('إضافة المنتجات بصورها وأوصافها التي ترسلها', 'Products added with the pictures and words you send'),
      t('إعداد خيارات الشحن والدفع المتاحة لحسابك', 'The shipping and payment options open to your account'),
      t('صفحات المتجر، مثل من نحن وسياسة الاستبدال', 'Store pages, such as About us and the exchange policy'),
      t('طلب تجريبي ومراجعة على الجوال والكمبيوتر', 'A test order and a check on phone and computer'),
    ],
    ask: t('مرحباً، أريد تجهيز متجري على سلة أو زد، وأرغب في معرفة السعر لمتجري', 'Hello, I would like my Salla or Zid store set up, and the price for my store'),
  },
  {
    id: 'custom',
    name: t('ثيم خاص مع تجهيز المتجر', 'A custom theme with store setup'),
    text: t('ثيم ننفّذه لمتجرك وحده على هويتك، ومعه تجهيز المتجر كاملًا.', 'A theme we build for your store alone, on your identity, with the full store setup.'),
    price: CUSTOM_PRICE,
    priceNote: t('السعر يشمل تنفيذ الثيم وتجهيز المتجر معًا.', 'The price covers building the theme and setting up the store.'),
    points: [
      t('كل ما في خدمة تجهيز المتجر', 'Everything in the store setup service'),
      t('تصميم مهيّأ للسيو من أساسه البرمجي، ومتناسق على جميع شاشات الجوال', 'Coded for search engines from the ground up, and at ease on every phone screen'),
      t('أقسام تعدّلها من لوحة المتجر دون كود', 'Sections you edit from the store’s panel, without code'),
      t('صفحات المنتج والتصنيف والسلة بالهوية نفسها', 'Product, category and cart pages in the same identity'),
      t('عربي وإنجليزي', 'Arabic and English'),
      t('شرح لاستخدام الأقسام عند التسليم', 'A guide to the sections on delivery'),
    ],
    ask: t('مرحباً، أريد ثيمًا خاصًا لمتجري مع تجهيز المتجر', 'Hello, I would like a custom theme with my store set up'),
  },
  {
    id: 'care',
    name: t('خدمة عملاء متجرك', 'Customer service for your store'),
    text: t('نردّ على عملائك باسم متجرك، لتتفرغ أنت لنمو تجارتك.', 'We answer your customers in your store’s name, so you can focus on growing it.'),
    price: CARE_MONTHLY,
    monthly: true,
    priceNote: t('6 أيام في الأسبوع، 8 ساعات يوميًا، والمواعيد بالاتفاق معك.', '6 days a week, 8 hours a day, at times agreed with you.'),
    points: [
      t('الرد على استفسارات العملاء بسرعة واحترافية', 'Customer questions answered quickly and professionally'),
      t('متابعة الطلبات حتى تصل إلى العميل', 'Each order followed until it reaches the customer'),
      t('الرد باسم متجرك وبأسلوبه', 'Replies in your store’s name and tone'),
    ],
    ask: t('مرحباً، أريد خدمة العملاء الشهرية لمتجري', 'Hello, I would like the monthly customer service for my store'),
  },
  {
    id: 'manage',
    name: t('إدارة متجرك كاملًا', 'Your whole store, managed'),
    text: t('نتولّى تشغيل متجرك يومًا بيوم، من المنتجات حتى رسائل العملاء.', 'We run your store day to day, from its products to its customers’ messages.'),
    price: MANAGE_MONTHLY,
    monthly: true,
    priceNote: t('السعر يشمل خدمة العملاء.', 'The price includes customer service.'),
    points: [
      t('كل ما في خدمة العملاء', 'Everything in customer service'),
      t('إضافة المنتجات الجديدة وإخفاء ما نفد', 'New products added, sold-out ones hidden'),
      t('تحديث الأسعار والعروض أولًا بأول', 'Prices and offers kept up to date'),
    ],
    ask: t('مرحباً، أريد إدارة متجري كاملًا', 'Hello, I would like my whole store managed'),
  },
];

const n = (price: number) => price.toLocaleString('en-US');

/** The price lines under each service on the home page, by the service's icon. */
export const HOME_PRICES: Record<string, Text[]> = {
  launch: [t(`يبدأ من ${n(SETUP_FROM)} ريال`, `From ${n(SETUP_FROM)} SAR`)],
  custom: [t(`${n(CUSTOM_PRICE)} ريال مع تجهيز المتجر`, `${n(CUSTOM_PRICE)} SAR, store setup included`)],
  support: [
    t(`خدمة العملاء: ${n(CARE_MONTHLY)} ريال شهريًا`, `Customer service: ${n(CARE_MONTHLY)} SAR a month`),
    t(`إدارة المتجر كاملًا: ${n(MANAGE_MONTHLY)} ريال شهريًا`, `The whole store managed: ${n(MANAGE_MONTHLY)} SAR a month`),
  ],
};

/** How an order goes, in order. */
export const STEPS: { title: Text; text: Text }[] = [
  { title: t('راسلنا', 'Message us'), text: t('اكتب لنا المنصة، ونشاط متجرك، وعدد المنتجات تقريبًا.', 'Tell us the platform, what you sell and roughly how many products.') },
  { title: t('استلم السعر', 'Get the price'), text: t('نرسل لك السعر النهائي وما يشمله ومدة التنفيذ قبل أي خطوة.', 'We send the final price, what it covers and how long it takes, before anything starts.') },
  { title: t('نجهّز المتجر', 'We set it up'), text: t('ترسل الشعار والصور والأوصاف، ونبني المتجر عليها.', 'You send the logo, pictures and words, and we build the store on them.') },
  { title: t('راجع واستلم', 'Review and receive'), text: t('تراجع المتجر على جوالك، ولك تعديلان بعد التسليم.', 'You check the store on your phone, with two rounds of changes after delivery.') },
];

export const NEEDS: Text[] = [
  t('حساب المتجر على سلة أو زد', 'A store account on Salla or Zid'),
  t('الشعار وألوان العلامة إن وُجدت', 'Your logo and brand colours, if you have them'),
  t('صور المنتجات وأسعارها وأوصافها', 'Product pictures, prices and descriptions'),
  t('معلومات صفحات المتجر وسياساته', 'The facts for your store’s pages and policies'),
  t('للثيم الخاص: التصميم، أو مثال للشكل الذي تريده', 'For a custom theme: your design, or an example of the look you want'),
];

export const NOT_INCLUDED: Text[] = [
  t('اشتراك منصة سلة أو زد', 'The Salla or Zid subscription'),
  t('ثمن الثيم الجاهز إن اخترت ثيمًا مدفوعًا', 'The price of a ready-made theme, if you pick a paid one'),
  t('أعمال التصميم، مثل الشعار والبنرات', 'Design work, such as the logo and banners'),
  t('الوثائق الرسمية وتوثيق النشاط', 'Official papers and business verification'),
];

export const SERVICE_FAQ: Answer[] = [
  {
    q: t('كم تكلفة تجهيز متجر على سلة أو زد؟', 'How much does it cost to set up a Salla or Zid store?'),
    a: t(`تبدأ من ${SETUP_FROM} ريال، ويتحدد السعر النهائي بعدد المنتجات وما يحتاجه متجرك، ونرسله لك قبل أن نبدأ. اشتراك المنصة وثمن الثيم المدفوع يُدفعان لسلة أو زد مباشرة.`, `From ${SETUP_FROM} SAR. The final price depends on the number of products and what your store needs, and you get it before we start. The platform's subscription and a paid theme are paid to Salla or Zid directly.`),
    more: { href: '/blog/ecommerce-store-cost-saudi/', label: t('تكلفة المتجر الإلكتروني في السعودية', 'What an online store costs in Saudi Arabia') },
  },
  {
    q: t('ما الفرق بين الثيم الجاهز والثيم الخاص؟', 'What is the difference between a ready-made theme and a custom one?'),
    a: t('الثيم الجاهز تختاره من سوق المنصة وتضبطه على علامتك، فيكون أسرع وأقل تكلفة. الثيم الخاص ننفّذه لمتجرك وحده، بالأقسام التي تطلبها.', 'A ready-made theme is picked from the platform’s market and set to your brand: faster and cheaper. A custom theme is built for your store alone, with the sections you ask for.'),
    more: { href: '/which-theme/', label: t('أي ثيم يناسب متجرك؟', 'Which theme suits your store?') },
  },
  {
    q: t('لم أفتح متجري بعد، هل أستطيع طلب الخدمة؟', 'I have not opened my store yet. Can I still order?'),
    a: t('نعم. تفتح الحساب باسمك على سلة أو زد ليبقى المتجر ملكك، ثم نكمل التجهيز معك خطوة بخطوة.', 'Yes. You open the account in your own name on Salla or Zid, so the store stays yours, and we set it up with you step by step.'),
    more: { href: '/blog/store-setup-steps/', label: t('خطوات تجهيز المتجر بالترتيب', 'The steps of setting up a store, in order') },
  },
  {
    q: t('هل تديرون المتجر بعد إطلاقه؟', 'Do you run the store after launch?'),
    a: t(`نعم. خدمة العملاء بـ ${CARE_MONTHLY} ريال شهريًا، 6 أيام في الأسبوع و8 ساعات يوميًا، في المواعيد التي نتفق عليها معك. وإدارة المتجر كاملًا بـ ${MANAGE_MONTHLY} ريال شهريًا، وتشمل خدمة العملاء وإضافة المنتجات وتحديث الأسعار والعروض.`, `Yes. Customer service is ${CARE_MONTHLY} SAR a month, 6 days a week, 8 hours a day, at times agreed with you. Managing the whole store is ${MANAGE_MONTHLY} SAR a month, with customer service, new products, prices and offers included.`),
    more: { href: '/blog/store-management-customer-service/', label: t('إدارة المتجر وخدمة العملاء', 'Store management and customer service') },
  },
];
