import type { Answer } from './guides';
import type { Platform, Text } from './types';

/**
 * The tutorial videos. Each one is on YouTube (the channel @GT-THEMES), has a page of its own on the site
 * (/tutorials/<slug>/: the player, the chapters and the steps in writing) and plays inside its theme's guide
 * (/theme/<theme>/). Titles and descriptions open with the words merchants search with
 * («طريقة تركيب وتثبيت ثيم … على متجر زد»), in plain Arabic, never stuffed.
 *
 * A new video: its YouTube id, the time it went public, its length, its chapters (the `chapters` of the
 * video's definition in the studio, the same times as its YouTube description) and a 1280×720 picture
 * in public/videos/<slug>.jpg. A video scheduled on YouTube can be added before its time: the site shows it with the
 * first build after `uploaded`.
 */
export interface TutorialChapter {
  /** Where it starts, in seconds from the beginning. */
  at: number;
  title: Text;
  /** What the chapter shows, in one or two sentences: the page's written guide. */
  text: Text;
}

export interface Tutorial {
  slug: string;
  /** The theme it explains: its slug. */
  theme: string;
  platform: Platform;
  /** The YouTube video's id. */
  youtube: string;
  /** When it went public on YouTube (an ISO time). */
  uploaded: string;
  /** Its length in seconds. */
  seconds: number;
  /** Its picture, 1280×720, under public/. */
  poster: string;
  title: Text;
  /** One line under the title. */
  lead: Text;
  /** What search engines show under the title: about 150 letters. */
  description: Text;
  chapters: TutorialChapter[];
}

const t = (ar: string, en: string): Text => ({ ar, en });

/** Every tutorial, the ones whose time on YouTube has not come yet too. */
const ALL: Tutorial[] = [
  {
    slug: 'marco-zid',
    theme: 'marco',
    platform: 'zid',
    youtube: 'oi4-PR0htv8',
    uploaded: '2026-12-17T15:27:58Z',
    seconds: 322,
    poster: '/videos/marco-zid.jpg',
    title: t('طريقة تركيب وتثبيت ثيم ماركو على متجر زد', 'How to install and set up the MARCO theme on a Zid store'),
    lead: t(
      'شرح بالفيديو خطوة بخطوة وبلا برمجة: تفعيل الثيم، والألوان والخطوط، وأقسام الصفحة الرئيسية، وصفحة المنتج، حتى نشر متجرك.',
      'A step-by-step video, no code needed: activating the theme, colours and fonts, the home page sections and the product page, all the way to publishing your store.',
    ),
    description: t(
      'فيديو يشرح طريقة تركيب وتثبيت ثيم ماركو على متجر زد خطوة بخطوة: تفعيل الثيم، والألوان والخطوط، وترتيب الأقسام، وصفحة المنتج ودليل المقاسات، ثم النشر.',
      'A video on installing and setting up the MARCO theme on a Zid store, step by step: activating it, colours and fonts, arranging sections, the product page and size guide, then publishing.',
    ),
    chapters: [
      {
        at: 0,
        title: t('المقدمة', 'Introduction'),
        text: t(
          'ما يغطيه الفيديو: تفعيل الثيم، والشكل والألوان، وأقسام الصفحة الرئيسية، وصفحة المنتج، حتى نشر متجرك.',
          'What the video covers: activating the theme, its looks and colours, the home page sections and the product page, up to publishing your store.',
        ),
      },
      {
        at: 17,
        title: t('طريقة تركيب الثيم وتفعيله في زد', 'Installing and activating the theme on Zid'),
        text: t(
          'بعد شراء الثيم افتح لوحة تحكم زد، ثم «المتجر الإلكتروني» ثم «الثيمات»، وستجد ماركو تحت الثيمات المثبّتة. اضغط النقاط الثلاث واختر «تفعيل»، ثم «تخصيص» ليفتح المحرّر.',
          'After buying the theme, open Zid’s control panel, then “Online store” and “Themes”: MARCO is under the installed themes. Press the three dots, choose “Activate”, then “Customize” to open the editor.',
        ),
      },
      {
        at: 38,
        title: t('محرّر الثيمات في زد', 'Zid’s theme editor'),
        text: t(
          'على اليمين أقسام الصفحة، وعلى اليسار متجرك كما يراه العميل. ومن الشريط العلوي تختار لغة المتجر وتعاين نسخة الجوال.',
          'The page’s sections are on the right and your store as customers see it on the left. The top bar switches the store’s language and shows the phone version.',
        ),
      },
      {
        at: 52,
        title: t('تخصيص الشكل والألوان والخطوط', 'Looks, colours and fonts'),
        text: t(
          'من أيقونة الإعدادات اختر أحد الأشكال الثلاثة: ماركو الفاتح، أو واحة بالأخضر والذهبي، أو الداكن بلمسة النيون، أو فعّل ألوانك الخاصة للخلفية والنص والأزرار، وخطوطك للعناوين والنص بالعربية والإنجليزية. وتحتها عرض الصفحة واستدارة الزوايا وزر واتساب العائم ووصف المتجر لمحركات البحث.',
          'From the settings icon pick one of three looks (light MARCO, Oasis in green and gold, or dark with a touch of neon) or turn on your own colours for the background, text and buttons, and your own heading and body fonts in Arabic and English. Below them: page width, corner rounding, a floating WhatsApp button and the store’s description for search engines.',
        ),
      },
      {
        at: 109,
        title: t('أعلى الصفحة: الرأس والشعار وشريط الإعلانات', 'The top of the page: header, logo and announcement bar'),
        text: t(
          'ارفع شعارك للعربية والإنجليزية وللكمبيوتر والجوال، واختر شكل قائمة التصنيفات: كبيرة بالصور أو بسيطة، وثبّت الرأس أعلى الصفحة إن أردت، واكتب رسائل شريط الإعلانات القصيرة مثل الشحن المجاني.',
          'Upload your logo for Arabic and English, desktop and phone; choose the category menu, large with pictures or simple; keep the header fixed if you like; and write the announcement bar’s short messages, such as free shipping.',
        ),
      },
      {
        at: 147,
        title: t('ترتيب أقسام الصفحة الرئيسية وإضافتها وتعديلها', 'Arranging, adding and editing the home page sections'),
        text: t(
          'اسحب القسم من النقاط بجانبه لتغيير مكانه، ومن النقاط الثلاث أخفِه أو كرّره أو احذفه أو انسخه للإنجليزية. أضف قسماً جديداً من «إضافة قسم»، وعدّل أي قسم بالقلم. ولكل لغة محتوى صفحة رئيسية مستقل.',
          'Drag a section by its handle to move it; from its three dots hide, duplicate, delete or copy it to English. Add a section with “Add section” and edit any section with its pencil. Each language has its own home page content.',
        ),
      },
      {
        at: 190,
        title: t('أقسام ماركو المميزة: تسوّق الإطلالة ومنسّق الإطلالة ومحدّد المقاس', 'MARCO’s own sections: shop the look, the look builder and the size finder'),
        text: t(
          'الهيرو بثلاثة أشكال، وتسوّق الإطلالة بنقاط مرقّمة على الصورة، ومنسّق الإطلالة، وكتالوج الإطلالات، ومحدّد المقاس من جدولك بلا تطبيق خارجي، ومعها المنتجات بتبويبات وآراء العملاء والعدّ التنازلي والأسئلة الشائعة.',
          'A hero in three styles, shop the look with numbered spots on the picture, the look builder, the lookbook and a size finder from your own chart with no outside app; plus tabbed products, reviews, a countdown and questions.',
        ),
      },
      {
        at: 252,
        title: t('صفحة المنتج ودليل المقاسات', 'The product page and size guide'),
        text: t(
          'صور كبيرة تُكبَّر عند مرور الماوس، واختيار اللون والمقاس، وأيقونات المزايا تحت زر السلة، وزر دليل المقاسات، وشريط شراء ثابت أسفل الشاشة، وكلها من إعدادات الثيم.',
          'Large pictures that zoom on hover, colour and size choices, benefit icons under the cart button, a size guide button and a sticky buy bar, all set from the theme settings.',
        ),
      },
      {
        at: 289,
        title: t('أسفل الصفحة ونشر التعديلات', 'The footer and publishing'),
        text: t(
          'ارفع شعار أسفل الصفحة، واكتب نبذة متجرك، وأضف مجموعات الروابط وحساباتك في مواقع التواصل، ثم عاين المتجر على الجوال واضغط «نشر» لتظهر التعديلات لعملائك.',
          'Upload the footer logo, write about your store, add link groups and your social accounts, then preview the store on a phone and press “Publish” so your customers see the changes.',
        ),
      },
    ],
  },
  {
    slug: 'abaq-zid',
    theme: 'abaq',
    platform: 'zid',
    youtube: '7bhTUeP8JvM',
    uploaded: '2026-12-17T18:31:47Z',
    seconds: 311,
    poster: '/videos/abaq-zid.jpg',
    title: t('طريقة تركيب وتثبيت ثيم عبق على متجر زد', 'How to install and set up the Abaq theme on a Zid store'),
    lead: t(
      'شرح بالفيديو خطوة بخطوة وبلا برمجة لثيم عبق لمتاجر العطور: تفعيل الثيم، والتصميمات والألوان والخطوط، وأقسام الصفحة الرئيسية مثل هرم النوتات، وصفحة المنتج، حتى نشر متجرك.',
      'A step-by-step video for the Abaq perfume theme, no code needed: activating it, its looks, colours and fonts, home page sections such as the notes pyramid, and the product page, all the way to publishing your store.',
    ),
    description: t(
      'فيديو يشرح طريقة تركيب وتثبيت ثيم عبق على متجر زد خطوة بخطوة: تفعيل الثيم، والتصميمات والألوان والخطوط، وترتيب الأقسام، وهرم النوتات، وصفحة المنتج، ثم النشر.',
      'A video on installing and setting up the Abaq theme on a Zid store, step by step: activating it, looks, colours and fonts, arranging sections, the notes pyramid, the product page, then publishing.',
    ),
    chapters: [
      {
        at: 0,
        title: t('المقدمة', 'Introduction'),
        text: t(
          'ما يغطيه الفيديو: تفعيل الثيم، والألوان والخطوط، وأقسام الصفحة الرئيسية، وصفحة المنتج، حتى نشر متجر العطور.',
          'What the video covers: activating the theme, colours and fonts, the home page sections and the product page, up to publishing your perfume store.',
        ),
      },
      {
        at: 18,
        title: t('طريقة تركيب الثيم وتفعيله في زد', 'Installing and activating the theme on Zid'),
        text: t(
          'بعد شراء الثيم افتح لوحة تحكم زد، ثم «المتجر الإلكتروني» ثم «الثيمات»، وستجد عبق تحت الثيمات المثبّتة. اضغط النقاط الثلاث واختر «تفعيل»، ثم «تخصيص» ليفتح المحرّر.',
          'After buying the theme, open Zid’s control panel, then “Online store” and “Themes”: Abaq is under the installed themes. Press the three dots, choose “Activate”, then “Customize” to open the editor.',
        ),
      },
      {
        at: 39,
        title: t('محرّر الثيمات في زد', 'Zid’s theme editor'),
        text: t(
          'على اليمين أقسام الصفحة، وعلى اليسار متجرك كما يراه العميل. ومن الشريط العلوي تختار لغة المتجر وتعاين نسخة الجوال.',
          'The page’s sections are on the right and your store as customers see it on the left. The top bar switches the store’s language and shows the phone version.',
        ),
      },
      {
        at: 53,
        title: t('التصميمات الجاهزة والألوان والخطوط', 'Ready looks, colours and fonts'),
        text: t(
          'يأتي عبق بثلاثة تصميمات جاهزة تراها حيّة في المتاجر التجريبية: عبق للعطور والعود، وندى للتجميل والعناية، وسكن لمعطّرات المنزل والشموع. ومن أيقونة الإعدادات تغيّر اللون الأساسي وخلفية الصفحة ولون النص، ونوع الخط، وصورة ترويسة الصفحات الداخلية، وخلفية الصفحة الرئيسية، وتفعّل زر واتساب وزر العودة لأعلى الصفحة.',
          'Abaq comes with three ready looks you can see live on the demo stores: Abaq for perfume and oud, Nada for beauty and care, Sakan for home fragrance and candles. From the settings icon you change the main colour, page background and text colour, the font, the inner pages’ header picture and the home page background, and turn on the WhatsApp and back-to-top buttons.',
        ),
      },
      {
        at: 112,
        title: t('أعلى الصفحة: الرأس والشعار وشريط الإعلانات', 'The top of the page: header, logo and announcement bar'),
        text: t(
          'ارفع شعارك للعربية والإنجليزية وللكمبيوتر والجوال، واختر شكل قائمة التصنيفات: كبيرة بالصور أو بسيطة، وثبّت الرأس أعلى الصفحة إن أردت، واكتب رسائل شريط الإعلانات القصيرة مثل الشحن المجاني.',
          'Upload your logo for Arabic and English, desktop and phone; choose the category menu, large with pictures or simple; keep the header fixed if you like; and write the announcement bar’s short messages, such as free shipping.',
        ),
      },
      {
        at: 150,
        title: t('ترتيب أقسام الصفحة الرئيسية وإضافتها وتعديلها', 'Arranging, adding and editing the home page sections'),
        text: t(
          'اسحب القسم من النقاط بجانبه لتغيير مكانه، ومن النقاط الثلاث أخفِه أو كرّره أو احذفه أو انسخه للإنجليزية. أضف قسماً جديداً من «إضافة قسم» واختر من أقسام عبق، وعدّل أي قسم بالقلم. ولكل لغة محتوى صفحة رئيسية مستقل.',
          'Drag a section by its handle to move it; from its three dots hide, duplicate, delete or copy it to English. Add a section with “Add section” and pick one of Abaq’s, and edit any section with its pencil. Each language has its own home page content.',
        ),
      },
      {
        at: 192,
        title: t('أقسام عبق المميزة: هرم النوتات وتسوّق الإطلالة وقبل وبعد', 'Abaq’s own sections: the notes pyramid, shop the look and before and after'),
        text: t(
          'البانر الرئيسي صورة أو شرائح أو فيديو بأربعة أنماط انتقال أجملها المشربية، وهرم النوتات بطبقات العطر الثلاث: المقدمة والقلب والأساس، وتسوّق الإطلالة بنقاط تفتح المنتج بسعره، وقبل وبعد بمؤشر يسحبه العميل، والعدّ التنازلي لعرضك المحدود، ومعها التصنيفات بصورها والمنتجات بالفلاتر وآراء العملاء وشبكة المزايا والأسئلة الشائعة.',
          'A hero banner of a picture, slides or a video with four transitions (the mashrabiya one is the finest), the notes pyramid with the perfume’s top, heart and base notes, shop the look with spots that open a product and its price, before and after with a handle the customer drags, and a countdown for your limited offer; plus categories with pictures, products with filters, reviews, a benefits grid and questions.',
        ),
      },
      {
        at: 249,
        title: t('صفحة المنتج وصفحة التصنيف', 'The product page and the category page'),
        text: t(
          'صورة الترويسة، ومعرض الصور، والأحجام والكمية، وصف الضمانات تحت زر السلة. وفي صفحة التصنيف ترويسة بصورة، وترتيب للمنتجات، ونسبة الخصم على كل منتج. وكلها من إعدادات الثيم: بطاقة المنتج، وصفحة المنتج، وعدّاد العروض.',
          'A header picture, the gallery, sizes and quantity, and a row of guarantees under the cart button. The category page has a header picture, sorting and the discount on every product. All of it is set from the theme settings: the product card, the product page and the offers countdown.',
        ),
      },
      {
        at: 277,
        title: t('أسفل الصفحة ونشر التعديلات', 'The footer and publishing'),
        text: t(
          'ألوان أسفل الصفحة، ونبذة متجرك، ومجموعات الروابط، والنشرة البريدية، وحساباتك في مواقع التواصل، ثم عاين المتجر على الجوال واضغط «نشر» لتظهر التعديلات لعملائك.',
          'The footer’s colours, about your store, link groups, the newsletter and your social accounts; then preview the store on a phone and press “Publish” so your customers see the changes.',
        ),
      },
    ],
  },
  {
    slug: 'fuse-zid',
    theme: 'fuse',
    platform: 'zid',
    youtube: 'AMeIM9lEacM',
    uploaded: '2026-12-17T21:00:33Z',
    seconds: 353,
    poster: '/videos/fuse-zid.jpg',
    title: t('طريقة تركيب وتثبيت ثيم فيوز على متجر زد', 'How to install and set up the FUSE theme on a Zid store'),
    lead: t(
      'شرح بالفيديو خطوة بخطوة وبلا برمجة لثيم فيوز بواجهة المنتجات الرقمية: تفعيل الثيم، والواجهات والألوان والخطوط، وأقسام الصفحة الرئيسية مثل مساعد الاختيار وجهّز هدية، وصفحة المنتج، حتى نشر متجرك.',
      'A step-by-step video for the FUSE theme on its digital products look, no code needed: activating it, its looks, colours and fonts, home page sections such as the card finder and the gift builder, and the product page, all the way to publishing your store.',
    ),
    description: t(
      'فيديو يشرح طريقة تركيب وتثبيت ثيم فيوز على متجر زد خطوة بخطوة: تفعيل الثيم، والواجهات والألوان والخطوط، وترتيب الأقسام، ومساعد الاختيار، وصفحة المنتج، ثم النشر.',
      'A video on installing and setting up the FUSE theme on a Zid store, step by step: activating it, looks, colours and fonts, arranging sections, the card finder, the product page, then publishing.',
    ),
    chapters: [
      {
        at: 0,
        title: t('المقدمة', 'Introduction'),
        text: t(
          'ما يغطيه الفيديو: تفعيل الثيم، والألوان والخطوط، وأقسام الصفحة الرئيسية، وصفحة المنتج، حتى نشر متجر المنتجات الرقمية وبطاقات الألعاب والاشتراكات.',
          'What the video covers: activating the theme, colours and fonts, the home page sections and the product page, up to publishing your store of digital products, game cards and subscriptions.',
        ),
      },
      {
        at: 22,
        title: t('طريقة تركيب الثيم وتفعيله في زد', 'Installing and activating the theme on Zid'),
        text: t(
          'بعد شراء الثيم افتح لوحة تحكم زد، ثم «المتجر الإلكتروني» ثم «الثيمات»، وستجد فيوز تحت الثيمات المثبّتة. اضغط النقاط الثلاث واختر «تفعيل»، ثم «تخصيص» ليفتح المحرّر.',
          'After buying the theme, open Zid’s control panel, then “Online store” and “Themes”: FUSE is under the installed themes. Press the three dots, choose “Activate”, then “Customize” to open the editor.',
        ),
      },
      {
        at: 43,
        title: t('محرّر الثيمات في زد', 'Zid’s theme editor'),
        text: t(
          'على اليمين أقسام الصفحة، وعلى اليسار متجرك كما يراه العميل. ومن الشريط العلوي تختار لغة المتجر وتعاين نسخة الجوال.',
          'The page’s sections are on the right and your store as customers see it on the left. The top bar switches the store’s language and shows the phone version.',
        ),
      },
      {
        at: 57,
        title: t('الواجهات الجاهزة والألوان والخطوط', 'Ready looks, colours and fonts'),
        text: t(
          'يأتي فيوز بثلاث واجهات جاهزة تراها حيّة في المتاجر التجريبية: الأجهزة والإلكترونيات، والصوتيات، والمنتجات الرقمية، والشرح على واجهة المنتجات الرقمية. ومن أيقونة الإعدادات تفعّل ألوانك الخاصة لخلفية الموقع والنص واللون المميّز، وتختار لون الأزرار وتأثير المرور عليها، وخطوط العناوين والنص بالعربية والإنجليزية، وشاشة التحميل بشعارك، والنافذة المنبثقة لكود خصم أو عرض جديد، وزر واتساب وزر العودة لأعلى الصفحة.',
          'FUSE comes with three ready looks you can see live on the demo stores: devices and electronics, audio, and digital products; the video uses the digital products look. From the settings icon you turn on your own colours for the background, text and accent, choose the buttons’ colour and hover effect, heading and body fonts in Arabic and English, a loading screen with your logo, a pop-up for a discount code or a new offer, and the WhatsApp and back-to-top buttons.',
        ),
      },
      {
        at: 122,
        title: t('أعلى الصفحة: الرأس والشعار وشريط الإعلانات والبحث', 'The top of the page: header, logo, announcement bar and search'),
        text: t(
          'في أعلى الصفحة خمسة أقسام: إعدادات الرأس وفيها شكل قائمة التصنيفات، كبيرة بالصور أو بسيطة، وتثبيت الرأس، والشعار للعربية والإنجليزية وللكمبيوتر والجوال، وشريط الإعلانات برسائلك القصيرة مثل كود خصم لأول طلب، والبحث بالكلمات الأكثر بحثاً وروابط سريعة، ودرج القائمة الجانبية.',
          'The top of the page has five sections: header settings with the category menu, large with pictures or simple, and a fixed header; the logo for Arabic and English, desktop and phone; the announcement bar with your short messages, such as a first-order discount code; search with the most searched words and quick links; and the side menu drawer.',
        ),
      },
      {
        at: 176,
        title: t('ترتيب أقسام الصفحة الرئيسية وإضافتها وتعديلها', 'Arranging, adding and editing the home page sections'),
        text: t(
          'اسحب القسم من النقاط بجانبه لتغيير مكانه، ومن النقاط الثلاث أخفِه أو كرّره أو احذفه أو انسخه للإنجليزية. أضف قسماً جديداً من «إضافة قسم» واختر من أقسام فيوز، وعدّل أي قسم بالقلم. ولكل لغة محتوى صفحة رئيسية مستقل.',
          'Drag a section by its handle to move it; from its three dots hide, duplicate, delete or copy it to English. Add a section with “Add section” and pick one of FUSE’s, and edit any section with its pencil. Each language has its own home page content.',
        ),
      },
      {
        at: 218,
        title: t('أقسام فيوز المميزة: الهيرو ومساعد الاختيار وجدول المقارنة وجهّز هدية', 'FUSE’s own sections: the hero, the card finder, the comparison table and the gift builder'),
        text: t(
          'الهيرو الرئيسي بأربعة أشكال: سبوتلايت، والشريط السينمائي المتحرك، وأكورديون الصور، والسلايدشو. ومساعد الاختيار بثلاثة أسئلة يقترح بعدها البطاقة المناسبة، وجدول المقارنة لباقات العملات بسعر كل مئة عملة وشارة الأوفر، و«جهّز هدية» ليجمع العميل بطاقة أساسية مع إضافاتها ويرى المجموع ويضيف الكل للسلة بضغطة، وشبكة المزايا، ومعها عدّاد العروض والمنتجات بالتبويبات وكتالوج الإطلالات وآراء العملاء والفيديو المميّز والأسئلة الشائعة.',
          'A main hero in four styles: spotlight, a moving cinematic strip, a picture accordion and a slideshow. The card finder asks three questions and then suggests the right card; the comparison table sets coin packs side by side with the price per hundred coins and a best-value badge; the gift builder lets the customer put a base card and add-ons together, see the total and add it all to the cart at once; plus a benefits grid, an offers countdown, tabbed products, a lookbook, reviews, a featured video and questions.',
        ),
      },
      {
        at: 286,
        title: t('صفحة المنتج وإعدادات بطاقة المنتج', 'The product page and the product card settings'),
        text: t(
          'صورة الترويسة، ومعرض صور البطاقة، والسعر والكمية، وصف المزايا تحت زر السلة: تسليم فوري ومنتج أصلي ودفع آمن، ثم أسئلة عن البطاقة وبطاقات مشابهة وشريط شراء ثابت. وكلها من إعدادات الثيم: بطاقة المنتج وشاراتها، وصفحة المنتج ومزاياها، وعدّاد العروض بتاريخ انتهائه.',
          'A header picture, the card’s gallery, price and quantity, and a row of benefits under the cart button (instant delivery, genuine product, secure payment), then questions about the card, similar cards and a sticky buy bar. All of it is set from the theme settings: the product card and its badges, the product page and its benefits, and the offers countdown with its end date.',
        ),
      },
      {
        at: 319,
        title: t('أسفل الصفحة ونشر التعديلات', 'The footer and publishing'),
        text: t(
          'ألوان أسفل الصفحة، ونبذة متجرك، ومجموعات الروابط، والنشرة البريدية، وحساباتك في مواقع التواصل، ثم عاين المتجر على الجوال واضغط «نشر» لتظهر التعديلات لعملائك.',
          'The footer’s colours, about your store, link groups, the newsletter and your social accounts; then preview the store on a phone and press “Publish” so your customers see the changes.',
        ),
      },
    ],
  },
  {
    slug: 'bustan-zid',
    theme: 'bustan',
    platform: 'zid',
    youtube: 'icbCyJPMPpc',
    uploaded: '2026-12-24T19:30:00Z',
    seconds: 351,
    poster: '/videos/bustan-zid.jpg',
    title: t('طريقة تركيب وتثبيت ثيم بستان على متجر زد', 'How to install and set up the BUSTAN theme on a Zid store'),
    lead: t(
      'شرح بالفيديو خطوة بخطوة وبلا برمجة لثيم بستان لمتاجر الخضار والبقالة والمخبوزات والقهوة: تفعيل الثيم، والأشكال الجاهزة والألوان، وأقسام الصفحة الرئيسية مثل «كوّن سلتك» ووصفة بمقاديرها، وصفحة المنتج، حتى نشر متجرك.',
      'A step-by-step video for BUSTAN, the theme for grocery, bakery and coffee stores, no code needed: activating it, the ready looks and colours, home page sections such as the build-your-basket offer and recipes with their ingredients, and the product page, all the way to publishing your store.',
    ),
    description: t(
      'فيديو يشرح طريقة تركيب وتثبيت ثيم بستان على متجر زد خطوة بخطوة: تفعيل الثيم، والأشكال الجاهزة والألوان، وترتيب الأقسام، و«كوّن سلتك»، وصفحة المنتج، ثم النشر.',
      'A video on installing and setting up the BUSTAN theme on a Zid store, step by step: activating it, ready looks and colours, arranging sections, build your basket, the product page, then publishing.',
    ),
    chapters: [
      {
        at: 0,
        title: t('المقدمة', 'Introduction'),
        text: t(
          'ما يغطيه الفيديو: تفعيل الثيم، والأشكال الجاهزة، وأقسام الصفحة الرئيسية، وصفحة المنتج، حتى نشر متجر الخضار والبقالة والمخبوزات والقهوة.',
          'What the video covers: activating the theme, its ready looks, the home page sections and the product page, up to publishing your grocery, bakery or coffee store.',
        ),
      },
      {
        at: 21,
        title: t('طريقة تركيب الثيم وتفعيله في زد', 'Installing and activating the theme on Zid'),
        text: t(
          'بعد شراء الثيم افتح لوحة تحكم زد، ثم «المتجر الإلكتروني» ثم «الثيمات»، وستجد بستان تحت الثيمات المثبّتة. اضغط النقاط الثلاث واختر «تفعيل»، ثم «تخصيص» ليفتح المحرّر.',
          'After buying the theme, open Zid’s control panel, then “Online store” and “Themes”: BUSTAN is under the installed themes. Press the three dots, choose “Activate”, then “Customize” to open the editor.',
        ),
      },
      {
        at: 42,
        title: t('محرّر الثيمات في زد', 'Zid’s theme editor'),
        text: t(
          'على اليمين أقسام الصفحة، وعلى اليسار متجرك كما يراه العميل. ومن الشريط العلوي تختار لغة المتجر وتعاين نسخة الجوال.',
          'The page’s sections are on the right and your store as customers see it on the left. The top bar switches the store’s language and shows the phone version.',
        ),
      },
      {
        at: 56,
        title: t('الأشكال الجاهزة والألوان والخطوط', 'Ready looks, colours and fonts'),
        text: t(
          'يأتي بستان بخمسة أشكال جاهزة: بستان بالأخضر، وتوت بالوردي، ومرسى بالأزرق، ومحمصة ببنّي القهوة، وليل الداكن، وتعاينها كلها من «معاينة القوالب». ومن أيقونة الإعدادات تغيّر ألوان المتجر وألوان الرفوف الخمسة، والمظلة المخططة، والأزرار وحركتها، والخطوط، ونافذة الترحيب بكود خصم، وزر واتساب، وزر العودة للأعلى.',
          'BUSTAN comes with five ready looks: BUSTAN in green, Toot in pink, Marsa in blue, Mahmasa in coffee brown and dark Layl, all previewed from “Preview templates”. The settings icon opens the store’s colours and the five shelf colours, the striped awning, buttons and how they fill on hover, fonts, a welcome window with a discount code, the WhatsApp button and the back-to-top button.',
        ),
      },
      {
        at: 130,
        title: t('أعلى الصفحة: الهيدر والشعار والبحث والقائمة وشريط الإعلانات', 'The top of the page: header, logo, search, menu and announcement bar'),
        text: t(
          'ارفع شعارك للعربية والإنجليزية وللكمبيوتر والجوال واختر مكانه. القائمة تقرأ أقسامك من زد حتى المستوى الثالث وبجانبها منتجات من القسم نفسه، وزر «كل الأقسام» يعرض أقسام متجرك كلها بصورها. واكتب رسائل شريط الإعلانات القصيرة، والبحث يعرض المنتجات أثناء الكتابة داخل القسم الذي يختاره العميل.',
          'Upload your logo for Arabic and English, desktop and phone, and choose where it sits. The menu reads your categories from Zid down to the third level with products of the same category beside them, and the “All categories” button shows every category with its picture. Write the announcement bar’s short messages; search lists products while the customer types, inside the category they choose.',
        ),
      },
      {
        at: 175,
        title: t('ترتيب أقسام الصفحة الرئيسية وإضافتها وتعديلها', 'Arranging, adding and editing the home page sections'),
        text: t(
          'اسحب القسم من النقاط بجانبه لتغيير مكانه، ومن النقاط الثلاث أخفِه أو كرّره أو احذفه أو انسخه للإنجليزية. أضف قسماً من «إضافة قسم» من بين 27 قسماً، وعدّل أي قسم بالقلم. ولكل لغة محتوى صفحة رئيسية مستقل.',
          'Drag a section by its handle to move it; from its three dots hide, duplicate, delete or copy it to English. Add one of 27 sections with “Add section” and edit any section with its pencil. Each language has its own home page content.',
        ),
      },
      {
        at: 220,
        title: t('أقسام بستان المميزة: بانر السوق وكوّن سلتك ووصفة بمقاديرها', 'BUSTAN’s own sections: the market banner, build your basket, and recipes with their ingredients'),
        text: t(
          'بانر السوق بشرائح كبيرة ومربع «تسوّق سريعًا» وبطاقات للعروض، و«كوّن سلتك» بكود خصم يكبر كلما زادت الأصناف (الأكواد تنشئها أولاً في زد)، ووصفة تُضاف مقاديرها كلها للسلة بضغطة، والرفوف الملوّنة، وعرض بعدّاد بجانب أقسامك، وزر «عروض لك» العائم. ومعها الفيديوهات القصيرة، وصور إنستقرام، وخريطة الفروع، وآراء العملاء، والأسئلة الشائعة.',
          'The market banner with large slides, a quick-shop box and offer cards; build your basket, with a discount code that grows as items are added (create the codes in Zid first); a recipe whose ingredients all go to the cart in one tap; coloured shelves; an offer with a countdown beside your categories; and the floating “Offers for you” button. Also short videos, Instagram pictures, a branches map, reviews and questions.',
        ),
      },
      {
        at: 284,
        title: t('صفحة المنتج وعدّاد العروض ودليل «كم يكفي؟»', 'The product page, the offer countdown and the “how much is enough?” guide'),
        text: t(
          'يختار العميل التقطيع والكمية ويتغيّر الإجمالي أمامه، ودليل «كم يكفي؟» يخبره كم يحتاج حسب عدد ضيوفه. والعدّاد على المنتج المخفّض يقرأ مدة العرض من زد ويختفي عند انتهائها، وشريط الشراء يبقى ظاهراً أثناء التمرير.',
          'The customer picks the cut and the quantity and sees the total change, and the “how much is enough?” guide tells them what they need for their number of guests. The countdown on a reduced product reads the offer’s dates from Zid and disappears when it ends, and the buy bar stays in view while scrolling.',
        ),
      },
      {
        at: 316,
        title: t('أسفل الصفحة ونشر التعديلات', 'The footer and publishing'),
        text: t(
          'اختر ألوان أسفل الصفحة، واكتب نبذة متجرك، وأضف مجموعات الروابط والنشرة البريدية وحساباتك في مواقع التواصل، ثم عاين المتجر على الجوال واضغط «نشر» لتظهر التعديلات لعملائك.',
          'Choose the footer’s colours, write about your store, add link groups, the newsletter and your social accounts, then preview the store on a phone and press “Publish” so your customers see the changes.',
        ),
      },
    ],
  },
  {
    slug: 'diwan-zid',
    theme: 'diwan',
    platform: 'zid',
    youtube: 'pIws2RO46Do',
    uploaded: '2026-12-25T19:30:00Z',
    seconds: 365,
    poster: '/videos/diwan-zid.jpg',
    title: t('طريقة تركيب وتثبيت ثيم ديوان على متجر زد', 'How to install and set up the DIWAN theme on a Zid store'),
    lead: t(
      'شرح بالفيديو خطوة بخطوة وبلا برمجة لثيم ديوان لمتاجر الأثاث والديكور وأدوات المنزل: تفعيل الثيم، والأشكال الجاهزة والألوان، وأقسام الصفحة الرئيسية مثل «تسوّق حسب الغرفة» ومقارنة المنتجات، وصفحة المنتج بدليل المقاسات، حتى نشر متجرك.',
      'A step-by-step video for DIWAN, the theme for furniture, décor and homeware stores, no code needed: activating it, the ready looks and colours, home page sections such as shop by room and product comparison, and the product page with its size guide, all the way to publishing your store.',
    ),
    description: t(
      'فيديو يشرح طريقة تركيب وتثبيت ثيم ديوان على متجر زد خطوة بخطوة: تفعيل الثيم، والأشكال الجاهزة والألوان، وترتيب الأقسام، و«تسوّق حسب الغرفة»، وصفحة المنتج، ثم النشر.',
      'A video on installing and setting up the DIWAN theme on a Zid store, step by step: activating it, ready looks and colours, arranging sections, shop by room, the product page, then publishing.',
    ),
    chapters: [
      {
        at: 0,
        title: t('المقدمة', 'Introduction'),
        text: t(
          'ما يغطيه الفيديو: تفعيل الثيم، والأشكال الجاهزة، وأقسام الصفحة الرئيسية، وصفحة المنتج، حتى نشر متجر الأثاث والديكور وأدوات المنزل، وكل متجر أقسامه كثيرة.',
          'What the video covers: activating the theme, its ready looks, the home page sections and the product page, up to publishing your furniture, décor or homeware store, or any store with many categories.',
        ),
      },
      {
        at: 21,
        title: t('طريقة تركيب الثيم وتفعيله في زد', 'Installing and activating the theme on Zid'),
        text: t(
          'بعد شراء الثيم افتح لوحة تحكم زد، ثم «المتجر الإلكتروني» ثم «الثيمات»، وستجد ديوان تحت الثيمات المثبّتة. اضغط النقاط الثلاث واختر «تفعيل»، ثم «تخصيص» ليفتح المحرّر.',
          'After buying the theme, open Zid’s control panel, then “Online store” and “Themes”: DIWAN is under the installed themes. Press the three dots, choose “Activate”, then “Customize” to open the editor.',
        ),
      },
      {
        at: 42,
        title: t('محرّر الثيمات في زد', 'Zid’s theme editor'),
        text: t(
          'على اليمين أقسام الصفحة، وعلى اليسار متجرك كما يراه العميل. ومن الشريط العلوي تختار لغة المتجر وتعاين نسخة الجوال.',
          'The page’s sections are on the right and your store as customers see it on the left. The top bar switches the store’s language and shows the phone version.',
        ),
      },
      {
        at: 57,
        title: t('الأشكال الجاهزة والألوان والخطوط', 'Ready looks, colours and fonts'),
        text: t(
          'يأتي ديوان بخمسة أشكال جاهزة: ديوان بالأزرق الملكي، ونخيل بالأخضر، ورمال بلون الطين، وورد بالوردي، وليل الداكن، وتعاينها كلها من «معاينة القوالب». ومن أيقونة الإعدادات تغيّر ألوان المتجر كله، والأزرار وحركتها، والخطوط، وعرض المحتوى واستدارة الزوايا، ورأس الصفحات الداخلية بصورة لكل صفحة، والنافذة المنبثقة، وزر واتساب، وزر العودة للأعلى.',
          'DIWAN comes with five ready looks: DIWAN in royal blue, Nakheel in green, Rimal in clay, Ward in pink and dark Layl, all previewed from “Preview templates”. The settings icon opens the colours of the whole store, buttons and how they fill on hover, fonts, the content width and rounded corners, the head of the inner pages with a picture for each, the pop-up window, the WhatsApp button and the back-to-top button.',
        ),
      },
      {
        at: 127,
        title: t('أعلى الصفحة: الهيدر والشعار والبحث والقائمة وشريط الإعلانات', 'The top of the page: header, logo, search, menu and announcement bar'),
        text: t(
          'ارفع شعارك للعربية والإنجليزية وللكمبيوتر والجوال واختر مكانه. القائمة تقرأ أقسامك من زد حتى المستوى الثالث، وتتغيّر الصورة والمنتج بجانبها مع كل قسم فرعي، وقائمة كل الأقسام تجمع متجرك في مكان واحد. واكتب رسائل شريط الإعلانات القصيرة، والبحث يعرض المنتجات أثناء الكتابة داخل القسم الذي يختاره العميل.',
          'Upload your logo for Arabic and English, desktop and phone, and choose where it sits. The menu reads your categories from Zid down to the third level, the picture and product beside it change with each subcategory, and the all-categories menu gathers the whole store in one place. Write the announcement bar’s short messages; search lists products while the customer types, inside the category they choose.',
        ),
      },
      {
        at: 175,
        title: t('ترتيب أقسام الصفحة الرئيسية وإضافتها وتعديلها', 'Arranging, adding and editing the home page sections'),
        text: t(
          'اسحب القسم من النقاط بجانبه لتغيير مكانه، ومن النقاط الثلاث أخفِه أو كرّره أو احذفه أو انسخه للإنجليزية. أضف قسماً من «إضافة قسم» من بين 30 قسماً، وعدّل أي قسم بالقلم. لكل قسم ألوانه ومسافاته للكمبيوتر وللجوال، ولكل لغة محتوى صفحة رئيسية مستقل.',
          'Drag a section by its handle to move it; from its three dots hide, duplicate, delete or copy it to English. Add one of 30 sections with “Add section” and edit any section with its pencil. Every section has its own colours, and its own spacing for desktop and phone. Each language has its own home page content.',
        ),
      },
      {
        at: 225,
        title: t('أقسام ديوان المميزة: تسوّق حسب الغرفة، ومجموعات تفتح، ومقارنة المنتجات', 'DIWAN’s own sections: shop by room, opening collections and product comparison'),
        text: t(
          'رف الأقسام بصورها، والبانر الرئيسي بالصور أو بالفيديو، و«تسوّق حسب الغرفة»: صورة غرفة كاملة عليها نقاط يضيف العميل منها كل قطعة إلى السلة من مكانها. ومعها شريط العرض بعدّاد وكود ينسخه العميل بضغطة، ومجموعات تكبر صورتها ويظهر منتجها، وطبقات المنتج من الداخل، ومقارنة حتى أربعة منتجات جنباً إلى جنب، وزر «عروض لك» العائم، ورأي عميل بجانب المنتج الذي يتحدث عنه.',
          'The shelf of categories with their pictures; the main banner with pictures or video; and shop by room, a picture of a whole room with dots from which the customer adds each piece to the cart on the spot. Also the offer strip with a countdown and a code copied in one tap, collections that open to show their product, a product’s inner layers one by one, a comparison of up to four products side by side, the floating “Offers for you” button, and a review beside the product it talks about.',
        ),
      },
      {
        at: 297,
        title: t('صفحة المنتج ودليل المقاسات وعدّاد العروض', 'The product page, the size guide and the offer countdown'),
        text: t(
          'صور كبيرة، ويختار العميل المقاس والكمية ويتغيّر الإجمالي أمامه، ودليل المقاسات يفتح له القياسات بالسنتيمتر. والعدّاد على المنتج المخفّض يقرأ مدة العرض من زد ويختفي عند انتهائها، وشريط الشراء يبقى ظاهراً أثناء التمرير، وكل ذلك من إعدادات الثيم.',
          'Large pictures; the customer picks the size and the quantity and sees the total change, and the size guide opens the measurements in centimetres. The countdown on a reduced product reads the offer’s dates from Zid and disappears when it ends, and the buy bar stays in view while scrolling. All of it is controlled from the theme’s settings.',
        ),
      },
      {
        at: 330,
        title: t('أسفل الصفحة ونشر التعديلات', 'The footer and publishing'),
        text: t(
          'اختر ألوان أسفل الصفحة، واكتب نبذة متجرك، وأضف مجموعات الروابط والنشرة البريدية وحساباتك في مواقع التواصل، ثم عاين المتجر على الجوال واضغط «نشر» لتظهر التعديلات لعملائك.',
          'Choose the footer’s colours, write about your store, add link groups, the newsletter and your social accounts, then preview the store on a phone and press “Publish” so your customers see the changes.',
        ),
      },
    ],
  },
];

/** When the site was built (next.config.js): the same moment for the pages and for the visitor's browser. */
const BUILT_AT = Number(process.env.BUILT_AT) || Date.now();

/** The tutorials that were already public on YouTube when the site was built; .github/workflows/videos.yml rebuilds it after the next one (its timer can be late; a push with a change in it builds at once, an empty commit does not). */
export const TUTORIALS: Tutorial[] = ALL.filter((tutorial) => Date.parse(tutorial.uploaded) <= BUILT_AT);

export const getTutorial = (slug: string): Tutorial | undefined => TUTORIALS.find((tutorial) => tutorial.slug === slug);

/** A theme's videos, for its guide. */
export const tutorialsOf = (theme: string): Tutorial[] => TUTORIALS.filter((tutorial) => tutorial.theme === theme);

/** A time as YouTube writes it: 0:17, 4:49. */
export const clockOf = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** A length as schema.org wants it: PT5M22S. */
export const isoDuration = (seconds: number): string => `PT${Math.floor(seconds / 60)}M${Math.round(seconds % 60)}S`;

/** The YouTube player of a video: what the pages embed. */
export const embedUrl = (id: string): string => `https://www.youtube.com/embed/${id}`;

/** The video's page on YouTube, from a second when one is given. */
export const watchUrl = (id: string, at = 0): string => `https://www.youtube.com/watch?v=${id}${at > 0 ? `&t=${at}s` : ''}`;

/** The watch page's title for search engines (the site adds « — GT-THEMES»). */
export const tutorialPageTitle = (tutorial: Tutorial): string => `${tutorial.title.ar} بالفيديو`;

/** The page that gathers the videos: /tutorials/. */
export const TUTORIALS_PAGE: {
  title: string;
  description: string;
  heading: Text;
  intro: Text;
  setup: { title: Text; items: { title: Text; text: Text }[] };
  faq: Answer[];
} = {
  title: 'طريقة تركيب وتثبيت ثيمات سلة وزد بالفيديو',
  description:
    'شروحات بالفيديو لطريقة تركيب وتثبيت ثيمات سلة وزد خطوة بخطوة: شراء الثيم وتفعيله، والألوان والخطوط، وترتيب الأقسام، وصفحة المنتج، ونشر التعديلات على متجرك الإلكتروني.',
  heading: t('طريقة تركيب وتثبيت ثيمات سلة وزد', 'How to install themes on Salla and Zid'),
  intro: t(
    'ثيماتنا ثيمات احترافية لسلة وزد، ولكل ثيم شرح بالفيديو يرافقك من التثبيت والتفعيل حتى نشر متجرك، بلا سطر برمجة واحد. شاهد شرح ثيمك، أو اقرأ الخطوات المكتوبة لكل منصة تحت الفيديوهات.',
    'Our themes are professional themes for Salla and Zid, and each has a video that takes you from installing and activating it to publishing your store, without a line of code. Watch your theme’s video, or read the written steps for each platform below.',
  ),
  setup: {
    title: t('بعد التثبيت: جهّز متجرك في سبع خطوات', 'After installing: get your store ready in seven steps'),
    items: [
      { title: t('الشعار', 'The logo'), text: t('للعربية والإنجليزية، وللكمبيوتر والجوال.', 'For Arabic and English, desktop and phone.') },
      { title: t('الألوان والخطوط', 'Colours and fonts'), text: t('شكل جاهز من أشكال الثيم، أو ألوان علامتك وخطوطها.', 'One of the theme’s ready looks, or your brand’s own colours and fonts.') },
      { title: t('أعلى الصفحة', 'The top of the page'), text: t('قائمة التصنيفات، وشريط الإعلانات برسائلك القصيرة.', 'The category menu, and the announcement bar with your short messages.') },
      { title: t('أقسام الصفحة الرئيسية', 'The home page sections'), text: t('رتّبها، وأضف منها ما يناسب منتجاتك، واملأ كل لغة على حدة.', 'Arrange them, add the ones that suit your products, and fill in each language on its own.') },
      { title: t('صفحة المنتج', 'The product page'), text: t('الصور، والخيارات، وأيقونات المزايا تحت زر السلة.', 'Pictures, options, and benefit icons under the cart button.') },
      { title: t('أسفل الصفحة', 'The footer'), text: t('نبذة المتجر، ومجموعات الروابط، وحسابات التواصل.', 'About the store, link groups and social accounts.') },
      { title: t('المعاينة ثم النشر', 'Preview, then publish'), text: t('افتح المتجر من الجوال، ثم انشر التعديلات لعملائك.', 'Open the store on a phone, then publish the changes to your customers.') },
    ],
  },
  faq: [
    {
      q: t('كم يستغرق تركيب الثيم على سلة أو زد؟', 'How long does it take to install a theme on Salla or Zid?'),
      a: t(
        'التثبيت والتفعيل دقائق معدودة. أما تجهيز الأقسام بصورك ونصوصك فيعتمد على حجم متجرك، ويختصره عليك الفيديو لأنه يمرّ على الإعدادات بترتيبها.',
        'Installing and activating take a few minutes. Filling the sections with your pictures and texts depends on the size of your store, and the video shortens it by going through the settings in order.',
      ),
    },
    {
      q: t('هل يرى عملائي التعديلات قبل أن أنتهي منها؟', 'Do my customers see my changes before I finish?'),
      a: t(
        'لا. في زد يرى عملاؤك ثيمك الحالي حتى تضغط «تفعيل»، ولا تظهر تعديلات المحرّر إلا بعد «نشر». وفي سلة تبقى النسخة التجريبية في «تصميم المتجر» بعيدة عن عملائك حتى تنشرها.',
        'No. On Zid your customers see your current theme until you press “Activate”, and the editor’s changes show only after “Publish”. On Salla the trial copy under “Store design” stays out of sight until you publish it.',
      ),
    },
    {
      q: t('هل أستطيع الرجوع إلى ثيمي القديم بعد التثبيت؟', 'Can I go back to my old theme after installing?'),
      a: t(
        'نعم. يبقى الثيم القديم في قائمة ثيماتك فتعيد تفعيله متى شئت، ومنتجاتك وطلباتك لا تتأثر لأنها في المتجر لا في الثيم. أما أقسام الصفحة الرئيسية فلكل ثيم أقسامه.',
        'Yes. The old theme stays in your list of themes, so you can activate it again whenever you like, and your products and orders are untouched because they belong to the store, not the theme. The home page sections, though, are each theme’s own.',
      ),
    },
    {
      q: t('هل يصلح الشرح نفسه لكل ثيمات المنصة؟', 'Does the same video work for every theme on the platform?'),
      a: t(
        'خطوات التثبيت والتفعيل والمحرّر والنشر واحدة في كل ثيمات المنصة. أما الأقسام المميزة فتختلف من ثيم لآخر، لذلك لكل ثيم من ثيماتنا فيديو يشرح أقسامه.',
        'Installing, activating, the editor and publishing are the same for every theme on the platform. The special sections differ from theme to theme, so each of our themes has a video of its own.',
      ),
    },
    {
      q: t('واجهتني مشكلة أثناء التركيب، ماذا أفعل؟', 'I ran into a problem while installing. What now?'),
      a: t(
        'راسلنا من صفحة الدعم أو على واتساب، مع لقطة شاشة للخطوة التي توقفت عندها، ونساعدك حتى يعمل متجرك.',
        'Write to us from the support page or on WhatsApp, with a screenshot of the step you stopped at, and we will help until your store works.',
      ),
      more: { href: '/support/', label: t('الدعم والاسترجاع', 'Support and refunds') },
    },
  ],
};
