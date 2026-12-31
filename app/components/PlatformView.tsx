'use client';

import Link from './Door';
import { Check, ChevronLeft, ChevronRight, CirclePlay, Eye } from 'lucide-react';
import type { PostCard, ThemeCard } from '@/lib/content';
import { PLATFORM_GUIDES } from '@/lib/guides';
import type { Platform, Profile } from '@/lib/types';
import { pick, PLATFORMS } from '@/lib/site';
import { TUTORIALS } from '@/lib/tutorials';
import { Answers } from './Answers';
import { PostCardLink } from './BlogViews';
import { CompareTable } from './CompareTable';
import { PageHead } from './PageHead';
import { Shell, useEnglishTitle, useLocale } from './Shell';
import { ThemeCardLink } from './ThemeCardLink';

/** A platform's page: its themes, each a door to its guide. */
export function PlatformView({ profile, platform, themes, posts }: { profile: Profile; platform: Platform; themes: ThemeCard[]; posts: PostCard[] }) {
  return (
    <Shell profile={profile}>
      <Body platform={platform} themes={themes} posts={posts} />
    </Shell>
  );
}

function Body({ platform, themes, posts: allPosts }: { platform: Platform; themes: ThemeCard[]; posts: PostCard[] }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const posts = allPosts.filter((post) => isAr || post.english);
  const info = PLATFORMS[platform];
  const guide = PLATFORM_GUIDES[platform];
  useEnglishTitle(`${pick(info.name, 'en')} themes`);
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className="container-px pb-10 pt-12">
      <PageHead film={platform === 'zid' ? 'worlds' : 'salla'}>
      <nav aria-label={isAr ? 'مسار الصفحة' : 'Breadcrumb'} className="flex items-center gap-1.5 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          {isAr ? 'الرئيسية' : 'Home'}
        </Link>
        <Chevron className="h-4 w-4" />
        <span className="text-white">{pick(info.name, locale)}</span>
      </nav>

      <header className="mt-6 text-center">
        <span className="section-tag" style={{ color: info.color, borderColor: `${info.color}55`, background: `${info.color}18` }}>
          {isAr ? 'منصة' : 'Platform'}
        </span>
        <h1 className="mt-4 text-4xl font-black sm:text-5xl">
          {isAr ? 'ثيمات ' : ''}
          <span style={{ color: info.color }}>{pick(info.name, locale)}</span>
          {isAr ? '' : ' themes'}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/60">
          {pick(guide.intro, locale)}
        </p>
      </header>
      </PageHead>

      {themes.length === 0 ? (
        <p className="mt-14 text-center text-white/40">{isAr ? 'لا توجد ثيمات هنا بعد.' : 'No themes here yet.'}</p>
      ) : (
        <div className={`mx-auto mt-12 grid gap-6 sm:grid-cols-2 ${themes.length >= 3 ? 'lg:grid-cols-3' : 'max-w-3xl'} ${themes.length === 1 ? 'max-w-md sm:grid-cols-1' : ''}`}>
          {themes.map((theme) => (
            <ThemeCardLink key={theme.slug} theme={theme} />
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {themes.some((theme) => (theme.demos ?? []).some((demo) => demo.url)) && (
          <Link href="/demos/" className="btn btn-ghost">
            <Eye className="h-4 w-4" />
            {isAr ? 'جرّب الثيمات على متاجر حيّة' : 'Try the themes on live stores'}
          </Link>
        )}
        <Link href="/which-theme/" className="btn btn-ghost">
          {isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}
        </Link>
        {platform === 'zid' && (
          <Link href="/landing-pages/" className="btn btn-ghost">
            {isAr ? 'صفحات هبوط لمتاجر زد' : 'Landing pages for Zid stores'}
          </Link>
        )}
      </div>

      {themes.length > 0 && (
        <section id="compare" className="mt-16 scroll-mt-28">
          <h2 className="mb-5 text-center text-3xl font-black">{isAr ? `قارن بين ثيمات ${pick(info.name, 'ar')}` : `Compare the ${pick(info.name, 'en')} themes`}</h2>
          <CompareTable themes={themes} />
        </section>
      )}

      <div className="mx-auto mt-16 max-w-3xl space-y-14">
        <section>
          <h2 className="text-2xl font-black">{pick(guide.choose.title, locale)}</h2>
          <ul className="mt-5 space-y-4">
            {guide.choose.items.map((item, index) => (
              <li key={index} className="flex gap-3 leading-relaxed text-white/75">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: `${info.color}2b`, color: info.ink }}>
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{pick(item, locale)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-black">{pick(guide.price.title, locale)}</h2>
          {guide.price.paragraphs.map((text, index) => (
            <p key={index} className="mt-4 leading-relaxed text-white/75">
              {pick(text, locale)}
            </p>
          ))}
        </section>
        <section>
          <h2 className="text-2xl font-black">{pick(guide.install.title, locale)}</h2>
          <ol className="mt-5 space-y-4">
            {guide.install.steps.map((step, index) => (
              <li key={index} className="flex gap-3 leading-relaxed text-white/75">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ background: `${info.color}2b`, color: info.ink }}>
                  {index + 1}
                </span>
                <span>{pick(step, locale)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm leading-relaxed text-white/55">{pick(guide.install.note, locale)}</p>
          {TUTORIALS.some((tutorial) => tutorial.platform === platform) && (
            <Link
              href="/tutorials/"
              className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-300 underline decoration-brand-400/40 underline-offset-4 hover:text-brand-200"
            >
              <CirclePlay className="h-4 w-4" />
              {isAr ? `شاهد طريقة تثبيت ثيمات ${pick(info.name, 'ar')} بالفيديو` : `Watch how to install ${pick(info.name, 'en')} themes, on video`}
            </Link>
          )}
        </section>
        <section id="questions" className="scroll-mt-28">
          <h2 className="mb-5 text-2xl font-black">{isAr ? `أسئلة شائعة عن ثيمات ${pick(info.name, 'ar')}` : `Questions about ${pick(info.name, 'en')} themes`}</h2>
          <Answers items={guide.faq} />
        </section>
      </div>

      {posts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-center text-2xl font-black">{isAr ? `مقالات تفيد متجرك على ${pick(info.name, 'ar')}` : `Articles for your ${pick(info.name, 'en')} store`}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCardLink key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
