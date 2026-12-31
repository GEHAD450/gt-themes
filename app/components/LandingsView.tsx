'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LANDINGS, LANDING_CUSTOM, LANDING_FAQ, LANDING_POINTS, LANDING_PRICE, LANDING_STEPS } from '@/lib/landings';
import { asset, pick, whatsappLink } from '@/lib/site';
import type { Profile } from '@/lib/types';
import { Answers } from './Answers';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';
import { Big } from './Words';

/** «صفحات الهبوط على زد»: the ready pages, how one is put in a store, and a page built for one product. */
export function LandingsView({ profile }: { profile: Profile }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} />
    </Shell>
  );
}

function Body({ profile }: { profile: Profile }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Landing pages for Zid stores');
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <>
      <div className="container-px pt-12">
        <PageHead film="desk">
          <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
            <Link href="/" className="hover:text-white">
              {isAr ? 'الرئيسية' : 'Home'}
            </Link>
            <Chevron className="h-4 w-4" />
            <span className="text-white">{isAr ? 'صفحات الهبوط على زد' : 'Landing pages for Zid'}</span>
          </nav>
          <header className="mt-6 text-center">
            <h1>{isAr ? 'صفحة واحدة لمنتج واحد، من الإعلان إلى الطلب' : 'One page for one product, from the advert to the order'}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-white/75">
              {isAr ? 'صفحات هبوط جاهزة لمتاجر زد، لكل نوع منتج صفحته. تختار المنتج، وتضع الفيديو أو الصورة، وتنشر الرابط في إعلانك.' : 'Ready landing pages for Zid stores, one for each kind of product. Choose the product, add your video or picture, and put the link in your advert.'}
            </p>
          </header>
        </PageHead>
      </div>

      <section className="band pale" id="pages">
        <Big title={isAr ? 'اختر الصفحة' : 'Choose the page'} accent={isAr ? 'الأقرب لمنتجك' : 'nearest your product'} />
        <ul className="lands">
          {LANDINGS.map((page) => (
            <li key={page.id} id={page.id} className="land" style={{ '--lg': page.ground, '--li': page.ink, '--lb': page.button, '--lt': page.buttonInk } as React.CSSProperties}>
              <div className="land-pic">
                <img src={asset(`/landings/${page.id}.webp`)} alt={isAr ? `${page.line.ar} على زد: ${page.name.ar}` : `${page.name.en}: ${page.line.en}`} width={600} height={1298} loading="lazy" />
              </div>
              <div className="land-words">
                <h3>{pick(page.name, locale)}</h3>
                <p className="land-line">{pick(page.line, locale)}</p>
                <p>{pick(page.text, locale)}</p>
                <p className="land-price">
                  <b dir="ltr">{LANDING_PRICE}</b> {isAr ? 'ريال' : 'SAR'}
                </p>
                <div className="land-act">
                  <a href={page.demo} target="_blank" rel="noreferrer" className="b1">
                    {isAr ? 'شاهد الصفحة' : 'See the page'}
                  </a>
                  {page.store && (
                    <a href={page.store} target="_blank" rel="noreferrer" className="b2">
                      {isAr ? 'اشترها من زد' : 'Buy it on Zid'}
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="band white">
        <div className="lists">
          <div>
            <h2>{isAr ? 'ما تجده في كل صفحة' : 'What every page has'}</h2>
            <ul className="points">
              {LANDING_POINTS.map((point, index) => (
                <li key={index}>{pick(point, locale)}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{isAr ? 'متى تحتاج صفحة هبوط؟' : 'When do you need one?'}</h2>
            <ul className="points">
              {(isAr
                ? ['حين تعلن عن منتج واحد وتريد رابطًا يفتح عليه مباشرة', 'حين يحتاج المنتج إلى شرح قبل أن يُشترى', 'حين تطلق منتجًا جديدًا أو عرضًا لموسم']
                : ['When you advertise one product and want a link that opens on it', 'When the product needs explaining before it is bought', 'When you launch a new product or a seasonal offer']
              ).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="band pale" id="guide">
        <Big title={isAr ? 'طريقة إنشاء' : 'How to create'} accent={isAr ? 'صفحة هبوط على زد' : 'a landing page on Zid'} />
        <ol className="way land-way">
          {LANDING_STEPS.map((step, index) => (
            <li key={index}>
              <b aria-hidden="true">{isAr ? (index + 1).toLocaleString('ar-EG') : index + 1}</b>
              <h3>{pick(step.title, locale)}</h3>
              <p>{pick(step.text, locale)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="offers one" id="custom">
        <article className="offer deep night">
          <h2>{pick(LANDING_CUSTOM.title, locale)}</h2>
          <p className="offer-text">{pick(LANDING_CUSTOM.text, locale)}</p>
          <ul className="points">
            {LANDING_CUSTOM.points.map((point, index) => (
              <li key={index}>{pick(point, locale)}</li>
            ))}
          </ul>
          <p className="offer-note land-note">{pick(LANDING_CUSTOM.note, locale)}</p>
          <a href={whatsappLink(profile.whatsapp, pick(LANDING_CUSTOM.ask, locale))} target="_blank" rel="noreferrer" className="b1">
            <WhatsAppIcon className="h-5 w-5" />
            {isAr ? 'اطلب صفحة لمنتجك' : 'Ask for your page'}
          </a>
        </article>
      </section>

      <section className="band white">
        <Big title={isAr ? 'أسئلة قبل' : 'Before you'} accent={isAr ? 'شراء الصفحة' : 'buy'} />
        <Answers items={LANDING_FAQ} />
      </section>
    </>
  );
}
