'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from './Door';
import { ChevronDown, ChevronLeft, ChevronRight, CirclePlay, ExternalLink, Eye, Lightbulb, Link2, Monitor, Search, ShoppingCart, Smartphone, Store, X } from 'lucide-react';
import type { PostCard } from '@/lib/content';
import type { Question } from '@/lib/faq';
import type { DocSection, Profile, StoreEntry, Theme } from '@/lib/types';
import { countOf, liveStores, marketUrl, offerText, pick, picture, PLATFORMS, SECTIONS, themeHeading, whatsappLink } from '@/lib/site';
import { PriceTag } from './PriceTag';
import type { Promo } from '@/lib/promos';
import { SCENES } from '@/lib/scenes';
import { tutorialsOf } from '@/lib/tutorials';
import { Annotated, MarkerLegend } from './Annotated';
import { dayText, PostCardLink } from './BlogViews';
import { WorkingHours } from './Hours';
import { hostOf, LiveBadge } from './Live';
import { PageHead } from './PageHead';
import { PhoneVideo } from './PhoneVideo';
import { Inline } from './Prose';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';
import { ThemePromo, ThemeVideos } from './Tutorials';

type Props = { profile: Profile; theme: Theme; stores: StoreEntry[]; posts: PostCard[]; questions: Question[]; promos: Promo[] };

/** A theme's guide: every section with its picture, what it is for and how to set it up. */
export function ThemeDocs(props: Props) {
  return (
    <Shell profile={props.profile} long>
      <Body {...props} />
    </Shell>
  );
}


const fold = (text: string) => text.toLowerCase().replace(/[ً-ْـ]/g, '');

const LOOKS = { one: 'شكل واحد', two: 'شكلين', few: 'أشكال', many: 'شكلاً', en: ['look', 'looks'] as [string, string] };

function Body({ profile, theme, stores, posts: allPosts, questions, promos }: Props) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const posts = isAr ? allPosts : allPosts.filter((post) => post.english);
  const platform = PLATFORMS[theme.platform];
  const name = pick(theme.name, locale);
  const heading = themeHeading(theme, locale);
  useEnglishTitle(`${pick(theme.name, 'en')} theme guide`);
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const [active, setActive] = useState('');

  // the search: a section stays when its title, text, steps or option names hold the words
  const groups = useMemo(() => {
    const words = fold(query.trim());
    if (!words) return theme.groups;
    const holds = (section: DocSection) =>
      fold(
        [
          pick(section.title, locale),
          pick(section.text, locale),
          ...((locale === 'en' ? section.steps?.en : section.steps?.ar) ?? section.steps?.ar ?? []),
          ...(section.settings ?? []).flatMap((setting) => [setting.label, setting.label_en ?? '', pick(setting.note, locale)]),
        ].join(' ')
      ).includes(words);
    return theme.groups.map((group) => ({ ...group, sections: group.sections.filter(holds) })).filter((group) => group.sections.length > 0);
  }, [query, theme.groups, locale]);

  // which section the reader is at, for the list of contents
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen) setActive(seen.target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    document.querySelectorAll('[data-doc-section]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [groups]);

  // the enlarged picture closes with Escape
  useEffect(() => {
    if (!zoom) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  const total = theme.groups.reduce((sum, group) => sum + group.sections.length, 0);
  const help = whatsappLink(profile.whatsapp, isAr ? `مرحباً، أحتاج مساعدة في ثيم ${pick(theme.name, 'ar')}` : `Hello, I need help with the ${pick(theme.name, 'en')} theme`);
  /** The theme's page in the platform's theme market (in the reader's language), where it is bought. */
  const buy = marketUrl(theme, locale);
  const market = isAr ? `سوق ثيمات ${pick(platform.name, 'ar')}` : `the ${pick(platform.name, 'en')} theme market`;
  const setup = whatsappLink(profile.whatsapp, isAr ? `مرحباً، أريد تجهيز متجري بثيم ${pick(theme.name, 'ar')}` : `Hello, I would like my store set up with the ${pick(theme.name, 'en')} theme`);
  /** The live demo stores: real stores on the platform that run the theme. */
  const demos = (theme.demos ?? []).filter((demo) => demo.url);
  /** The looks and demo stores shown as cards under the theme's name: those with a picture or a live address. */
  const looks = (theme.demos ?? []).filter((demo) => demo.url || (isAr ? demo.image : demo.image_en));
  /** The live demo store the phone recording shows, when there is one. */
  const filmed = theme.video ? theme.demos?.[theme.video.demo] : undefined;
  /** The theme's tutorial videos: they play in the guide, under the theme's name. */
  const videos = tutorialsOf(theme.slug);

  return (
    <div className="container-px pb-10 pt-12">
      <PageHead tone={SCENES[theme.slug]?.light ? 'light' : 'dark'} ground={SCENES[theme.slug]?.ground}>
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex flex-wrap items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <Link keep href={`/platform/${theme.platform}/`} className="hover:text-white">
          {pick(platform.name, locale)}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{name}</span>
      </nav>

      {/* the theme */}
      <header className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <span className="section-tag" style={{ color: platform.color, borderColor: `${platform.color}55`, background: `${platform.color}18` }}>
            {isAr ? `ثيم ${pick(platform.name, locale)}` : `${pick(platform.name, locale)} theme`}
          </span>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">
            {heading.lead}
            {heading.rest && <span className="mt-3 block text-lg font-semibold leading-relaxed text-brand-300 sm:text-xl"> {heading.rest}</span>}
          </h1>
          {!heading.rest && theme.tagline && <p className="mt-2 text-lg text-brand-300">{pick(theme.tagline, locale)}</p>}
          {theme.summary && <p className="mt-4 leading-relaxed text-white/65">{pick(theme.summary, locale)}</p>}
          {buy && theme.price ? (
            <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <PriceTag theme={theme} locale={locale} big />
            </p>
          ) : null}
          {buy && (
            <p className="mt-3">
              <a href={buy} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-sm text-white/70 underline decoration-white/25 underline-offset-4 hover:text-white">
                <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                {isAr ? `متاح الآن في ${market}` : `Available now on ${market}`}
              </a>
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {buy && (
              <a href={buy} target="_blank" rel="noopener" className="btn btn-primary" title={isAr ? `اشترِ الثيم من ${market}` : `Buy the theme on ${market}`}>
                <ShoppingCart className="h-4 w-4" />
                {isAr ? 'اشترِ الثيم' : 'Buy the theme'}
              </a>
            )}
            {demos.length > 0 && (
              <a href="#previews" className="btn btn-ghost">
                <Eye className="h-4 w-4" />
                {isAr ? `جرّبه على ${liveStores(demos.length, 'ar')}` : `Try it on ${liveStores(demos.length, 'en')}`}
              </a>
            )}
            {videos.length > 0 && (
              <a href="#video" className="btn btn-ghost">
                <CirclePlay className="h-4 w-4" />
                {isAr ? 'شرح بالفيديو' : 'Video tutorial'}
              </a>
            )}
            <a href="#guide" className={`btn ${buy ? 'btn-ghost' : 'btn-primary'}`}>
              {isAr ? 'شرح الثيم' : 'The guide'} · {countOf(total, locale, SECTIONS)}
            </a>
            {stores.length > 0 && (
              <a href="#stores" className="btn btn-ghost">
                <Store className="h-4 w-4" />
                {isAr ? 'متاجر فعّلت الثيم' : 'Stores using it'}
              </a>
            )}
          </div>
        </div>
        {theme.cover && (
          <button
            type="button"
            onClick={() => setZoom({ src: picture(theme.cover, locale, theme.cover_en), alt: name })}
            className="card overflow-hidden transition hover:border-white/25"
            aria-label={isAr ? 'تكبير صورة الثيم' : 'Enlarge the theme picture'}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={picture(theme.cover, locale, theme.cover_en)} alt={name} width={theme.cover_size?.[0]} height={theme.cover_size?.[1]} className="max-h-[26rem] w-full object-cover object-top" />
          </button>
        )}
      </header>
      </PageHead>

      {/* the theme's tutorial videos: how to install it and set it up, chapter by chapter */}
      {videos.length > 0 && <ThemeVideos tutorials={videos} color={platform.color} />}

      {/* the theme's advert: the whole theme in under a minute */}
      {promos.map((promo) => (
        <ThemePromo key={promo.youtube} promo={promo} color={platform.color} buy={buy} preview={demos[0]?.url} />
      ))}

      {/* the theme on a phone: a short recording of one live demo store */}
      {filmed?.url && theme.video && (
        <section id="phone" className="mt-12 scroll-mt-28">
          <div className="card grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:gap-12">
            <PhoneVideo video={theme.video} label={pick(filmed.label, locale)} isAr={isAr} />
            <div>
              <h2 className="flex items-center gap-3 text-2xl font-black sm:text-3xl">
                <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
                {isAr ? `${name} على الجوال` : `${name} on a phone`}
              </h2>
              <p className="mt-4 text-lg leading-loose text-white/75">
                {isAr
                  ? `تسجيل من شاشة جوال لمتجر «${pick(filmed.label, 'ar')}» التجريبي: الصفحة الرئيسية، ثم صفحة منتج.`
                  : `A recording from a phone screen of the «${pick(filmed.label, 'en')}» demo store: the home page, then a product page.`}
              </p>
              <p className="mt-3 leading-relaxed text-white/55">
                {isAr
                  ? 'أغلب زوّار المتاجر يتسوّقون من الجوال، فافتح المتجر نفسه من جوالك وجرّب القائمة وصفحة المنتج والسلة.'
                  : 'Most store visitors shop on their phones, so open the store itself on yours and try the menu, a product page and the cart.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {buy && (
                  <a href={buy} target="_blank" rel="noopener" className="btn btn-primary" title={isAr ? `اشترِ الثيم من ${market}` : `Buy the theme on ${market}`}>
                    <ShoppingCart className="h-4 w-4" />
                    {isAr ? 'اشترِ الثيم' : 'Buy the theme'}
                    {theme.price ? ` · ${offerText(theme, locale)}` : ''}
                  </a>
                )}
                <a href={filmed.url} target="_blank" rel="noopener" className="btn btn-ghost">
                  <Smartphone className="h-4 w-4" />
                  {isAr ? 'افتح المتجر التجريبي' : 'Open the demo store'}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* the live demo stores — or, before the theme is public, its looks — each with its picture */}
      {looks.length > 0 && (
        <section id="previews" className="mt-12 scroll-mt-28">
          <h2 className="mb-2 flex items-center gap-3 text-2xl font-black">
            <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
            {demos.length > 0
              ? isAr
                ? `جرّب ${name} على ${liveStores(demos.length, 'ar')}`
                : `Try ${name} on ${liveStores(demos.length, 'en')}`
              : looks.length === 1
                ? isAr
                  ? 'معاينة الثيم'
                  : 'The theme at a glance'
                : isAr
                  ? `الثيم في ${countOf(looks.length, 'ar', LOOKS)}`
                  : `The theme in ${countOf(looks.length, 'en', LOOKS)}`}
          </h2>
          {demos.length > 0 && (
            <p className="mb-5 max-w-3xl text-sm leading-relaxed text-white/60">
              {isAr
                ? `${demos.length > 1 ? `متاجر حقيقية على ${pick(platform.name, 'ar')} تعمل بثيم ${name}، كل متجر لنشاط مختلف. افتحها` : `متجر حقيقي على ${pick(platform.name, 'ar')} يعمل بثيم ${name}. افتحه`} من جوالك أو الكمبيوتر، وتصفّح الأقسام وصفحات المنتجات كما سيراها عملاؤك.`
                : `${demos.length > 1 ? `Real ${pick(platform.name, 'en')} stores running ${name}, each for a different kind of store. Open them` : `A real ${pick(platform.name, 'en')} store running ${name}. Open it`} on your phone or computer and browse the sections and product pages as your customers will.`}
            </p>
          )}
          <ul className={`grid gap-5 ${demos.length === 0 ? 'mt-5' : ''} ${looks.length >= 3 ? 'md:grid-cols-3' : looks.length === 2 ? 'md:grid-cols-2' : ''}`}>
            {looks.map((look, index) => {
              const label = pick(look.label, locale);
              const shot = (isAr ? look.image : look.image_en) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={picture(look.image, locale, look.image_en)}
                  alt={look.url ? (isAr ? `متجر ${label} التجريبي` : `The ${label} demo store`) : label}
                  width={look.image_size?.[0]}
                  height={look.image_size?.[1]}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <span className="grid aspect-[16/10] w-full place-items-center" style={{ background: `linear-gradient(135deg, ${platform.color}33, transparent)` }}>
                  <Store className="h-10 w-10" style={{ color: platform.color }} />
                </span>
              );
              return (
                <li key={index} className="card group flex flex-col overflow-hidden">
                  {look.url ? (
                    // a live store's picture opens the store itself
                    <a href={look.url} target="_blank" rel="noopener" className="relative block overflow-hidden" aria-label={isAr ? `افتح متجر ${label} التجريبي` : `Open the ${label} demo store`}>
                      {shot}
                      <LiveBadge isAr={isAr} />
                    </a>
                  ) : look.image ? (
                    <button type="button" onClick={() => setZoom({ src: picture(look.image, locale, look.image_en), alt: label })} className="block overflow-hidden" aria-label={isAr ? `تكبير صورة ${label}` : `Enlarge the picture of ${label}`}>
                      {shot}
                    </button>
                  ) : (
                    shot
                  )}
                  {/* the button sits on its own line, so cards in a row match whatever the name's length */}
                  <div className="flex flex-1 flex-col items-start gap-3 p-4">
                    <div className="w-full min-w-0">
                      <h3 className="font-bold text-white">{label}</h3>
                      {look.url && (
                        <span dir="ltr" className={`mt-0.5 block truncate font-mono text-xs text-white/40 ${isAr ? 'text-right' : 'text-left'}`}>
                          {hostOf(look.url)}
                        </span>
                      )}
                    </div>
                    {look.url ? (
                      <a href={look.url} target="_blank" rel="noopener" className="btn btn-ghost mt-auto px-4 py-2">
                        <ExternalLink className="h-4 w-4" />
                        {isAr ? 'افتح المتجر' : 'Open the store'}
                      </a>
                    ) : (
                      <span className="mt-auto rounded-lg border border-dashed border-white/10 px-3 py-1.5 text-xs text-white/45">{pick(look.note, locale) || (isAr ? 'المعاينة قريباً' : 'Preview soon')}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {demos.length > 0 && (
            <p className="mt-4 text-xs leading-relaxed text-white/45">
              {isAr ? 'متاجر تجريبية من GT-THEMES لعرض الثيم، وليست متاجر عملاء. ' : 'Demo stores by GT-THEMES to show the theme, not client stores. '}
              <Link href="/demos/" className="font-semibold text-brand-300 underline decoration-brand-400/40 underline-offset-4 hover:text-brand-200">
                {isAr ? 'كل المتاجر التجريبية' : 'All demo stores'}
              </Link>
              {stores.length === 0 && (
                <>
                  {' · '}
                  <a href={help} target="_blank" rel="noreferrer" className="underline decoration-white/20 underline-offset-4 hover:text-white">
                    {isAr ? 'فعّلت الثيم على متجرك؟ أرسل رابطه لنضيفه هنا' : 'Running it on your store? Send its address to be listed'}
                  </a>
                </>
              )}
            </p>
          )}
        </section>
      )}

      {theme.highlights && theme.highlights.length > 0 && (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {theme.highlights.map((item, index) => (
            <li key={index} className="card flex items-start gap-3 p-4 text-sm text-white/75">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: platform.color }} />
              {pick(item, locale)}
            </li>
          ))}
        </ul>
      )}

      {/* what merchants ask before buying: folded answers, all in the page for search engines */}
      {questions.length > 0 && (
        <section id="before-you-buy" className="mt-12 scroll-mt-28">
          <h2 className="mb-5 flex items-center gap-3 text-2xl font-black">
            <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
            {isAr ? `أسئلة قبل شراء ثيم ${name}` : `Before you buy ${name}`}
          </h2>
          {/* overflow-clip, not -hidden: a hidden overflow makes a scroll container, and a link to the first questions would land under the menu */}
          <div className="card divide-y divide-white/10 overflow-clip">
            {questions.map((question) => (
              <BuyerQuestion key={question.id} question={question} />
            ))}
          </div>
        </section>
      )}

      {/* the guide */}
      <div id="guide" className="mt-14 scroll-mt-28 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10">
        <aside className="mb-8 lg:mb-0">
          <div className="lg:sticky lg:top-28">
            <label className="relative block">
              <span className="sr-only">{isAr ? 'ابحث في الشرح' : 'Search the guide'}</span>
              <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 ltr:left-4 rtl:right-4" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={isAr ? 'ابحث عن قسم أو إعداد…' : 'Search a section or an option…'}
                className="field ltr:pl-11 rtl:pr-11"
              />
            </label>
            <nav aria-label={isAr ? 'محتويات الشرح' : 'Guide contents'} className="mt-4 max-h-[60vh] overflow-y-auto pe-1 max-lg:hidden">
              {groups.map((group) => (
                <div key={group.id} className="mb-4">
                  <div className="mb-1.5 text-xs font-bold text-white/40">{pick(group.title, locale)}</div>
                  <ul className="space-y-0.5 border-s border-white/10">
                    {group.sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className={`-ms-px block border-s py-1.5 ps-3 text-sm transition ${
                            active === section.id ? 'border-brand-400 font-semibold text-white' : 'border-transparent text-white/55 hover:text-white'
                          }`}
                        >
                          {pick(section.title, locale)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            {/* on a phone the list is a menu */}
            <select
              aria-label={isAr ? 'انتقل إلى قسم' : 'Jump to a section'}
              className="field mt-3 lg:hidden"
              value=""
              onChange={(event) => {
                const target = document.getElementById(event.target.value);
                if (target) target.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <option value="">{isAr ? 'انتقل إلى قسم…' : 'Jump to a section…'}</option>
              {groups.map((group) => (
                <optgroup key={group.id} label={pick(group.title, locale)}>
                  {group.sections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {pick(section.title, locale)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </aside>

        <div className="min-w-0">
          {groups.length === 0 && <p className="card p-8 text-center text-white/50">{isAr ? 'لا يوجد قسم بهذا الاسم. جرّب كلمة أخرى.' : 'No section matches. Try another word.'}</p>}
          {groups.map((group) => (
            <section key={group.id} className="mb-12">
              <h2 className="mb-5 flex items-center gap-3 text-2xl font-black">
                <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
                {pick(group.title, locale)}
              </h2>
              {group.kind === 'faq' ? (
                <div className="card divide-y divide-white/10 overflow-clip">
                  {group.sections.map((section) => (
                    <QuestionRow key={section.id} section={section} onZoom={setZoom} unfolded={query.trim() !== ''} />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {group.sections.map((section) => (
                    <SectionCard key={section.id} section={section} onZoom={setZoom} />
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* after the guide: buy the theme, or have the store set up with it */}
          {buy && (
            <div className="card mb-10 flex flex-col items-center gap-4 p-7 text-center sm:flex-row sm:text-start" style={{ borderColor: `${platform.color}55` }}>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white">{isAr ? `ابدأ متجرك بثيم ${name}` : `Start your store with ${name}`}</h3>
                <p className="mt-1 text-sm text-white/55">
                  {isAr ? `اشترِ الثيم من ${market}، أو اطلب تجهيز متجرك به بالكامل.` : `Buy the theme on ${market}, or have your whole store set up with it.`}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <a href={buy} target="_blank" rel="noopener" className="btn btn-primary">
                  <ShoppingCart className="h-4 w-4" />
                  {isAr ? 'اشترِ الثيم' : 'Buy the theme'}
                </a>
                <a href={setup} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  <WhatsAppIcon className="h-4 w-4 text-[#25d366]" />
                  {isAr ? 'تجهيز المتجر' : 'Store setup'}
                </a>
              </div>
            </div>
          )}

          {/* the updates merchants received */}
          {theme.changelog && theme.changelog.length > 0 && (
            <section id="updates" className="scroll-mt-28">
              <h2 className="mb-5 flex items-center gap-3 text-2xl font-black">
                <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
                {isAr ? 'سجل التحديثات' : 'What’s new'}
              </h2>
              <ol className="card divide-y divide-white/10 overflow-hidden">
                {theme.changelog.map((update) => (
                  <li key={update.date} className="grid gap-3 p-5 sm:grid-cols-[10.5rem_1fr] sm:gap-6 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2 sm:block">
                      <time dateTime={update.date} className="font-bold text-white">
                        {dayText(update.date, locale)}
                      </time>
                      {update.version && (
                        <span dir="ltr" className="inline-block rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/70 sm:mt-1.5 sm:block sm:w-fit">
                          v{update.version}
                        </span>
                      )}
                    </div>
                    <ul className="space-y-2">
                      {update.notes.map((note, index) => (
                        <li key={index} className="flex gap-2.5 text-sm leading-relaxed text-white/70">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: platform.color }} />
                          <span>{pick(note, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* stores running the theme: shown once there is one */}
          {stores.length > 0 && (
            <section id="stores" className="mt-12 scroll-mt-28">
              <h2 className="mb-5 flex items-center gap-3 text-2xl font-black">
                <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
                {isAr ? 'متاجر فعّلت الثيم' : 'Stores using this theme'}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {stores.map((store) => (
                  <li key={store.id}>
                    <a href={store.url} target="_blank" rel="noreferrer" className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-white/25">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: `${platform.color}2b`, color: platform.ink }}>
                        <Store className="h-6 w-6" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold text-white">{store.name}</span>
                        {store.note && (isAr || !/[\u0600-\u06ff]/.test(store.note)) && <span className="block truncate text-sm text-white/55">{store.note}</span>}
                        <span dir="ltr" className="block truncate text-xs text-white/40">
                          {store.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                        </span>
                      </span>
                      <ExternalLink className="h-4 w-4 shrink-0 text-white/40" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-white/45">
                <a href={help} target="_blank" rel="noreferrer" className="underline decoration-white/20 underline-offset-4 hover:text-white">
                  {isAr ? 'فعّلت الثيم على متجرك؟ أرسل رابطه ليظهر هنا' : 'Running it on your store? Send its address to be listed'}
                </a>
              </p>
            </section>
          )}

          {/* articles that go with the theme */}
          {posts.length > 0 && (
            <section id="articles" className="mt-12 scroll-mt-28">
              <h2 className="mb-5 flex items-center gap-3 text-2xl font-black">
                <span className="h-6 w-1.5 rounded-full" style={{ background: platform.color }} />
                {isAr ? 'مقالات تفيدك' : 'Helpful articles'}
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {posts.map((post) => (
                  <PostCardLink key={post.slug} post={post} />
                ))}
              </div>
            </section>
          )}

          <div className="card mt-10 flex flex-col items-center gap-4 p-7 text-center sm:flex-row sm:text-start">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white">{isAr ? 'لم تجد ما تبحث عنه؟' : 'Did not find what you need?'}</h3>
              <p className="mt-1 text-sm text-white/55">{isAr ? 'اسأل مباشرة على واتساب وسنساعدك في إعداد الثيم.' : 'Ask directly on WhatsApp and we will help you set the theme up.'}</p>
              {profile.hours && (
                <p className="mt-3 text-xs text-white/50">
                  <WorkingHours hours={profile.hours} locale={locale} className="sm:justify-start" />
                </p>
              )}
            </div>
            <a href={help} target="_blank" rel="noreferrer" className="btn bg-[#25d366] text-[#06270f] hover:bg-[#1fbe5c]">
              <WhatsAppIcon className="h-5 w-5" />
              {isAr ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
            </a>
          </div>
        </div>
      </div>

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoom.alt}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setZoom(null)}
        >
          <button
            type="button"
            autoFocus
            onClick={() => setZoom(null)}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="absolute top-4 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/60 text-snow ltr:right-4 rtl:left-4"
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom.src} alt={zoom.alt} className="max-h-full max-w-full rounded-xl object-contain" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

function SectionCard({ section, onZoom }: { section: DocSection; onZoom: (picture: { src: string; alt: string }) => void }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const [phone, setPhone] = useState(false);
  const title = pick(section.title, locale);
  // English shows only the pictures that exist with English words on them
  const desk = isAr || section.image_en ? section.image : undefined;
  const hand = isAr || section.image_mobile_en ? section.image_mobile : undefined;
  const file = phone && hand ? hand : desk || hand;
  const showsPhone = Boolean(file) && file === hand;
  const english = showsPhone ? section.image_mobile_en : section.image_en;
  const src = picture(file, locale, english);
  // the arrows belong to the desktop picture
  const markers = !showsPhone ? (section.markers ?? []) : [];
  const [width, height] = (!isAr && english) || (showsPhone ? section.image_mobile_size : section.image_size) || [];
  // The picture's place is kept before it loads: as wide as the card allows, never taller than
  // the limit (in rem) nor wider than the picture really is, always in its own proportions.
  const limit = markers.length > 0 ? 40 : 34;
  const room = width && height ? { aspectRatio: `${width} / ${height}`, width: `min(100%, ${width}px, ${((limit * width) / height).toFixed(2)}rem)` } : undefined;

  return (
    <article id={section.id} data-doc-section className="card scroll-mt-28 overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <div className="flex items-center gap-2">
          {desk && hand && (
            <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setPhone(false)}
                aria-pressed={!phone}
                aria-label={isAr ? 'عرض سطح المكتب' : 'Desktop view'}
                className={`grid h-7 w-7 place-items-center rounded-full transition ${!phone ? 'bg-brand-600 text-snow' : 'text-white/50 hover:text-white'}`}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPhone(true)}
                aria-pressed={phone}
                aria-label={isAr ? 'عرض الجوال' : 'Phone view'}
                className={`grid h-7 w-7 place-items-center rounded-full transition ${phone ? 'bg-brand-600 text-snow' : 'text-white/50 hover:text-white'}`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
          )}
          <a href={`#${section.id}`} aria-label={isAr ? `رابط قسم ${title}` : `Link to ${title}`} className="grid h-8 w-8 place-items-center rounded-full text-white/35 hover:bg-white/5 hover:text-white">
            <Link2 className="h-4 w-4" />
          </a>
        </div>
      </header>

      {file && (
        <button
          type="button"
          onClick={() => onZoom({ src: src, alt: title })}
          className="block w-full border-b border-white/10 bg-black/30 text-center"
          aria-label={isAr ? `تكبير صورة ${title}` : `Enlarge the picture of ${title}`}
        >
          {markers.length > 0 && isAr ? (
            <Annotated src={src} alt={title} markers={markers} width={width} height={height} style={room} className={room ? 'block h-auto max-w-full' : 'block h-auto max-h-[40rem] w-auto max-w-full'} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={title}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              style={room}
              className={`mx-auto block h-auto max-w-full ${room ? '' : 'max-h-[34rem] w-auto'} ${showsPhone ? 'my-4' : ''}`}
            />
          )}
        </button>
      )}

      <div className="space-y-6 p-5 sm:p-6">
        {markers.length > 0 && (
          <div>
            <h4 className="mb-3 text-sm font-bold text-brand-300">{isAr ? 'على الصورة' : 'What to look at'}</h4>
            <MarkerLegend markers={markers} locale={locale} plain={!isAr} />
          </div>
        )}
        <SectionNotes section={section} />
      </div>
    </article>
  );
}

/** What a section's card says under its picture: the explanation, the steps, the options, the tip. */
function SectionNotes({ section }: { section: DocSection }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const steps = (locale === 'en' ? section.steps?.en : undefined) ?? section.steps?.ar ?? [];
  const settings = section.settings ?? [];

  return (
    <>
      {section.text && <p className="leading-relaxed text-white/75">{pick(section.text, locale)}</p>}

      {steps.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-bold text-brand-300">{isAr ? 'طريقة الإعداد' : 'How to set it up'}</h4>
          <ol className="space-y-2.5">
            {steps.map((step, index) => (
              <li key={index} className="flex gap-3 text-sm leading-relaxed text-white/75">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/20 text-xs font-bold text-brand-200">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {settings.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-bold text-brand-300">{isAr ? 'أهم الإعدادات' : 'The options that matter'}</h4>
          <dl className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
            {settings.map((setting, index) => (
              <div key={index} className="grid gap-1 bg-white/[0.02] px-4 py-3 sm:grid-cols-[minmax(0,13rem)_1fr] sm:gap-4">
                <dt className="text-sm font-semibold text-white">
                  {(!isAr && setting.label_en) || setting.label}
                </dt>
                <dd className="text-sm leading-relaxed text-white/60">{pick(setting.note, locale)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {section.tip && (
        <p className="flex gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-relaxed text-amber-100/85">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <span>{pick(section.tip, locale)}</span>
        </p>
      )}
    </>
  );
}

/** A common question: the question is a button, the answer unfolds under it. */
function QuestionRow({ section, onZoom, unfolded }: { section: DocSection; onZoom: (picture: { src: string; alt: string }) => void; unfolded: boolean }) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const title = pick(section.title, locale);
  const shown = open || unfolded;

  // a link to the question — from the list of contents or from outside — opens it
  useEffect(() => {
    const check = () => {
      if (window.location.hash === `#${section.id}`) setOpen(true);
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [section.id]);

  return (
    <div id={section.id} data-doc-section className="scroll-mt-28">
      <h3>
        <button
          type="button"
          aria-expanded={shown}
          aria-controls={`${section.id}-answer`}
          onClick={() => setOpen(!shown)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start font-bold text-white transition hover:bg-white/[0.03] sm:px-6"
        >
          <span>{title}</span>
          <ChevronDown className={`h-5 w-5 shrink-0 text-brand-300 transition-transform ${shown ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      {/* the answer stays in the page while folded, so search engines read it too */}
      <div id={`${section.id}-answer`} hidden={!shown} className="space-y-6 px-5 pb-6 sm:px-6">
        {section.image && (locale === 'ar' || section.image_en) && (
          <button type="button" onClick={() => onZoom({ src: picture(section.image, locale, section.image_en), alt: title })} className="block overflow-hidden rounded-xl border border-white/10 bg-black/30" aria-label={locale === 'ar' ? `تكبير صورة ${title}` : `Enlarge the picture of ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={picture(section.image, locale, section.image_en)} alt={title} width={section.image_size?.[0]} height={section.image_size?.[1]} loading="lazy" decoding="async" className="block h-auto max-h-[26rem] w-auto max-w-full" />
          </button>
        )}
        <SectionNotes section={section} />
      </div>
    </div>
  );
}

/** A question asked before buying: folded like the guide's questions, its short answer may hold links. */
function BuyerQuestion({ question }: { question: Question }) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);

  // a link to the question opens it
  useEffect(() => {
    const check = () => {
      if (window.location.hash === `#${question.id}`) setOpen(true);
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [question.id]);

  return (
    <div id={question.id} className="scroll-mt-28">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${question.id}-answer`}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start font-bold text-white transition hover:bg-white/[0.03] sm:px-6"
        >
          <span>{pick(question.q, locale)}</span>
          <ChevronDown className={`h-5 w-5 shrink-0 text-brand-300 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      <p id={`${question.id}-answer`} hidden={!open} className="px-5 pb-5 leading-relaxed text-white/70 sm:px-6">
        <Inline text={pick(question.a, locale)} />
      </p>
    </div>
  );
}
