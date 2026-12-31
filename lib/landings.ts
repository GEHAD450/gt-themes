import data from '@/content/landings.json';
import type { Answer } from './guides';
import { isOn } from './sections';
import type { Text } from './types';

const t = (ar: string, en: string): Text => ({ ar, en });

/** The landing pages for Zid. Nothing on the site leads here until the owner shows them from the control panel. */
export const LANDINGS_LIVE = isOn('landings');
export const LANDING_PRICE = 250;

export interface Landing {
  id: string;
  name: Text;
  line: Text;
  /** What only this page has. */
  special: Text;
  text: Text;
  demo: string;
  /** Its page in Zid's store, once it is there. */
  store?: string;
  ground: string;
  ink: string;
  button: string;
  buttonInk: string;
}

export const ALL_LANDINGS = data as Landing[];

export const LANDINGS = ALL_LANDINGS.filter((page) => isOn(`landing:${page.id}`));

/** The words are the ones Zid's own screens use. */
export const LANDING_STEPS: { title: Text; text: Text }[] = [
  { title: t('افتح صفحات الهبوط', 'Open Landing pages'), text: t('من لوحة تحكم زد: المتجر الإلكتروني، ثم صفحات الهبوط، ثم «إنشاء».', 'In Zid’s dashboard: Online store, then Landing pages, then Create.') },
  { title: t('الإعدادات', 'Settings'), text: t('اكتب رابط الصفحة، وعنوانها ووصفها بالعربية والإنجليزية، فهما ما يظهر في نتائج البحث.', 'Write the page’s link, and its title and description in Arabic and English: that is what search results show.') },
  { title: t('المنتجات', 'Products'), text: t('اختر المنتج الذي تبيعه الصفحة. سعره وصوره وخياراته تظهر فيها تلقائيًا.', 'Choose the product the page sells. Its price, pictures and options appear by themselves.') },
  { title: t('القالب', 'Template'), text: t('اختر الصفحة التي اشتريتها، ثم أنشئ الصفحة.', 'Choose the page you bought, then create it.') },
  { title: t('تخصيص', 'Customise'), text: t('غيّر الفيديو أو الصورة، والنصوص والألوان والخط، ورتّب الأقسام أو أخفِ ما لا تحتاجه.', 'Change the video or picture, the words, colours and font; arrange the sections or hide what you do not need.') },
  { title: t('انشر الصفحة', 'Publish'), text: t('انشرها، وافتحها من جوالك، واطلب طلبًا تجريبيًا، ثم ضع رابطها في إعلانك.', 'Publish it, open it on your phone, place a test order, then put its link in your advert.') },
];

export const LANDING_POINTS: Text[] = [
  t('فيديو أو صورة في الواجهة، وتختار بينهما من الإعدادات', 'A video or a picture at the top: you choose in the settings'),
  t('الشراء من الصفحة نفسها: الخيارات والكمية وزر الشراء المباشر', 'Buying on the page itself: options, quantity and a buy now button'),
  t('شريط شراء ثابت يتبع الزائر وهو يقرأ', 'A buying bar that follows the visitor while reading'),
  t('كل نص إعداد بالعربية والإنجليزية', 'Every word is a setting, in Arabic and English'),
  t('مهيأة لشاشة الجوال قبل الكمبيوتر', 'Made for the phone’s screen first'),
  t('تعمل بجانب أي ثيم في متجرك دون أن تغيّره', 'Works beside any theme in your store without changing it'),
];

export const LANDING_FAQ: Answer[] = [
  { q: t('ما الفرق بين صفحة الهبوط وصفحة المنتج؟', 'What is the difference from a product page?'), a: t('صفحة المنتج تعرض المنتج داخل متجرك مع القوائم وبقية المنتجات. صفحة الهبوط صفحة مستقلة لمنتج واحد، لا يخرج الزائر منها إلى شيء آخر، ولذلك تناسب روابط الإعلانات.', 'A product page shows the product inside your store, with menus and other products. A landing page stands alone for one product, with nothing else to wander to, so it suits advert links.') },
  { q: t('هل تغيّر الصفحة شكل متجري؟', 'Does it change how my store looks?'), a: t('لا. الثيم المستخدم في متجرك يبقى كما هو، وللصفحة رابط مستقل بها.', 'No. Your store’s theme stays as it is, and the page has a link of its own.') },
  { q: t('هل أستخدمها لأكثر من منتج؟', 'Can I use it for more than one product?'), a: t('نعم، تنشئ من القالب نفسه صفحة لكل منتج، ولكل صفحة نصوصها وصورها.', 'Yes. You create a page for each product from the same template, each with its own words and pictures.') },
  { q: t('هل يلزمني فيديو؟', 'Do I need a video?'), a: t('لا. إذا لم ترفع فيديو تظهر الصورة وحدها. ومن الأفضل أن يكون الفيديو قصيرًا وصامتًا وخفيفًا.', 'No. Without a video the picture shows on its own. A short, silent, light video works best.') },
  { q: t('هل تعمل على سلة؟', 'Does it work on Salla?'), a: t('هذه الصفحات لمتاجر زد فقط.', 'These pages are for Zid stores only.') },
];

export const LANDING_CUSTOM = {
  title: t('صفحة هبوط خاصة بمنتجك', 'A landing page for your product alone'),
  text: t('ننفّذ لمنتجك صفحة خاصة على زد بهويتك ونصوصك وصورك، وتستلمها منشورة وجاهزة لرابط الإعلان.', 'We build a page on Zid for your product, with your identity, words and pictures, and hand it over published and ready for your advert’s link.'),
  points: [
    t('أقسام مبنية على ما يسأل عنه مشتري منتجك', 'Sections built around what your buyer asks'),
    t('فيديو أو صور ترسلها في الواجهة', 'Your video or pictures at the top'),
    t('طلب تجريبي ومراجعة على الجوال والكمبيوتر', 'A test order and a check on phone and computer'),
  ],
  note: t('أرسل رابط المنتج، ونرسل لك السعر والمدة قبل أن نبدأ.', 'Send the product’s link, and we send the price and the time before we begin.'),
  ask: t('مرحباً، أريد صفحة هبوط خاصة لمنتج في متجري على زد', 'Hello, I would like a landing page of its own for a product in my Zid store'),
};
