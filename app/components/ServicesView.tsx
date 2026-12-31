'use client';

import Link from './Door';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { NEEDS, NOT_INCLUDED, PRICED, SERVICE_FAQ, STEPS } from '@/lib/services';
import { pick, whatsappLink } from '@/lib/site';
import type { Profile } from '@/lib/types';
import { Answers } from './Answers';
import { WorkingHours } from './Hours';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';
import { Big } from './Words';

/** «خدماتنا»: what we do for a store, what each service costs and covers, and how an order goes. */
export function ServicesView({ profile }: { profile: Profile }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} />
    </Shell>
  );
}

/** The words on each service's button. */
const ACT = {
  setup: { ar: 'اطلب سعر متجرك', en: 'Get your store’s price' },
  custom: { ar: 'اطلب ثيمك الخاص', en: 'Ask for your theme' },
  care: { ar: 'اطلب خدمة العملاء', en: 'Ask for customer service' },
  manage: { ar: 'اطلب إدارة متجرك', en: 'Ask for store management' },
};

function Body({ profile }: { profile: Profile }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('Salla & Zid store setup and custom themes');
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <>
      <div className="container-px pt-12">
        <PageHead film="desk">
          <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
            <Link href="/" className="hover:text-white">
              {isAr ? 'الرئيسية' : 'Home'}
            </Link>
            <Chevron className="h-4 w-4" />
            <span className="text-white">{isAr ? 'خدماتنا' : 'Services'}</span>
          </nav>
          <header className="mt-6 text-center">
            <h1>{isAr ? 'تجهيز متجرك على سلة أو زد، حتى أول طلب' : 'Your Salla or Zid store, set up to its first order'}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-white/75">
              {isAr ? 'نجهّز متجرك كاملًا، أو ننفّذ له ثيمًا خاصًا، أو نتولّى إدارته وخدمة عملائه. ما تشمله كل خدمة وسعرها أمامك، والسعر النهائي يصلك قبل أن نبدأ.' : 'We set your store up in full, build a theme for it alone, or run it and answer its customers. What each service covers and costs is below, and you get the final price before we start.'}
            </p>
          </header>
        </PageHead>
      </div>

      {/* the services with a price */}
      <section className="offers" aria-label={isAr ? 'الخدمات والأسعار' : 'Services and prices'}>
        {PRICED.map((service) => (
          <article key={service.id} id={service.id} className={`offer ${{ setup: 'gold paper', custom: 'deep night', care: 'care night', manage: 'mild paper' }[service.id]}`}>
            <h2>{pick(service.name, locale)}</h2>
            <p className="offer-text">{pick(service.text, locale)}</p>
            <p className="offer-price">
              {service.from && <span>{isAr ? 'يبدأ من' : 'From'}</span>}
              <b dir="ltr">{service.price.toLocaleString('en-US')}</b>
              <span>{service.monthly ? (isAr ? 'ريال شهريًا' : 'SAR a month') : isAr ? 'ريال' : 'SAR'}</span>
            </p>
            <p className="offer-note">{pick(service.priceNote, locale)}</p>
            <ul className="points">
              {service.points.map((point, index) => (
                <li key={index}>{pick(point, locale)}</li>
              ))}
            </ul>
            <a href={whatsappLink(profile.whatsapp, pick(service.ask, locale))} target="_blank" rel="noreferrer" className="b1">
              <WhatsAppIcon className="h-5 w-5" />
              {pick(ACT[service.id], locale)}
            </a>
          </article>
        ))}
      </section>

      {/* how an order goes */}
      <section className="band white">
        <Big title={isAr ? 'من أول رسالة' : 'From the first message'} accent={isAr ? 'إلى متجر جاهز' : 'to a ready store'} />
        <ol className="way">
          {STEPS.map((step, index) => (
            <li key={index}>
              <b aria-hidden="true">{isAr ? (index + 1).toLocaleString('ar-EG') : index + 1}</b>
              <h3>{pick(step.title, locale)}</h3>
              <p>{pick(step.text, locale)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* what we need, and what is paid elsewhere */}
      <section className="band pale">
        <div className="lists">
          <div>
            <h2>{isAr ? 'ما نحتاجه منك' : 'What we need from you'}</h2>
            <ul className="points">
              {NEEDS.map((line, index) => (
                <li key={index}>{pick(line, locale)}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{isAr ? 'ما لا يشمله السعر' : 'What the price does not cover'}</h2>
            <ul className="points">
              {NOT_INCLUDED.map((line, index) => (
                <li key={index}>{pick(line, locale)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* the ready-made themes */}
      <section className="band serv night">
        <Big title={isAr ? 'ثيم جاهز' : 'A ready-made theme'} accent={isAr ? 'تركّبه بنفسك' : 'you install yourself'}>
          <p className="lead">{isAr ? 'اختر ثيمًا من ثيماتنا لسلة أو زد، ولكل ثيم شرح مصوّر لأقسامه ومتاجر تجريبية تتصفحها قبل الشراء.' : 'Pick one of our Salla or Zid themes. Each has an illustrated guide to its sections and live demo stores to browse before buying.'}</p>
        </Big>
        <div className="act after">
          <Link href="/which-theme/" className="b2">
            {isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}
            <Arrow className="h-5 w-5" />
          </Link>
          <Link href="/landing-pages/" className="b2">
            {isAr ? 'صفحات هبوط جاهزة لزد' : 'Ready landing pages for Zid'}
            <Arrow className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="band white">
        <Big title={isAr ? 'أسئلة قبل' : 'Before you'} accent={isAr ? 'طلب الخدمة' : 'order'} />
        <Answers items={SERVICE_FAQ} />
        {profile.hours && (
          <p className="offer-hours">
            <WorkingHours hours={profile.hours} locale={locale} />
          </p>
        )}
      </section>
    </>
  );
}
