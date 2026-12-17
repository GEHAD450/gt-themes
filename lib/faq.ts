import { hoursText, ZONES } from './hours';
import { countOf, liveStores, priceText, SECTIONS, whatsappLink } from './site';
import type { Locale, Profile, Text, Theme } from './types';

/**
 * A question a merchant asks before buying a theme, with its answer. An answer may hold the
 * marks `Prose` reads inside a line: **bold** and [a link](address).
 */
export interface Question {
  id: string;
  q: Text;
  a: Text;
}

/**
 * The same theme on the other platform: its family shares the looks and the name. A Salla
 * theme waits for Salla's approval while its Zid sibling is already on sale.
 */
const SIBLINGS: Record<string, string> = { marco: 'marc', marc: 'marco', fuse: 'fuse-salla', 'fuse-salla': 'fuse' };

export const siblingOf = (theme: Theme, themes: Theme[]): Theme | undefined => themes.find((other) => other.slug === SIBLINGS[theme.slug]);

const STORE_KIND: Record<Theme['platform'], Text> = { salla: { ar: 'سلة', en: 'Salla' }, zid: { ar: 'زد', en: 'Zid' } };

/**
 * The questions on a theme's page before its guide: how it is bought and turned on, what it costs,
 * where it can be tried, and what comes with it. Every answer is a fact of the theme's own data, of
 * the developer's profile or of the platform's help pages: nothing here promises what the theme or
 * the platform does not do. Updates and refunds say only what the /support/ page states.
 */
export function buyerQuestions(theme: Theme, profile: Profile, sibling?: Theme): Question[] {
  const ar = theme.name.ar;
  const en = theme.name.en || theme.name.ar;
  const zid = theme.platform === 'zid';
  const platform = STORE_KIND[theme.platform];
  const sold = Boolean(theme.store_url);
  const live = (theme.demos ?? []).filter((demo) => demo.url).length;
  const sections = theme.groups.reduce((sum, group) => sum + group.sections.length, 0);
  // the guide's own question about English, linked from the short answer here
  const english = theme.groups
    .filter((group) => group.kind === 'faq')
    .flatMap((group) => group.sections)
    .find((section) => /english|language/.test(section.id));
  const chat = (locale: Locale) =>
    whatsappLink(profile.whatsapp, locale === 'ar' ? `مرحباً، عندي سؤال عن ثيم ${ar}` : `Hello, I have a question about the ${en} theme`);
  const setupChat = (locale: Locale) =>
    whatsappLink(profile.whatsapp, locale === 'ar' ? `مرحباً، أريد تجهيز متجري بثيم ${ar}` : `Hello, I would like my store set up with the ${en} theme`);
  const hours = (locale: Locale) =>
    profile.hours ? `${hoursText(profile.hours, locale)} ${ZONES[profile.hours.timezone]?.[locale] ?? ''}`.trim() : '';
  const list: Question[] = [];

  if (sold) {
    list.push({
      id: 'buy-how',
      q: { ar: `كيف أشتري ثيم ${ar} وأفعّله على متجري في ${platform.ar}؟`, en: `How do I buy ${en} and turn it on in my ${platform.en} store?` },
      a: zid
        ? {
            ar: 'زر «اشترِ الثيم» في هذه الصفحة يفتح صفحة الثيم في سوق ثيمات زد، ومنها يتم الشراء من حساب متجرك. بعد الشراء يظهر الثيم في «الثيمات المثبتة» في لوحة تحكم المتجر: «تخصيص» لتعديله ومعاينته، ثم «تفعيل» ليظهر لعملائك.',
            en: 'The «Buy the theme» button on this page opens the theme’s page on the Zid theme market, where it is bought from your store’s account. The theme then appears under «الثيمات المثبتة» (Installed themes) in your store’s dashboard: «تخصيص» (Customize) to edit and preview it, then «تفعيل» (Activate) to show it to your customers.',
          }
        : {
            ar: 'زر «اشترِ الثيم» في هذه الصفحة يفتح صفحة الثيم في متجر ثيمات سلة، ومنها يتم الشراء والتفعيل على متجرك.',
            en: 'The «Buy the theme» button on this page opens the theme’s page on the Salla theme store, where it is bought and turned on for your store.',
          },
    });
  }

  if (sold && theme.price) {
    list.push({
      id: 'buy-price',
      q: { ar: `كم سعر ثيم ${ar}؟`, en: `How much does ${en} cost?` },
      a: {
        ar: `**${priceText(theme.price, 'ar')}** في ${zid ? 'سوق ثيمات زد' : 'متجر ثيمات سلة'}. السعر النهائي يظهر في صفحة الثيم على ${platform.ar} قبل الدفع.`,
        en: `**${priceText(theme.price, 'en')}** on the ${platform.en} theme market. The final price shows on the theme’s ${platform.en} page before you pay.`,
      },
    });
  }

  if (!sold) {
    list.push({
      id: 'buy-when',
      q: { ar: `متى يتوفر ثيم ${ar} على ${platform.ar}؟`, en: `When will ${en} be available on ${platform.en}?` },
      a: {
        ar: `الثيم بانتظار اعتماده في متجر ثيمات ${platform.ar}، وبعد الاعتماد يظهر هنا زر شرائه ومعاينته الحيّة.${
          sibling?.store_url ? ` ولمتاجر ${STORE_KIND[sibling.platform].ar}، ثيم [${sibling.name.ar}](/theme/${sibling.slug}/) من العائلة نفسها متاح الآن.` : ''
        } ولتعرف أول ما يتوفر، [راسلنا على واتساب](${chat('ar')}).`,
        en: `It is waiting for approval on the ${platform.en} theme store; once approved, its buy button and live previews appear here.${
          sibling?.store_url ? ` For ${STORE_KIND[sibling.platform].en} stores, its sibling [${sibling.name.en || sibling.name.ar}](/theme/${sibling.slug}/) is on sale now.` : ''
        } To hear as soon as it is out, [message us on WhatsApp](${chat('en')}).`,
      },
    });
  }

  if (live > 0) {
    list.push({
      id: 'buy-try',
      q: { ar: `هل يمكنني تجربة ثيم ${ar} قبل الشراء؟`, en: `Can I try ${en} before buying it?` },
      a: {
        ar: `نعم. للثيم ${liveStores(live, 'ar')} على ${platform.ar}${live > 1 ? '، كل متجر لنشاط مختلف' : ''}. افتحها من جوالك أو الكمبيوتر، وتصفّح أقسامها وصفحات منتجاتها كما سيراها عملاؤك. [افتح المتاجر التجريبية](#previews)`,
        en: `Yes. ${en} runs ${liveStores(live, 'en')} on ${platform.en}${live > 1 ? ', each for a different kind of store' : ''}. Open them on your phone or computer and browse their sections and product pages as your customers will. [Open the demo stores](#previews)`,
      },
    });
  }

  list.push({
    id: 'buy-mobile',
    q: { ar: `هل ثيم ${ar} مناسب للجوال؟`, en: `Does ${en} work well on phones?` },
    a: {
      ar: `نعم. كل قسم في الثيم مصمَّم للجوال أولاً ثم يتّسع للشاشات الأكبر، ومجرَّب من عرض 320 بكسل.${live > 0 ? ' افتح أحد المتاجر التجريبية من جوالك لترى ذلك بنفسك.' : ''}`,
      en: `Yes. Every section is designed for the phone first, then grows to wider screens, and is tested from 320px wide.${live > 0 ? ' Open one of the demo stores on your phone to see it for yourself.' : ''}`,
    },
  });

  list.push({
    id: 'buy-english',
    q: { ar: `هل يدعم ثيم ${ar} اللغة الإنجليزية؟`, en: `Does ${en} support English?` },
    a: {
      ar: `نعم. الثيم يعمل بالعربية من اليمين لليسار، وبالإنجليزية من اليسار لليمين.${english ? ` وفي الشرح: [${english.title.ar}](#${english.id})` : ''}`,
      en: `Yes. The theme works in Arabic, right to left, and in English, left to right.${english ? ` In the guide: [${english.title.en || english.title.ar}](#${english.id})` : ''}`,
    },
  });

  if (zid && sold) {
    list.push({
      id: 'buy-choice-pictures',
      q: { ar: `هل يعرض ثيم ${ar} صورة لكل خيار في «تخصيص المنتج»؟`, en: `Does ${en} show a picture for each choice in product customization?` },
      a: {
        ar: 'نعم. عند إضافة صور لخيارات حقول «تخصيص المنتج» في لوحة تحكم زد، تظهر في صفحة المنتج وفي العرض السريع، فيختار العميل بالصورة. الطريقة خطوة بخطوة في مقال [كيف تضيف صورة لكل خيار في تخصيص المنتج على زد](/blog/zid-product-choice-images/).',
        en: 'Yes. When the choices of the «تخصيص المنتج» (product customization) fields have pictures in the Zid dashboard, they show on the product page and in quick view, so customers choose by picture. Step by step: [How to add a picture to each choice in Zid’s product customization](/blog/zid-product-choice-images/).',
      },
    });
  }

  list.push({
    id: 'buy-switch',
    q: { ar: 'هل تتأثر منتجاتي وطلباتي إذا غيّرت الثيم؟', en: 'Will changing the theme affect my products and orders?' },
    a: {
      ar: `لا. المنتجات والطلبات والعملاء محفوظة في متجرك على ${platform.ar}، والثيم هو واجهة العرض فقط. أما إعدادات الثيم السابق من بانرات وأقسام فلا تنتقل إلى الثيم الجديد${
        zid ? '، لذلك يُفضَّل تجهيز أقسامه من «تخصيص» قبل «تفعيل».' : '.'
      }`,
      en: `No. Products, orders and customers are kept in your ${platform.en} store; the theme is only how the store looks. The previous theme’s own settings, such as banners and sections, do not carry over to the new one${
        zid ? ', so set up its sections under «تخصيص» (Customize) before «تفعيل» (Activate).' : '.'
      }`,
    },
  });

  if (zid) {
    list.push({
      id: 'buy-one-active',
      q: { ar: 'هل يمكن تشغيل أكثر من ثيم على متجر زد؟', en: 'Can a Zid store run more than one theme?' },
      a: {
        ar: 'يمكن شراء أكثر من ثيم، لكن ثيماً واحداً فقط يكون مفعّلاً على المتجر في الوقت نفسه، وتبقى البقية في «الثيمات المثبتة» إلى أن يُفعَّل أحدها.',
        en: 'Several themes can be bought, but only one is active on the store at a time; the others wait under «الثيمات المثبتة» (Installed themes) until one is activated.',
      },
    });
  }

  list.push({
    id: 'buy-guide',
    q: { ar: `هل يوجد شرح لإعداد ثيم ${ar}؟`, en: `Is there a guide to setting up ${en}?` },
    a: {
      ar: `نعم، في هذه الصفحة: [شرح مصوّر لـ${countOf(sections, 'ar', SECTIONS)}](#guide)، لكل قسم صورته وما يفعله وطريقة إعداده وأهم إعداداته، مع بحث سريع داخل الشرح.`,
      en: `Yes, on this page: [an illustrated guide to ${countOf(sections, 'en', SECTIONS)}](#guide), each with its picture, what it does, how to set it up and the options that matter, with a quick search.`,
    },
  });

  list.push({
    id: 'buy-support',
    q: { ar: 'كيف أحصل على المساعدة إذا احتجتها؟', en: 'How do I get help if I need it?' },
    a: {
      ar: `[على واتساب](${chat('ar')})، فيصل سؤالك إلى من بنى الثيم نفسه.${hours('ar') ? ` مواعيد الرد: ${hours('ar')}.` : ''} وما يشمله الدعم في صفحة [الدعم والاسترجاع](/support/).`,
      en: `[On WhatsApp](${chat('en')}), where your question reaches the person who built the theme.${hours('en') ? ` Replies: ${hours('en')}.` : ''} What support covers is on the [support and refunds](/support/) page.`,
    },
  });

  if (sold) {
    const changes = (theme.changelog ?? []).length > 0;
    list.push({
      id: 'buy-updates',
      q: { ar: `هل تحديثات ثيم ${ar} مجانية؟`, en: `Are updates to ${en} free?` },
      a: {
        ar: `نعم. كل تحديث للثيم مجاني لمن اشتراه، ويصل إلى متجرك عن طريق ${platform.ar} بعد اعتماده.${changes ? ' وما تغيّر في كل إصدار في [سجل التحديثات](#updates).' : ''}`,
        en: `Yes. Every update is free for those who bought the theme, and reaches your store through ${platform.en} once approved.${changes ? ' What changed in each version is under [What’s new](#updates).' : ''}`,
      },
    });
    list.push({
      id: 'buy-refund',
      q: { ar: `هل يمكن استرداد المبلغ بعد شراء ثيم ${ar}؟`, en: `Can I get a refund after buying ${en}?` },
      a: {
        ar: `الشراء والدفع يتمّان في ${zid ? 'سوق ثيمات زد' : 'متجر ثيمات سلة'}، فاسترداد المبلغ يخضع لسياسة ${platform.ar}. وإذا ظهر خلل في الثيم ولم نتمكن من إصلاحه، نساعدك في طلب الاسترداد. التفاصيل في [الدعم والاسترجاع](/support/).`,
        en: `The theme is bought and paid for on the ${zid ? 'Zid theme market' : 'Salla theme store'}, so refunds follow ${platform.en}’s policy. If the theme has a fault we cannot fix, we help you ask for a refund. Details are on the [support and refunds](/support/) page.`,
      },
    });
  }

  list.push({
    id: 'buy-setup',
    q: { ar: `هل يمكن تجهيز متجري بثيم ${ar} بالكامل؟`, en: `Can my whole store be set up with ${en}?` },
    a: {
      ar: `نعم. نجهّز المتجر من الصفر حتى الانطلاق: التصنيفات والمنتجات والصور، وتنسيق الواجهة بالثيم، ومراجعة كاملة قبل الإطلاق. [اطلب الخدمة على واتساب](${setupChat('ar')}).`,
      en: `Yes. We set the store up from zero to launch: categories, products and pictures, the storefront arranged with the theme, and a full review before launch. [Ask for it on WhatsApp](${setupChat('en')}).`,
    },
  });

  if (sold && sibling && !sibling.store_url) {
    list.push({
      id: 'buy-other-platform',
      q: {
        ar: `هل يتوفر ثيم ${ar} على ${STORE_KIND[sibling.platform].ar}؟`,
        en: `Is ${en} available on ${STORE_KIND[sibling.platform].en}?`,
      },
      a: {
        ar: `ثيم [${sibling.name.ar}](/theme/${sibling.slug}/) على ${STORE_KIND[sibling.platform].ar} من العائلة نفسها، وهو بانتظار اعتماد ${STORE_KIND[sibling.platform].ar}. بعد الاعتماد يظهر زر شرائه في صفحته.`,
        en: `Its sibling [${sibling.name.en || sibling.name.ar}](/theme/${sibling.slug}/) on ${STORE_KIND[sibling.platform].en} is waiting for ${STORE_KIND[sibling.platform].en}’s approval; its buy button appears on its page once approved.`,
      },
    });
  }

  return list;
}

/** A marked answer as plain text, for search engines: [a link](address) keeps its words, **bold** and `code` lose their marks. */
export const plainAnswer = (text: string): string =>
  text
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[⁦-⁩]/g, '');
