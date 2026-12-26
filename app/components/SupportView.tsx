'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Locale, Profile } from '@/lib/types';
import { hoursText, ZONES } from '@/lib/hours';
import { whatsappLink } from '@/lib/site';
import { dayText } from './BlogViews';
import { Inline } from './Prose';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale } from './Shell';

/** The day the terms below last changed: update it with the text. */
export const SUPPORT_UPDATED = '2026-12-17';

/**
 * Support and refunds: what a buyer gets after buying a theme, how to reach us, and how refunds
 * work. Themes are bought and paid for on the Zid theme market or the Salla theme store, so a
 * refund is the platform's to give: the page promises only what GT-THEMES itself does. The contact
 * details and the hours come from the profile, so they stay in step with the footer.
 */
function sections(profile: Profile, locale: Locale): { title: string; lines: string[] }[] {
  const ar = locale === 'ar';
  const chat = whatsappLink(profile.whatsapp, profile.whatsapp_message?.[locale]);
  const mail = profile.email_support || profile.email;
  const mailLink = mail ? `[${mail}](mailto:${mail})` : '';
  const hours = profile.hours ? `${hoursText(profile.hours, locale)} ${ZONES[profile.hours.timezone]?.[locale] ?? ''}`.trim() : '';
  return [
    {
      title: ar ? 'باختصار' : 'In short',
      lines: ar
        ? [
            'كل من اشترى ثيمًا من GT-THEMES يحصل على دعم مجاني وتحديثات مجانية، ويصل سؤاله مباشرة إلى من بنى الثيم نفسه.',
            'الشراء والدفع يتمّان في سوق ثيمات زد أو متجر ثيمات سلة، فاسترداد المبلغ يخضع لسياسة المنصة. وإذا ظهر خلل في الثيم ولم نتمكن من إصلاحه، نساعدك في طلب الاسترداد.',
          ]
        : [
            'Everyone who buys a GT-THEMES theme gets free support and free updates, and their questions go straight to the person who built the theme.',
            'Themes are bought and paid for on the Zid theme market or the Salla theme store, so refunds follow the platform’s policy. If the theme has a fault we cannot fix, we help you ask for a refund.',
          ],
    },
    {
      title: ar ? 'كيف تصل إلينا' : 'How to reach us',
      lines: ar
        ? [
            `[راسلنا على واتساب](${chat})${mailLink ? ` أو على ${mailLink}` : ''}.${hours ? ` مواعيد الرد: ${hours}.` : ''}`,
            'نرد في مواعيد العمل، وغالبًا في اليوم نفسه. والرسالة التي تصل بعد المواعيد نرد عليها في أول يوم عمل بعدها.',
            'لنحلّ المشكلة أسرع، أرسل معها: رابط متجرك، واسم الثيم، وصورة أو فيديو قصيرًا للمشكلة، ونوع الجهاز والمتصفح.',
          ]
        : [
            `[Message us on WhatsApp](${chat})${mailLink ? ` or write to ${mailLink}` : ''}.${hours ? ` Replies: ${hours}.` : ''}`,
            'We reply during working hours, usually the same day. A message that arrives after hours is answered on the next working day.',
            'To solve it faster, send along: your store’s link, the theme’s name, a picture or short video of the problem, and your device and browser.',
          ],
    },
    {
      title: ar ? 'ما يشمله الدعم' : 'What support covers',
      lines: ar
        ? [
            'المساعدة في تفعيل الثيم وإعداده وترتيب أقسامه من لوحة تحكم متجرك.',
            'شرح أي إعداد في الثيم، إلى جانب الشرح المصوّر لكل قسم في صفحة الثيم.',
            'إصلاح أي خلل في الثيم نفسه مجانًا، ويصل الإصلاح إلى كل من اشترى الثيم في تحديث له.',
            'لا ينتهي الدعم بمدة محددة بعد الشراء.',
          ]
        : [
            'Help turning the theme on, setting it up and arranging its sections from your store’s dashboard.',
            'Explaining any of the theme’s options, alongside the illustrated guide to every section on the theme’s page.',
            'Fixing any fault in the theme itself for free; the fix reaches everyone who bought the theme in an update.',
            'Support does not end after a set period.',
          ],
    },
    {
      title: ar ? 'ما لا يشمله الدعم' : 'What support does not cover',
      lines: ar
        ? [
            'تصميم أو برمجة خاصة خارج إعدادات الثيم، مثل قسم غير موجود فيه: نتفق عليها معك كعمل منفصل.',
            'إدخال المحتوى نيابةً عنك، مثل المنتجات والصور والتصنيفات: متاح ضمن خدمة تجهيز المتجر.',
            'مشكلات سببها تطبيقات خارجية، أو أكواد أضافها طرف آخر، أو أعطال في منصة زد أو سلة نفسها. نوجّهك فيها قدر استطاعتنا.',
          ]
        : [
            'Custom design or code beyond the theme’s options, such as a section the theme does not have: we agree on it with you as separate work.',
            'Entering content for you, such as products, pictures and categories: that is part of the store setup service.',
            'Problems caused by outside apps, code added by someone else, or an outage of Zid or Salla itself. We point you the right way as far as we can.',
          ],
    },
    {
      title: ar ? 'التحديثات' : 'Updates',
      lines: ar
        ? [
            'كل تحديث للثيم مجاني لمن اشتراه. نُصدر التحديثات لإصلاح الأخطاء وتحسين الأقسام، وتصل إلى متجرك عن طريق المنصة بعد أن تعتمدها زد أو سلة.',
            'ونكتب ما تغيّر في كل إصدار في «سجل التحديثات» في صفحة الثيم.',
          ]
        : [
            'Every update to the theme is free for those who bought it. We release updates to fix faults and improve sections, and they reach your store through the platform once Zid or Salla approves them.',
            'What changed in each version is listed under «What’s new» on the theme’s page.',
          ],
    },
    {
      title: ar ? 'جرّب قبل الشراء' : 'Try before you buy',
      lines: ar
        ? [
            'لكل ثيم معروض للبيع متاجر تجريبية حيّة، تفتحها من جوالك أو الكمبيوتر وتتصفح أقسامها كما سيراها عملاؤك: [المتاجر التجريبية](/demos/).',
            'وفي سلة، تتيح المنصة تجربة الثيم على متجرك قبل شرائه، كما يوضّح [مركز مساعدة سلة](https://help.salla.sa/article/theme-store/rddasl45j3g2nlj4xekoj0sp).',
          ]
        : [
            'Every theme on sale has live demo stores you can open on your phone or computer and browse as your customers will: [the demo stores](/demos/).',
            'On Salla, the platform also lets you try a theme on your own store before buying it, as [Salla’s help centre](https://help.salla.sa/en/article/theme-store-faqs/memexqc5l38884bnaj6lxl87) explains.',
          ],
    },
    {
      title: ar ? 'استرداد المبلغ' : 'Refunds',
      lines: ar
        ? [
            'تشتري الثيم وتدفع ثمنه في سوق ثيمات زد أو متجر ثيمات سلة، والمنصة هي التي تستلم المبلغ، فطلب الاسترداد يخضع لسياستها.',
            'إذا ظهر خلل في الثيم ولم نتمكن من إصلاحه، نساعدك في طلب الاسترداد ونؤكد للمنصة أن الخلل في الثيم.',
            'لذلك ننصحك بتجربة المتاجر التجريبية قبل الشراء، والتأكد من أن الثيم يناسب نشاط متجرك.',
          ]
        : [
            'You buy and pay for the theme on the Zid theme market or the Salla theme store. The platform receives the payment, so a refund request follows its policy.',
            'If the theme has a fault we cannot fix, we help you ask for the refund and confirm to the platform that the fault is in the theme.',
            'So we suggest trying the demo stores before you buy, to make sure the theme suits your store.',
          ],
    },
  ];
}

export function SupportView({ profile }: { profile: Profile }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} />
    </Shell>
  );
}

function Body({ profile }: { profile: Profile }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Support and refunds');
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <article className="container-px max-w-3xl pb-10 pt-12">
      <PageHead>
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{isAr ? 'الدعم والاسترجاع' : 'Support and refunds'}</span>
      </nav>

      <header className="mt-6">
        <h1 className="text-4xl font-black sm:text-5xl">{isAr ? 'الدعم والاسترجاع' : 'Support and refunds'}</h1>
        <p className="mt-3 text-sm text-white/50">
          {isAr ? 'آخر تحديث: ' : 'Last updated: '}
          <time dateTime={SUPPORT_UPDATED}>{dayText(SUPPORT_UPDATED, locale)}</time>
        </p>
      </header>
      </PageHead>

      <div className="mt-10 space-y-10">
        {sections(profile, locale).map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl font-black text-white">{section.title}</h2>
            <div className="mt-4 space-y-4 leading-loose text-white/75">
              {section.lines.map((line, index) => (
                <p key={index}>
                  <Inline text={line} />
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
