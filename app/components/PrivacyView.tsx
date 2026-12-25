'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Locale, Profile } from '@/lib/types';
import { ga4IdOf } from '@/lib/site';
import { dayText } from './BlogViews';
import { Inline } from './Prose';
import { Shell, useEnglishTitle, useLocale } from './Shell';

/** The day the policy below last changed: update it with the text. */
export const PRIVACY_UPDATED = '2026-12-11';

/**
 * The privacy policy: what the site keeps and what other services see. Every line describes the
 * site as it is built (no accounts, no forms, one setting in the browser, fonts from Google Fonts,
 * GitHub Pages hosting) — keep it in step with the code. The analytics part follows the profile's
 * `ga4_id`: it is only said when analytics is on.
 */
function sections(profile: Profile, locale: Locale): { title: string; lines: string[] }[] {
  const analytics = Boolean(ga4IdOf(profile.ga4_id));
  const ar = locale === 'ar';
  const mail = profile.email ? `[${profile.email}](mailto:${profile.email})` : '';
  return [
    {
      title: ar ? 'باختصار' : 'In short',
      lines: ar
        ? [
            'موقع GT-THEMES لا يطلب منك إنشاء حساب، ولا يحتوي نماذج لإدخال بياناتك، ولا يبيع أي بيانات أو يشاركها لأغراض إعلانية.',
            analytics
              ? 'نستخدم Google Analytics 4 لمعرفة عدد الزيارات والصفحات الأكثر قراءة، كما هو موضّح أدناه.'
              : 'لا يستخدم الموقع أدوات إحصاء أو إعلانات، ولا يضع ملفات تعريف الارتباط (Cookies).',
          ]
        : [
            'The GT-THEMES site asks you for no account, has no forms to fill in, and never sells data or shares it for advertising.',
            analytics
              ? 'We use Google Analytics 4 to count visits and see which pages are read, as described below.'
              : 'The site uses no analytics or advertising tools, and sets no cookies.',
          ],
    },
    {
      title: ar ? 'ما يُحفظ في متصفحك' : 'What your browser keeps',
      lines: ar
        ? ['لغة القراءة التي تختارها (العربية أو الإنجليزية) تُحفظ في متصفحك باسم `gt-locale` ليتذكّرها الموقع في زيارتك التالية. لا تُرسل إلينا، وتُحذف بمسح بيانات الموقع من المتصفح.']
        : ['The reading language you pick (Arabic or English) is kept in your browser as `gt-locale`, so the site remembers it next time. It is not sent to us, and clearing the site’s data in your browser removes it.'],
    },
    ...(analytics
      ? [
          {
            title: ar ? 'الإحصاءات' : 'Analytics',
            lines: ar
              ? [
                  'نستخدم Google Analytics 4 لمعرفة عدد الزيارات، والصفحات التي تُقرأ، ومن أين يأتي الزوار (بحث جوجل أو روابط أخرى)، لنحسّن الموقع والمقالات. يضع Google Analytics ملفات تعريف ارتباط (Cookies) في متصفحك لهذا الغرض.',
                  'تقول Google إن Google Analytics 4 لا يسجّل عناوين IP ولا يخزّنها. التفاصيل في [سياسة الخصوصية من Google](https://policies.google.com/privacy).',
                  'وقد نمنع متصفحًا معيّنًا من فتح الموقع، ونتعرف عليه من وقت زيارته الأولى المحفوظ في ملف الارتباط نفسه.',
                ]
              : [
                  'We use Google Analytics 4 to count visits, see which pages are read and where visitors come from (Google search or other links), to improve the site and its articles. Google Analytics sets cookies in your browser for this.',
                  'Google states that Google Analytics 4 does not log or store IP addresses. Details are in [Google’s privacy policy](https://policies.google.com/privacy).',
                  'We may also stop a particular browser from opening the site; we recognise it by the time of its first visit, kept in the same cookie.',
                ],
          },
        ]
      : []),
    {
      title: ar ? 'الاستضافة والخطوط' : 'Hosting and fonts',
      lines: ar
        ? [
            'الموقع مستضاف على GitHub Pages. تسجّل GitHub عنوان IP لكل زائر وتحفظه لأغراض الأمان، كما توضّح في [صفحة GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) و[بيان الخصوصية من GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).',
            'خطوط الموقع تُحمَّل من Google Fonts، فيصل إلى Google عنوان IP ومعلومات المتصفح عند تحميلها، وفق [سياسة الخصوصية من Google](https://policies.google.com/privacy).',
          ]
        : [
            'The site is hosted on GitHub Pages. GitHub logs and stores every visitor’s IP address for security purposes, as explained on [the GitHub Pages page](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and in [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).',
            'The site’s fonts load from Google Fonts, so Google receives your IP address and browser details when they load, under [Google’s privacy policy](https://policies.google.com/privacy).',
          ],
    },
    {
      title: ar ? 'واتساب والروابط الخارجية' : 'WhatsApp and outside links',
      lines: ar
        ? [
            'أزرار واتساب تفتح محادثة معنا برسالة جاهزة يمكنك تعديلها أو حذفها قبل الإرسال. ما ترسله يمر عبر واتساب وفق [سياسة الخصوصية من واتساب](https://www.whatsapp.com/legal/privacy-policy)، ونستخدمه للرد على طلبك فقط.',
            'روابط «اشترِ الثيم» تفتح سوق ثيمات زد، وروابط المتاجر التجريبية تفتح متاجر على زد، وبعض المقالات تربط بمواقع أخرى. لكل موقع منها سياسة خصوصية خاصة به.',
          ]
        : [
            'WhatsApp buttons open a chat with us with a ready message you can edit or delete before sending. What you send goes through WhatsApp under [WhatsApp’s privacy policy](https://www.whatsapp.com/legal/privacy-policy), and we use it only to answer your request.',
            '«Buy the theme» links open the Zid theme market, demo store links open stores on Zid, and some articles link to other sites. Each of them has its own privacy policy.',
          ],
    },
    {
      title: ar ? 'لوحة التحكم' : 'The control panel',
      lines: ar
        ? ['صفحة «لوحة التحكم» لإدارة محتوى الموقع فقط، وتحتاج رمز دخول، ولا تجمع أي بيانات عن زوار الموقع.']
        : ['The «control panel» page is only for managing the site’s content; it needs a sign-in code and collects nothing about the site’s visitors.'],
    },
    {
      title: ar ? 'التواصل' : 'Contact',
      lines: ar
        ? [`لأي سؤال عن الخصوصية، راسلنا على ${mail || 'واتساب'}.`]
        : [`For any privacy question, write to ${mail || 'us on WhatsApp'}.`],
    },
  ];
}

export function PrivacyView({ profile }: { profile: Profile }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} />
    </Shell>
  );
}

function Body({ profile }: { profile: Profile }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Privacy policy');
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <article className="container-px max-w-3xl pb-10 pt-12">
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{isAr ? 'سياسة الخصوصية' : 'Privacy policy'}</span>
      </nav>

      <header className="mt-6">
        <h1 className="text-4xl font-black sm:text-5xl">{isAr ? 'سياسة الخصوصية' : 'Privacy policy'}</h1>
        <p className="mt-3 text-sm text-white/50">
          {isAr ? 'آخر تحديث: ' : 'Last updated: '}
          <time dateTime={PRIVACY_UPDATED}>{dayText(PRIVACY_UPDATED, locale)}</time>
        </p>
      </header>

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
