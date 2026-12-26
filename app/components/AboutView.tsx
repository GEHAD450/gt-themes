'use client';

import Link from 'next/link';
import { Briefcase, Check, ChevronLeft, ChevronRight, Mail } from 'lucide-react';
import type { ThemeCard } from '@/lib/content';
import type { Profile } from '@/lib/types';
import { iconOf } from '@/lib/icons';
import { countOf, pick, PLATFORMS, SECTIONS, whatsappLink } from '@/lib/site';
import { WorkingHours } from './Hours';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';

/** «من نحن»: who builds the themes, what GT-THEMES offers and how it works with merchants. */
export function AboutView({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  return (
    <Shell profile={profile}>
      <Body profile={profile} themes={themes} />
    </Shell>
  );
}

/** A line in which the words between two pairs of stars (**like this**) stand out. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, index) =>
        index % 2 ? (
          <strong key={index} className="font-black text-brand-200">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-5 flex items-center gap-3 text-2xl font-black">
      <span className="h-6 w-1.5 rounded-full bg-brand-400" />
      {children}
    </h2>
  );
}

function Body({ profile, themes }: { profile: Profile; themes: ThemeCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('About us');
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  const whatsapp = whatsappLink(profile.whatsapp, pick(profile.whatsapp_message, locale));
  const services = profile.services ?? [];
  const features = profile.features ?? [];
  const points = profile.bio_points ?? [];

  return (
    <div className="container-px max-w-4xl pb-10 pt-12">
      <PageHead film="orbit">
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{isAr ? 'من نحن' : 'About us'}</span>
      </nav>

      <header className="mt-6">
        <span className="section-tag">{isAr ? 'من نحن' : 'About us'}</span>
        <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{isAr ? `من وراء ${profile.brand}` : `Behind ${profile.brand}`}</h1>
        <p className="mt-5 text-lg leading-loose text-white/75">
          {isAr
            ? `${profile.brand} علامة لثيمات متاجر سلة وزد ولتجهيز المتاجر، يقف وراءها ${pick(profile.name, 'ar')}.`
            : `${profile.brand} makes themes for Salla and Zid stores and sets stores up. It is run by ${pick(profile.name, 'en')}.`}
        </p>
        <p className="mt-4 text-xl font-semibold leading-loose text-white/85">
          <Rich text={pick(profile.bio, locale)} />
        </p>
        {points.length > 0 && (
          <ul className="mt-6 space-y-3">
            {points.map((point, index) => (
              <li key={index} className="flex items-start gap-3 text-white/75">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-200">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="leading-relaxed">{pick(point, locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </header>
      </PageHead>

      {services.length > 0 && (
        <section className="mt-14">
          <Heading>{isAr ? 'ما نقدّمه' : 'What we do'}</Heading>
          <ul className="grid gap-4 sm:grid-cols-2">
            {services.map((service, index) => {
              const Icon = iconOf(service.icon);
              return (
                <li key={index} className="card flex gap-4 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-bold text-white">{pick(service.title, locale)}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-white/60">{pick(service.text, locale)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {themes.length > 0 && (
        <section className="mt-14">
          <Heading>{isAr ? 'ثيماتنا' : 'Our themes'}</Heading>
          <ul className="card divide-y divide-white/10 overflow-hidden">
            {themes.map((theme) => {
              const platform = PLATFORMS[theme.platform];
              return (
                <li key={theme.slug}>
                  <Link href={`/theme/${theme.slug}/`} className="group flex flex-col gap-1 p-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white group-hover:text-brand-200">{pick(theme.name, locale)}</span>
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0a0a0f]" style={{ background: platform.color }}>
                          {pick(platform.name, locale)}
                        </span>
                      </span>
                      {theme.tagline && <span className="mt-1 block text-sm text-white/55">{pick(theme.tagline, locale)}</span>}
                    </span>
                    <span className="shrink-0 text-xs text-white/45">{isAr ? `شرح ${countOf(theme.sections, 'ar', SECTIONS)}` : `${countOf(theme.sections, 'en', SECTIONS)} explained`}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {features.length > 0 && (
        <section className="mt-14">
          <Heading>{isAr ? 'كيف نعمل' : 'How we work'}</Heading>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = iconOf(feature.icon);
              return (
                <li key={index} className="card p-5">
                  <Icon className="h-6 w-6 text-brand-300" />
                  <h3 className="mt-3 font-bold text-white">{pick(feature.title, locale)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/55">{pick(feature.text, locale)}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-bold text-white">
            <Briefcase className="h-5 w-5 text-brand-300" />
            {isAr ? 'الخبرة' : 'Experience'}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            {profile.experience.map((item, index) => (
              <li key={index} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                <span>{pick(item, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-bold text-white">{isAr ? 'الأدوات' : 'Tools'}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span key={skill} dir="ltr" className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="card mt-14 p-8 text-center">
        <h2 className="text-2xl font-black">{isAr ? 'تواصل معنا' : 'Get in touch'}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/55">
          {isAr ? 'سؤالك يصل مباشرة إلى من بنى الثيم نفسه.' : 'Your question goes straight to the person who built the theme.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn bg-[#25d366] text-[#06270f] hover:bg-[#1fbe5c]">
            <WhatsAppIcon className="h-5 w-5" />
            {isAr ? 'واتساب' : 'WhatsApp'}
          </a>
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="btn btn-ghost">
              <Mail className="h-4 w-4" />
              {isAr ? 'البريد الإلكتروني' : 'Email'}
            </a>
          )}
        </div>
        {profile.hours && (
          <div className="mt-6 text-sm text-white/60">
            <WorkingHours hours={profile.hours} locale={locale} />
          </div>
        )}
      </section>
    </div>
  );
}
