'use client';

import { useEffect, useRef, useState } from 'react';
import Link from './Door';
import { BookOpen, ChevronLeft, ChevronRight, CirclePlay, Clock, ListVideo, Play, ShoppingCart, Youtube } from 'lucide-react';
import { PLATFORM_GUIDES } from '@/lib/guides';
import type { Platform, Profile, Text } from '@/lib/types';
import { countOf, offerText, pick, picture, PLATFORMS } from '@/lib/site';
import { clockOf, embedUrl, TUTORIALS, TUTORIALS_PAGE, watchUrl, type Tutorial } from '@/lib/tutorials';
import type { Promo } from '@/lib/promos';
import { Answers } from './Answers';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale } from './Shell';

/** What the video pages need to know about a theme: its name, and where it is bought. */
export interface TutorialTheme {
  slug: string;
  name: Text;
  /** Its page in the platform's theme market, in Arabic (none while it is not on sale). */
  store_url?: string;
  price?: number;
}

const CHAPTERS = { one: 'فصل واحد', two: 'فصلان', few: 'فصول', many: 'فصلاً', en: ['chapter', 'chapters'] as [string, string] };

/** A jump in the video: the second, and a count so the same chapter can be played twice. */
type Seek = { at: number; n: number };

/** Plays the video from a chapter: moves the player there and brings it into view. */
function useSeek() {
  const [seek, setSeek] = useState<Seek | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const play = (at: number) => {
    setSeek((last) => ({ at, n: (last?.n ?? 0) + 1 }));
    box.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return { seek, box, play };
}

/**
 * The YouTube player, in the page's own HTML so search engines find the video on the page. A chapter's
 * time starts it from that second; on the video's own page so does the address (`?t=17`: the key
 * moments search engines link to).
 */
function Player({ tutorial, title, seek, eager, fromAddress }: { tutorial: Tutorial; title: string; seek: Seek | null; eager?: boolean; fromAddress?: boolean }) {
  const { locale } = useLocale();
  const [start, setStart] = useState(0);
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (!fromAddress) return;
    const at = Math.floor(Number(new URLSearchParams(window.location.search).get('t')) || 0);
    if (at > 0 && at < tutorial.seconds) setStart(at);
  }, [fromAddress, tutorial.seconds]);
  const at = seek ? seek.at : start;
  const src = `${embedUrl(tutorial.youtube)}?rel=0&playsinline=1${at > 0 ? `&start=${at}` : ''}${seek || pressed ? '&autoplay=1' : ''}`;
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/40">
      {/* a new player for every jump: changing the address of the same one would add a step to the browser's Back */}
      <iframe
        key={`${seek?.n ?? 0}-${start}-${pressed}`}
        src={src}
        title={title}
        loading={eager ? 'eager' : 'lazy'}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
      {/* our own cover over the player, sharp and in the reader's language, until it is pressed */}
      {!seek && !pressed && (
        <button type="button" onClick={() => setPressed(true)} aria-label={locale === 'ar' ? `تشغيل الفيديو: ${title}` : `Play the video: ${title}`} className="absolute inset-0 h-full w-full bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={picture(tutorial.poster, locale, [1280, 720])} alt="" width={1280} height={720} loading={eager ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-cover" />
        </button>
      )}
    </div>
  );
}

/** The chapters: each one's time plays the video from there; `detailed` adds what the chapter shows. */
function Chapters({ tutorial, onPlay, detailed }: { tutorial: Tutorial; onPlay: (at: number) => void; detailed?: boolean }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  return (
    <ol className={detailed ? 'space-y-6' : 'space-y-2'}>
      {tutorial.chapters.map((chapter) => (
        <li key={chapter.at} className="flex items-start gap-3">
          <Link
            href={`/tutorials/${tutorial.slug}/?t=${chapter.at}`}
            onClick={(event) => {
              event.preventDefault();
              onPlay(chapter.at);
            }}
            dir="ltr"
            aria-label={`${isAr ? 'شغّل الفيديو من' : 'Play from'} ${clockOf(chapter.at)}: ${pick(chapter.title, locale)}`}
            className="mt-0.5 inline-flex w-[4.25rem] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-1 font-mono text-xs font-bold text-brand-300 transition hover:border-brand-400/50 hover:bg-brand-500/15"
          >
            <Play className="h-3 w-3 fill-current" />
            {clockOf(chapter.at)}
          </Link>
          {detailed ? (
            <div className="min-w-0">
              <h3 className="font-bold leading-snug text-white">{pick(chapter.title, locale)}</h3>
              <p className="mt-1.5 leading-relaxed text-white/65">{pick(chapter.text, locale)}</p>
            </div>
          ) : (
            <span className="min-w-0 pt-0.5 text-sm leading-relaxed text-white/75">{pick(chapter.title, locale)}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** A video as a card: its picture with its length, its theme and platform, its title. Leads to its page. */
export function TutorialCard({ tutorial, themeName }: { tutorial: Tutorial; themeName: Text }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const platform = PLATFORMS[tutorial.platform];
  const title = pick(tutorial.title, locale);
  return (
    <Link href={`/tutorials/${tutorial.slug}/`} className="card group block overflow-hidden transition hover:-translate-y-1 hover:border-white/25">
      <div className="relative aspect-video overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={picture(tutorial.poster, locale, [1280, 720])} alt={title} width={1280} height={720} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span dir="ltr" className="absolute bottom-3 end-3 rounded-md bg-black/75 px-2 py-0.5 font-mono text-xs font-bold text-snow">
          {clockOf(tutorial.seconds)}
        </span>
      </div>
      <div className="p-5">
        <span className="text-xs font-semibold" style={{ color: platform.ink }}>
          {isAr ? `ثيم ${pick(themeName, 'ar')} · ${pick(platform.name, 'ar')}` : `${pick(themeName, 'en')} theme · ${pick(platform.name, 'en')}`}
        </span>
        <h3 className="mt-2 text-lg font-black leading-snug text-white">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{pick(tutorial.lead, locale)}</p>
      </div>
    </Link>
  );
}

/** A platform's install steps (the same words as the platform's page), with the note under them. */
function InstallSteps({ platform, children }: { platform: Platform; children?: React.ReactNode }) {
  const { locale } = useLocale();
  const info = PLATFORMS[platform];
  const install = PLATFORM_GUIDES[platform].install;
  return (
    <section>
      <h2 className="text-2xl font-black">{pick(install.title, locale)}</h2>
      <ol className="mt-5 space-y-4">
        {install.steps.map((step, index) => (
          <li key={index} className="flex gap-3 leading-relaxed text-white/75">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ background: `${info.color}2b`, color: info.ink }}>
              {index + 1}
            </span>
            <span>{pick(step, locale)}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm leading-relaxed text-white/55">{pick(install.note, locale)}</p>
      {children}
    </section>
  );
}

/** Where the page is: الرئيسية › … */
function Trail({ steps }: { steps: { href?: string; label: string }[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  return (
    <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex flex-wrap items-center gap-1.5 text-sm text-white/50">
      <Link href="/" className="hover:text-white">
        {isAr ? 'الرئيسية' : 'Home'}
      </Link>
      {steps.map((step) => (
        <span key={step.label} className="contents">
          <Chevron className="h-4 w-4" />
          {step.href ? (
            <Link keep href={step.href} className="hover:text-white">
              {step.label}
            </Link>
          ) : (
            <span className="text-white">{step.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

const linkClass = 'font-semibold text-brand-300 underline decoration-brand-400/40 underline-offset-4 hover:text-brand-200';

/** The page of the videos (/tutorials/): a card for each video, the written steps of each platform, the setup after it, questions. */
export function TutorialsView({ profile, themes }: { profile: Profile; themes: TutorialTheme[] }) {
  return (
    <Shell profile={profile}>
      <Hub themes={themes} />
    </Shell>
  );
}

function Hub({ themes }: { themes: TutorialTheme[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  useEnglishTitle('How to install Salla and Zid themes, on video');
  const nameOf = (slug: string): Text => themes.find((theme) => theme.slug === slug)?.name ?? { ar: slug };
  const zidVideo = TUTORIALS.find((tutorial) => tutorial.platform === 'zid');
  const sallaVideos = TUTORIALS.some((tutorial) => tutorial.platform === 'salla');
  const count = TUTORIALS.length;

  return (
    <div className="container-px pb-10 pt-12">
      <PageHead film="desk">
      <Trail steps={[{ label: isAr ? 'شروحات التركيب' : 'Tutorials' }]} />

      <header className="mt-6 text-center">
        <span className="section-tag">{isAr ? 'شروحات بالفيديو' : 'Video tutorials'}</span>
        <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{pick(TUTORIALS_PAGE.heading, locale)}</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/60">{pick(TUTORIALS_PAGE.intro, locale)}</p>
      </header>
      </PageHead>

      <section className="mt-12">
        <h2 className="mb-6 text-center text-2xl font-black">{isAr ? 'شرح كل ثيم بالفيديو' : 'Every theme on video'}</h2>
        <div className={`mx-auto grid gap-6 ${count === 1 ? 'max-w-xl' : count === 2 || count === 4 ? 'max-w-4xl sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {TUTORIALS.map((tutorial) => (
            <TutorialCard key={tutorial.slug} tutorial={tutorial} themeName={nameOf(tutorial.theme)} />
          ))}
        </div>
      </section>

      <div className="mx-auto mt-16 max-w-3xl space-y-14">
        <InstallSteps platform="zid">
          {zidVideo?.chapters[1] && (
            <Link href={`/tutorials/${zidVideo.slug}/?t=${zidVideo.chapters[1].at}`} className={`mt-4 inline-flex items-center gap-2 ${linkClass}`}>
              <CirclePlay className="h-4 w-4" />
              {isAr ? 'شاهد هذه الخطوات في الفيديو' : 'Watch these steps in the video'}
            </Link>
          )}
        </InstallSteps>

        <InstallSteps platform="salla">
          {!sallaVideos && (
            <p className="mt-3 text-sm leading-relaxed text-white/55">
              {isAr
                ? 'ثيماتنا لسلة، مارك وFUSES، بانتظار اعتماد سلة، وسننشر شرحهما بالفيديو حين يُعرضان للبيع.'
                : 'Our Salla themes, Marc and FUSES, are waiting for Salla’s approval; their videos come out when they go on sale.'}
            </p>
          )}
        </InstallSteps>

        <section>
          <h2 className="text-2xl font-black">{pick(TUTORIALS_PAGE.setup.title, locale)}</h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {TUTORIALS_PAGE.setup.items.map((item, index) => (
              <li key={index} className="card flex gap-3 p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500/15 text-sm font-bold text-brand-300">{index + 1}</span>
                <div>
                  <h3 className="font-bold text-white">{pick(item.title, locale)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/60">{pick(item.text, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="questions" className="scroll-mt-28">
          <h2 className="mb-5 text-2xl font-black">{isAr ? 'أسئلة شائعة عن تركيب الثيمات' : 'Questions about installing a theme'}</h2>
          <Answers items={TUTORIALS_PAGE.faq} />
        </section>

        <section className="card p-6 text-center sm:p-10">
          <h2 className="text-2xl font-black sm:text-3xl">{isAr ? 'ثيمات احترافية لسلة وزد' : 'Professional themes for Salla and Zid'}</h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/65">
            {isAr
              ? 'كل ثيم من ثيماتنا مصمم لنوع من المتاجر، وله دليل مصوّر لكل قسم، ومتاجر تجريبية حيّة تجرّبه عليها قبل الشراء.'
              : 'Each of our themes is made for a kind of store, with an illustrated guide to every section and live demo stores to try before buying.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/platform/zid/" className="btn btn-primary">
              {isAr ? 'ثيمات زد' : 'Zid themes'}
            </Link>
            <Link href="/platform/salla/" className="btn btn-ghost">
              {isAr ? 'ثيمات سلة' : 'Salla themes'}
            </Link>
            <Link href="/which-theme/" className="btn btn-ghost">
              {isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}
            </Link>
          </div>
          <p className="mt-6 text-sm">
            <Link href="/" className={linkClass}>
              {isAr ? 'GT-THEMES: ثيمات سلة وزد وتجهيز المتاجر' : 'GT-THEMES: Salla and Zid themes, and store setup'}
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

/** A video's own page (/tutorials/<slug>/): the player, where to buy its theme, its chapters in writing, the install steps. */
export function TutorialView({ profile, tutorial, theme, themes }: { profile: Profile; tutorial: Tutorial; theme: TutorialTheme | null; themes: TutorialTheme[] }) {
  return (
    <Shell profile={profile}>
      <Watch tutorial={tutorial} theme={theme} themes={themes} />
    </Shell>
  );
}

function Watch({ tutorial, theme, themes }: { tutorial: Tutorial; theme: TutorialTheme | null; themes: TutorialTheme[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const { seek, box, play } = useSeek();
  useEnglishTitle(pick(tutorial.title, 'en'));
  const platform = PLATFORMS[tutorial.platform];
  const title = pick(tutorial.title, locale);
  const name = theme ? pick(theme.name, locale) : '';
  const buy = !theme?.store_url ? '' : isAr ? theme.store_url : theme.store_url.replace('/ar-sa/', '/en-sa/');
  const others = TUTORIALS.filter((other) => other.slug !== tutorial.slug);
  const nameOf = (slug: string): Text => themes.find((item) => item.slug === slug)?.name ?? { ar: slug };

  return (
    <div className="container-px pb-10 pt-12">
      <PageHead>
      <Trail steps={[{ href: '/tutorials/', label: isAr ? 'شروحات التركيب' : 'Tutorials' }, { label: name ? (isAr ? `ثيم ${name}` : `${name} theme`) : title }]} />

      <header className="mx-auto mt-6 max-w-4xl text-center">
        <span className="section-tag" style={{ color: platform.color, borderColor: `${platform.color}55`, background: `${platform.color}18` }}>
          {isAr ? `شرح بالفيديو · ${pick(platform.name, 'ar')}` : `Video tutorial · ${pick(platform.name, 'en')}`}
        </span>
        <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-3xl leading-relaxed text-white/65">{pick(tutorial.lead, locale)}</p>
      </header>
      </PageHead>

      <div ref={box} className="mx-auto mt-8 max-w-4xl">
        <Player tutorial={tutorial} title={title} seek={seek} eager fromAddress />
      </div>
      <div className="mx-auto mt-5 flex max-w-4xl flex-wrap items-center justify-center gap-3">
        {buy && (
          <a href={buy} target="_blank" rel="noopener" className="btn btn-primary">
            <ShoppingCart className="h-4 w-4" />
            {isAr ? `اشترِ ثيم ${name}` : `Buy the ${name} theme`}
            {theme?.price ? ` · ${offerText(theme, locale)}` : ''}
          </a>
        )}
        {theme && (
          <Link href={`/theme/${theme.slug}/`} className="btn btn-ghost">
            <BookOpen className="h-4 w-4" />
            {isAr ? `دليل ثيم ${name}` : `The ${name} guide`}
          </Link>
        )}
        <a href={watchUrl(tutorial.youtube)} target="_blank" rel="noopener" className="btn btn-ghost">
          <Youtube className="h-4 w-4" />
          {isAr ? 'شاهده على يوتيوب' : 'Watch on YouTube'}
        </a>
      </div>

      <div className="mx-auto mt-16 max-w-3xl space-y-14">
        <section>
          <h2 className="text-2xl font-black">{isAr ? 'ماذا يشرح الفيديو؟' : 'What the video explains'}</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-white/50">
            <Clock className="h-4 w-4 shrink-0" />
            {isAr
              ? `مدته ${clockOf(tutorial.seconds)}، في ${countOf(tutorial.chapters.length, 'ar', CHAPTERS)}. اضغط وقت أي فصل ليبدأ الفيديو منه.`
              : `${clockOf(tutorial.seconds)} long, in ${countOf(tutorial.chapters.length, 'en', CHAPTERS)}. Press a chapter’s time to play the video from there.`}
          </p>
          <div className="mt-6">
            <Chapters tutorial={tutorial} onPlay={play} detailed />
          </div>
        </section>

        <InstallSteps platform={tutorial.platform} />

        {others.length > 0 && (
          <section>
            <h2 className="mb-5 text-2xl font-black">{isAr ? 'شروحات أخرى' : 'More tutorials'}</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {others.map((other) => (
                <TutorialCard key={other.slug} tutorial={other} themeName={nameOf(other.theme)} />
              ))}
            </div>
          </section>
        )}

        <p className="text-center leading-relaxed text-white/60">
          {isAr ? 'واجهتك مشكلة أثناء التركيب؟ ' : 'Stuck while installing? '}
          <Link href="/support/" className={linkClass}>
            {isAr ? 'صفحة الدعم' : 'The support page'}
          </Link>
          {isAr ? '، أو ' : ', or '}
          <Link keep href="/tutorials/" className={linkClass}>
            {isAr ? 'كل شروحات التركيب' : 'all the tutorials'}
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

/** A theme's videos inside its guide: the player, its chapters beside it, and the doors to the video's page and to YouTube. */
export function ThemeVideos({ tutorials, color }: { tutorials: Tutorial[]; color: string }) {
  return (
    <section id="video" className="mt-12 scroll-mt-28 space-y-8">
      {tutorials.map((tutorial) => (
        <ThemeVideo key={tutorial.slug} tutorial={tutorial} color={color} />
      ))}
    </section>
  );
}

/** A theme's advert in its guide: the vertical video beside what it shows and where to go next. */
export function ThemePromo({ promo, color, preview, buy }: { promo: Promo; color: string; preview?: string; buy?: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const title = pick(promo.title, locale);
  const [pressed, setPressed] = useState(false);
  return (
    <section id="promo" className="mt-12 scroll-mt-28">
      <div className="card grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:gap-12">
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[19rem] overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl shadow-black/40">
          <iframe
            key={String(pressed)}
            src={`${embedUrl(promo.youtube)}?rel=0&playsinline=1${pressed ? '&autoplay=1' : ''}`}
            title={title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
          {!pressed && (
            <button type="button" onClick={() => setPressed(true)} aria-label={isAr ? `تشغيل الفيديو: ${title}` : `Play the video: ${title}`} className="absolute inset-0 h-full w-full bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={picture(promo.poster, locale, [720, 1280])} alt="" width={720} height={1280} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              <span className="absolute inset-0 m-auto grid h-16 w-16 place-items-center rounded-full bg-[#f7c25c] text-[#140a26] shadow-xl">
                <Play className="h-7 w-7 fill-current" />
              </span>
            </button>
          )}
        </div>
        <div>
          <h2 className="flex items-center gap-3 text-2xl font-black sm:text-3xl">
            <span className="h-6 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
            {title}
          </h2>
          <p className="mt-4 text-lg leading-loose text-white/75">{pick(promo.description, locale)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {buy && (
              <a href={buy} target="_blank" rel="noopener" className="btn btn-primary">
                <ShoppingCart className="h-4 w-4" />
                {isAr ? 'اشترِ الثيم' : 'Buy the theme'}
              </a>
            )}
            {preview && (
              <a href={preview} target="_blank" rel="noopener" className="btn btn-ghost">
                <CirclePlay className="h-4 w-4" />
                {isAr ? 'المعاينة الحية' : 'Live preview'}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ThemeVideo({ tutorial, color }: { tutorial: Tutorial; color: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const { seek, box, play } = useSeek();
  const title = pick(tutorial.title, locale);
  return (
    <div className="card p-5 sm:p-8">
      <h2 className="flex items-center gap-3 text-2xl font-black sm:text-3xl">
        <span className="h-6 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
        {title}
      </h2>
      <p className="mt-3 leading-relaxed text-white/65">{pick(tutorial.lead, locale)}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div ref={box}>
          <Player tutorial={tutorial} title={title} seek={seek} />
        </div>
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/50">
            <ListVideo className="h-4 w-4" />
            {isAr ? 'فصول الفيديو' : 'Chapters'}
          </h3>
          <Chapters tutorial={tutorial} onPlay={play} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/tutorials/${tutorial.slug}/`} className="btn btn-ghost">
          <BookOpen className="h-4 w-4" />
          {isAr ? 'الشرح مكتوباً خطوة بخطوة' : 'The steps in writing'}
        </Link>
        <a href={watchUrl(tutorial.youtube)} target="_blank" rel="noopener" className="btn btn-ghost">
          <Youtube className="h-4 w-4" />
          {isAr ? 'شاهده على يوتيوب' : 'Watch on YouTube'}
        </a>
      </div>
    </div>
  );
}
