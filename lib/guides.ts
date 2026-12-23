import type { Platform, Text } from './types';

/**
 * The texts that help a merchant choose, on the home page and on each platform's page. Facts about the
 * platforms are dated and come from their own pages (help.zid.sa, zid.sa, help.salla.sa, salla.com, December 2026).
 * The home page answers for «ثيمات سلة وزد» together; each platform's page answers for its own themes:
 * the same question is never answered twice in the same words.
 */
export interface Answer {
  q: Text;
  a: Text;
  /** Where to read more: a page of this site that is already public. */
  more?: { href: string; label: Text };
}

export interface PlatformGuide {
  intro: Text;
  choose: { title: Text; items: Text[] };
  price: { title: Text; paragraphs: Text[] };
  install: { title: Text; steps: Text[]; note: Text };
  faq: Answer[];
}

const t = (ar: string, en: string): Text => ({ ar, en });

export const HOME_FAQ: Answer[] = [
  {
    q: t('هل ثيمات سلة تعمل على زد؟', 'Do Salla themes work on Zid?'),
    a: t(
      'لا. كل منصة لها تقنيتها، فثيم سلة يعمل على سلة فقط، وثيم زد على زد فقط. لذلك اختر المنصة أولاً، ثم الثيم. وإن أعجبك تصميم على زد، فلماركو وفيوز نسختان لسلة: مارك وFUSES.',
      'No. Each platform has its own technology: a Salla theme runs on Salla only, a Zid theme on Zid only. So choose the platform first, then the theme. If you like a design on Zid, MARCO and FUSE have Salla versions: Marc and FUSES.',
    ),
    more: { href: '/blog/salla-or-zid/', label: t('سلة أم زد؟ مقارنة تساعدك على الاختيار', 'Salla or Zid? A comparison') },
  },
  {
    q: t('كم سعر ثيمات سلة وزد؟', 'How much do Salla and Zid themes cost?'),
    a: t(
      'يحدد كل مطوّر سعر ثيمه. ثيماتنا على زد: ماركو وفيوز وعبق بسعر 250 ر.س لكل منها، عرض إطلاق بدل 690 ر.س، وديوان وبستان ودرب وكشتة بسعر 450 ر.س لكل منها، عرض إطلاق بدل 890 ر.س. أما نسختا سلة فلم تُعرضا للبيع بعد، وسنعلن السعر حين تعتمدهما سلة.',
      'Each developer sets the price. Ours on Zid: MARCO, FUSE and Abaq at SAR 250 each, a launch offer instead of SAR 690; Diwan, Bustan, Darb and Kashta at SAR 450 each, a launch offer instead of SAR 890. The Salla versions are not on sale yet; we will announce the price once Salla approves them.',
    ),
  },
  {
    q: t('هل أستطيع تجربة الثيم قبل شرائه؟', 'Can I try a theme before buying it?'),
    a: t(
      'نعم. لكل ثيم من ثيماتنا على زد متجر تجريبي حيّ أو أكثر، تفتحه من جوالك وتتصفح فيه المنتجات والسلة كما سيفعل عميلك.',
      'Yes. Each of our Zid themes has at least one live demo store: open it on your phone and browse the products and the cart as your customer would.',
    ),
    more: { href: '/demos/', label: t('المتاجر التجريبية الحيّة', 'The live demo stores') },
  },
  {
    q: t('هل أحتاج مبرمجاً لتركيب الثيم؟', 'Do I need a developer to set the theme up?'),
    a: t(
      'لا. الأقسام والصور والألوان تُعدَّل من محرر الثيم في لوحة التحكم دون كود، ولكل قسم في ثيماتنا شرح مصوّر. وإن كنت تفضّل أن يصلك المتجر جاهزاً، فهذه خدمة تجهيز المتاجر.',
      'No. Sections, pictures and colours are edited in the theme editor of your control panel without code, and every section of our themes has an illustrated guide. If you would rather get the store ready-made, that is our store setup service.',
    ),
    more: { href: '/#services', label: t('خدماتنا', 'Our services') },
  },
  {
    q: t('ثيم جاهز أم تصميم خاص؟', 'A ready theme or a custom one?'),
    a: t(
      'الثيم الجاهز يكفي أغلب المتاجر: يبدأ أسرع وبتكلفة معروفة. ويستحق الثيم الخاص حين تحتاج طريقة عرض لا يقدمها أي ثيم، أو يكون لعلامتك أسلوب لا يشبه غيره. ونحن نقدم الاثنين، ونقول لك بصراحة أيهما يناسبك.',
      'A ready theme is enough for most stores: it starts sooner and at a known cost. A custom theme earns its price when you need a way of showing products that no theme offers, or your brand has a look of its own. We do both, and will tell you honestly which one suits you.',
    ),
  },
];

export const PLATFORM_GUIDES: Record<Platform, PlatformGuide> = {
  zid: {
    intro: t(
      'خمسة ثيمات متاحة الآن في سوق ثيمات زد، كل منها مصمم لنوع من المتاجر: ماركو للأزياء والعبايات، وعبق للعطور والتجميل ومعطّرات المنزل، وفيوز للإلكترونيات والمنتجات الرقمية، وديوان للأثاث والمتاجر كثيرة الأقسام، وبستان للبقالة والأطعمة الطازجة. ودرب لقطع غيار السيارات وكشتة للتخييم والرحلات قريبًا بعد اعتماد زد. جرّب أي ثيم على متجره التجريبي قبل الشراء.',
      'Five themes on sale now in Zid’s theme market, each made for a kind of store: MARCO for fashion and abayas, Abaq for perfume, beauty and home fragrance, FUSE for electronics and digital products, Diwan for furniture and large catalogues, Bustan for grocery and fresh food. Darb for car parts and Kashta for camping and trips are coming once Zid approves them. Try any theme on its demo store before you buy.',
    ),
    choose: {
      title: t('كيف تختار من ثيمات زد؟', 'How to choose a Zid theme'),
      items: [
        t('ابدأ بما يسأل عنه عميلك قبل الشراء: المقاس في الأزياء، والرائحة في العطور، والمواصفات في الأجهزة. الثيم المناسب فيه قسم يجيب عن هذا السؤال.', 'Start from what your customer asks before buying: the size in fashion, the scent in perfume, the specifications in devices. The right theme has a section that answers it.'),
        t('افتح المتجر التجريبي من جوالك، وجرّب صفحة منتج له خيارات كثيرة، ثم أضفه إلى السلة.', 'Open the demo store on your phone, try a product with many options, then add it to the cart.'),
        t('ابحث في بطاقة الثيم داخل السوق عن وسم «واجهة مطورة»: يعني أن الثيم مبني لواجهة زد الجديدة.', 'In the market, look for the «واجهة مطورة» badge on the theme’s card: it means the theme is built for Zid’s new storefront.'),
        t('اقرأ دليل الاستخدام قبل الدفع، لتعرف ما تغيّره بنفسك ومقاسات الصور المطلوبة.', 'Read the guide before paying, to know what you can change yourself and the picture sizes it needs.'),
      ],
    },
    price: {
      title: t('أسعار ثيمات زد', 'What Zid themes cost'),
      paragraphs: [
        t('المطوّر هو من يحدد السعر، ويظهر بالريال في بطاقة الثيم وصفحته. أسعار ثيماتنا: ماركو وفيوز وعبق 250 ر.س لكل منها، عرض إطلاق بدل 690 ر.س، وديوان وبستان ودرب وكشتة 450 ر.س لكل منها، عرض إطلاق بدل 890 ر.س.', 'The developer sets the price, shown in riyals on the theme’s card and page. Ours: MARCO, FUSE and Abaq at SAR 250 each, a launch offer instead of SAR 690; Diwan, Bustan, Darb and Kashta at SAR 450 each, a launch offer instead of SAR 890.'),
        t('والثيم منفصل عن باقتك: حسب صفحة أسعار زد في ديسمبر 2026، الوصول إلى متجر الثيمات من مزايا باقة الانطلاقة وما فوقها. وفي السوق ثيمات مجانية أيضاً إن كنت في البداية.', 'The theme is separate from your plan: according to Zid’s pricing page in December 2026, access to the theme store comes with the الانطلاقة plan and above. The market has free themes too, if you are just starting.'),
      ],
    },
    install: {
      title: t('طريقة تثبيت ثيم من سوق ثيمات زد', 'How to install a theme from Zid’s market'),
      steps: [
        t('خذ نسخة من ثيمك الحالي بزر «تصدير» في محرر الثيم.', 'Keep a copy of your current theme with the «تصدير» button in the theme editor.'),
        t('افتح «المتجر الإلكتروني» ثم «الثيمات» ثم «اكتشاف جميع الثيمات»، وابحث باسم الثيم: MARCO أو abaq أو FUSE أو ديوان أو بستان.', 'Open «المتجر الإلكتروني», then «الثيمات», then «اكتشاف جميع الثيمات», and search by the theme’s name: MARCO, abaq, FUSE, ديوان or بستان.'),
        t('اضغط «معاينة» وجرّبه، ثم «شراء الثيم».', 'Press «معاينة» to try it, then «شراء الثيم».'),
        t('جهّزه من «تخصيص» بصورك ونصوصك، واضغط «نشر».', 'Prepare it under «تخصيص» with your pictures and texts, then press «نشر».'),
        t('اضغط «تفعيل» في ساعة هادئة، وراجع متجرك من الجوال.', 'Press «تفعيل» at a quiet hour, and check your store on a phone.'),
      ],
      note: t('عملاؤك يرون ثيمك القديم حتى تضغط «تفعيل»، ويبقى القديم محفوظاً إن أردت الرجوع إليه.', 'Your customers see the old theme until you press «تفعيل», and it stays saved if you want it back.'),
    },
    faq: [
      {
        q: t('هل يمكن استرداد ثمن ثيم زد؟', 'Can I get a refund for a Zid theme?'),
        a: t('حسب شروط زد في أغسطس 2026: خلال 3 أيام من الدفع، وقبل أن تطبّق الثيم على متجرك، وتُخصم رسوم التحويل. لذلك جرّب المتجر التجريبي جيداً قبل الشراء.', 'According to Zid’s terms of August 2026: within 3 days of payment and before applying the theme to your store, with transfer fees deducted. So try the demo store well before buying.'),
        more: { href: '/demos/', label: t('جرّب الثيمات الآن', 'Try the themes now') },
      },
      {
        q: t('هل تضيع منتجاتي إذا غيّرت الثيم؟', 'Will I lose my products if I change the theme?'),
        a: t('لا. المنتجات والطلبات والعملاء في متجرك لا في الثيم. الذي تعيد ترتيبه هو الأقسام والبانرات، لأن لكل ثيم أقسامه.', 'No. Products, orders and customers belong to your store, not to the theme. What you arrange again are the sections and banners, because each theme has its own.'),
      },
      {
        q: t('ما مقاسات الصور في ثيمات زد؟', 'What picture sizes do Zid themes need?'),
        a: t('تختلف حسب المكان: بانر، وتصنيف، ومنتج. جمعناها مع طريقة القص في مقال واحد.', 'They depend on the place: banner, category, product. We gathered them in one article, with how to crop.'),
        more: { href: '/blog/zid-image-sizes/', label: t('مقاسات الصور في متجر زد', 'Picture sizes for a Zid store') },
      },
    ],
  },
  salla: {
    intro: t(
      'ثيمان لسلة بالأفكار نفسها التي تعمل بها ثيماتنا على زد: مارك للأزياء وأسلوب الحياة، وFUSES للإلكترونيات والمنتجات الرقمية. كلاهما بانتظار اعتماد سلة، ولم يُعرضا للبيع بعد.',
      'Two themes for Salla, built on the ideas our Zid themes run on: Marc for fashion and lifestyle, FUSES for electronics and digital products. Both are waiting for Salla’s approval and are not on sale yet.',
    ),
    choose: {
      title: t('كيف تختار من ثيمات سلة؟', 'How to choose a Salla theme'),
      items: [
        t('افتح «سجل تغييرات القالب» في صفحة الثيم: انتقلت ثيمات سلة إلى تقنية React في أكتوبر 2026، فالثيم الذي حُدّث بعدها له من يخدمه.', 'Open the theme’s change log: Salla themes moved to React in October 2026, so a theme updated since then is being looked after.'),
        t('جهّز نسخة تجريبية بصورك ومنتجاتك قبل أن تدفع، فهي تقول لك أكثر من أي عرض.', 'Build a trial copy with your own pictures and products before paying: it tells you more than any demo.'),
        t('اختر الثيم المصمم لنوع منتجاتك: الأزياء تحتاج المقاس والإطلالة، والأجهزة تحتاج المقارنة والمواصفات.', 'Pick a theme made for what you sell: fashion needs sizes and looks, devices need comparison and specifications.'),
        t('أرسل سؤالاً للمطوّر وانتظر الرد، فدعم ثيمات الشركاء عليهم لا على سلة.', 'Send the developer a question and wait for the answer: partner themes are supported by their makers, not by Salla.'),
      ],
    },
    price: {
      title: t('أسعار ثيمات سلة', 'What Salla themes cost'),
      paragraphs: [
        t('يدفع التاجر ثمن الثيم مرة واحدة، وتذكر صفحة متجر الثيمات في سلة أنه يشمل التحديثات وحل المشاكل. ويطلب توثيق سلة من المطورين ألا يقل الثيم المدفوع عن 250 ريالاً (ديسمبر 2026).', 'A theme is paid for once, and Salla’s theme store page says this covers updates and fixes. Salla’s documentation asks developers not to price a paid theme under SAR 250 (December 2026).'),
        t('أما مارك وFUSES فسنعلن سعريهما حين تعتمدهما سلة. وحتى ذلك الوقت تستطيع قراءة شرحهما كاملاً.', 'We will announce the prices of Marc and FUSES once Salla approves them. Until then you can read their full guides.'),
      ],
    },
    install: {
      title: t('طريقة تركيب ثيم من متجر ثيمات سلة', 'How to install a theme from Salla’s theme store'),
      steps: [
        t('افتح «المتجر وقنوات البيع» ثم «متجر الثيمات».', 'Open «المتجر وقنوات البيع», then «متجر الثيمات».'),
        t('اضغط «جربه مجاناً»، فتظهر نسخة تجريبية في «تصميم المتجر».', 'Press «جربه مجاناً»: a trial copy appears under «تصميم المتجر».'),
        t('جهّز النسخة بصورك ومنتجاتك، وافتحها من جوالك.', 'Prepare the copy with your pictures and products, and open it on your phone.'),
        t('اضغط «شراء الثيم» وأكمل الدفع.', 'Press «شراء الثيم» and pay.'),
        t('اضغط «نشر» في ساعة هادئة، ولا تحذف الثيم القديم بعد.', 'Press «نشر» at a quiet hour, and do not delete the old theme yet.'),
      ],
      note: t('التجربة متاحة في الباقات المدفوعة، حسب مركز مساعدة سلة في ديسمبر 2026.', 'Trials come with the paid plans, according to Salla’s help centre in December 2026.'),
    },
    faq: [
      {
        q: t('متى يتوفر ثيم مارك وثيم FUSES على سلة؟', 'When will Marc and FUSES be available on Salla?'),
        a: t('بعد أن تعتمدهما سلة. لا نعد بتاريخ ليس في يدنا. راسلنا على واتساب ونخبرك يوم يُعرضان.', 'Once Salla approves them. We do not promise a date that is not ours to give. Message us on WhatsApp and we will tell you the day they are out.'),
        more: { href: '/#contact', label: t('تواصل معنا', 'Contact us') },
      },
      {
        q: t('هل ثيم سلة يدعم الإنجليزية؟', 'Do Salla themes support English?'),
        a: t('ثيمانا يدعمان العربية والإنجليزية بالاتجاهين. وفي أي ثيم آخر افتح النسخة الإنجليزية من متجره التجريبي وتأكد من اتجاه الصفحة والخط.', 'Ours support Arabic and English in both directions. For any other theme, open the English version of its demo store and check the page’s direction and font.'),
        more: { href: '/blog/salla-english-store/', label: t('النسخة الإنجليزية من متجر سلة', 'An English version of your Salla store') },
      },
      {
        q: t('ما مقاسات الصور في ثيمات سلة؟', 'What picture sizes do Salla themes need?'),
        a: t('لكل مكان مقاس: البانر، والتصنيف، وصورة المنتج. جمعناها في جدول واحد مع أخطاء القص الشائعة.', 'Each place has its size: banner, category, product. We gathered them in one table with the common cropping mistakes.'),
        more: { href: '/blog/salla-image-sizes/', label: t('مقاسات صور سلة', 'Picture sizes for Salla') },
      },
    ],
  },
};
