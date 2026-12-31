'use client';

import { useEffect, useRef, useState } from 'react';
import Link from './Door';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ClientStore, PostCard, ThemeCard } from '@/lib/content';
import type { FILM } from '@/lib/promos';
import type { Profile } from '@/lib/types';
import { HOME_FAQ } from '@/lib/guides';
import { iconOf } from '@/lib/icons';
import { isOn } from '@/lib/sections';
import { HOME_PRICES } from '@/lib/services';
import { pick, whatsappLink } from '@/lib/site';
import { Answers } from './Answers';
import { PostCardLink } from './BlogViews';
import { ClientStores } from './ClientStores';
import { CompanyFilm } from './CompanyFilm';
import { CompareTable } from './CompareTable';
import { FilmBack } from './Film';
import { Hero } from './Hero';
import { WorkingHours } from './Hours';
import { LandingsTeaser } from './LandingsTeaser';
import { OwnColours } from './OwnColours';
import { PlatformBook } from './PlatformBook';
import { Shell, useEnglishTitle, useLocale, WhatsAppIcon } from './Shell';
import { ThemePicker, TradesLine } from './ThemePicker';
import { Big, Words } from './Words';

function Counter({ target, label }: { target: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // the real number first: it is what the page's HTML says to search engines and AI readers
  const [value, setValue] = useState(target);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    // visitors still see it count up (the row fades in late, so the swap to 0 is not seen)
    setValue(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / 1400, 1);
          setValue(Math.round((1 - Math.pow(1 - progress, 3)) * target));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="stat">
      <b>{value}+</b>
      <span>{label}</span>
    </div>
  );
}

/** A line of text in which the words between two pairs of stars (**like this**) stand out. */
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

/** The home page: what GT-THEMES offers, the two platforms, the themes, who is behind it, how to get help. */
export function HomeView({ profile, themes, posts, film, stores }: { profile: Profile; themes: ThemeCard[]; posts: PostCard[]; film: typeof FILM | null; stores: ClientStore[] }) {
  return (
    <Shell profile={profile}>
      <HomeBody profile={profile} themes={themes} posts={posts} film={film} stores={stores} />
    </Shell>
  );
}

function HomeBody({ profile, themes, posts: allPosts, film, stores }: { profile: Profile; themes: ThemeCard[]; posts: PostCard[]; film: typeof FILM | null; stores: ClientStore[] }) {
  const { locale } = useLocale();
  useEnglishTitle('Salla & Zid themes and store setup');
  const isAr = locale === 'ar';
  const posts = allPosts.filter((post) => isAr || post.english).slice(0, 3);
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const whatsapp = whatsappLink(profile.whatsapp, pick(profile.whatsapp_message, locale));
  const services = profile.services ?? [];
  // the number of themes is never written: it changes with every new one. «خدمات» follows the services themselves
  const stats = profile.stats.filter((stat) => stat.label.en !== 'Ready themes').map((stat) => ({ ...stat, value: stat.label.en === 'Services' && services.length > 0 ? services.length : stat.value }));
  const features = profile.features ?? [];
  const points = profile.bio_points ?? [];

  return (
    <>
      <Hero profile={profile} whatsapp={whatsapp} />
      {isOn('home:trades') && <TradesLine themes={themes} />}

      {/* themes: pick a platform, then a trade */}
      {isOn('home:themes') && themes.length > 0 && <ThemePicker themes={themes} />}

      {/* clients' stores, once the owner shows them */}
      {stores.length > 0 && <ClientStores stores={stores} whatsapp={profile.whatsapp} />}

      {/* platforms */}
      {isOn('home:platforms') && <section id="platforms" className="band white platforms">
        <Big title={isAr ? 'اختر منصة متجرك' : 'Pick your store’s platform'}>
          <p className="lead">{isAr ? 'في كل منصة تجد ثيماتها، ولكل ثيم شرح مصوّر لأقسامه وإعداداته.' : 'Each platform lists its themes, and each theme has an illustrated guide.'}</p>
        </Big>
        <PlatformBook themes={themes} />
      </section>}

      {isOn('home:own') && <OwnColours whatsapp={profile.whatsapp} />}

      {isOn('landings') && <LandingsTeaser />}

      {/* services */}
      {isOn('home:services') && services.length > 0 && (
        <section id="services" className="band serv night">
          <Big title={isAr ? 'أربع خدمات،' : 'Four services,'} accent={isAr ? 'ومتجر جاهز للبيع' : 'one store ready to sell'}>
            <p className="lead">{isAr ? 'اختر ما يحتاجه متجرك، وراسلنا على واتساب لنبدأ.' : 'Pick what your store needs and message us on WhatsApp to start.'}</p>
          </Big>
          <div className="rows">
            {services.map((service, index) => {
              const title = pick(service.title, locale);
              const Icon = iconOf(service.icon);
              const ask = whatsappLink(profile.whatsapp, isAr ? `مرحباً، أريد الاستفسار عن خدمة: ${pick(service.title, 'ar')}` : `Hello, I would like to ask about: ${title}`);
              return (
                <details key={index} name="services" open={index === 0}>
                  <summary>
                    <span className="mark"><Icon /></span>
                    <h3>{title}</h3>
                  </summary>
                  <div className="two">
                    <div>
                      <p>{pick(service.text, locale)}</p>
                      {HOME_PRICES[service.icon] && (
                        <ul className="serv-price">
                          {HOME_PRICES[service.icon].map((line, at) => (
                            <li key={at}>{pick(line, locale)}</li>
                          ))}
                        </ul>
                      )}
                      {service.tags && service.tags.length > 0 && (
                        <ul className="tags">
                          {service.tags.map((tag, at) => (
                            <li key={at}>{pick(tag, locale)}</li>
                          ))}
                        </ul>
                      )}
                      <a href={ask} target="_blank" rel="noreferrer" className="b1">
                        <WhatsAppIcon className="h-5 w-5" />
                        {isAr ? 'اطلب الخدمة على واتساب' : 'Ask for it on WhatsApp'}
                      </a>
                    </div>
                    {service.points && service.points.length > 0 && (
                      <ul className="points">
                        {service.points.map((point, at) => (
                          <li key={at}>{pick(point, locale)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
          <div className="act after">
            <Link href="/services/" className="b2">
              {isAr ? 'ما تشمله كل خدمة وسعرها' : 'What each service covers and costs'}
              <Arrow className="h-5 w-5" />
            </Link>
          </div>
        </section>
      )}

      {/* the company's film, once it is public */}
      {isOn('home:film') && film && <CompanyFilm film={film} whatsapp={profile.whatsapp} />}

      {/* the themes side by side */}
      {isOn('home:compare') && themes.length > 0 && (
        <section id="compare" className="band pale">
          <Big title={isAr ? 'قارن بين الثيمات' : 'Compare the themes'} accent={isAr ? 'وأسعارها' : 'and their prices'}>
            <p className="lead">{isAr ? 'لمن يناسب كل ثيم، وكم تصميماً جاهزاً فيه، وكم سعره.' : 'Who each theme suits, how many ready designs it has, and what it costs.'}</p>
          </Big>
          <CompareTable themes={themes} pictures />
          <div className="act after">
            <Link href="/demos/" className="b2">
              {isAr ? 'جرّب الثيمات على متاجر حيّة' : 'Try the themes on live stores'}
            </Link>
            <Link href="/which-theme/" className="b2">
              {isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?'}
            </Link>
          </div>
        </section>
      )}

      {/* about */}
      {isOn('home:about') && <section id="about" className="band white about-us">
        <p className="kicker">{isAr ? 'من وراء GT-THEMES' : 'Behind GT-THEMES'}</p>
        <Big title={pick(profile.name, locale)}>
          <p className="lead">{pick(profile.role, locale)}</p>
        </Big>
        <div className="stats">
          {stats.map((stat, index) => (
            <Counter key={index} target={stat.value} label={pick(stat.label, locale)} />
          ))}
        </div>
        <p className="bio">
          <Rich text={pick(profile.bio, locale)} />
        </p>
        <div className="about-grid">
          <div>
            {points.length > 0 && (
              <ul className="points">
                {points.map((point, index) => (
                  <li key={index}>{pick(point, locale)}</li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3>{isAr ? 'الخبرة' : 'Experience'}</h3>
            <ul className="points">
              {profile.experience.map((item, index) => (
                <li key={index}>{pick(item, locale)}</li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="tags" dir="ltr">
          {profile.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </section>}

      {/* why */}
      {isOn('home:why') && features.length > 0 && (
        <section className="band gold why">
          <p className="kicker">{isAr ? 'لماذا GT-THEMES' : 'Why GT-THEMES'}</p>
          <Big title={isAr ? 'ثيم جاهز، وشرح لا يتركك وحدك' : 'A ready theme, and a guide that stays with you'} />
          <div className="reasons">
            {features.map((feature, index) => {
              const Icon = iconOf(feature.icon);
              return (
                <div key={index} className="reveal" style={{ '--i': index % 3 } as React.CSSProperties}>
                  <span className="mark"><Icon /></span>
                  <h3>{pick(feature.title, locale)}</h3>
                  <p>{pick(feature.text, locale)}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* questions before choosing a theme */}
      {isOn('home:questions') && <section id="questions" className="band white">
        <Big title={isAr ? 'أسئلة قبل اختيار' : 'Before you choose'} accent={isAr ? 'ثيم سلة أو زد' : 'a Salla or Zid theme'} />
        <Answers items={HOME_FAQ} />
      </section>}

      {/* the newest articles */}
      {isOn('home:blog') && posts.length > 0 && (
        <section id="blog" className="band pale">
          <Big title={isAr ? 'أحدث المقالات' : 'Latest articles'}>
            <p className="lead">{isAr ? 'شروح عملية لأصحاب متاجر سلة وزد.' : 'Practical notes for Salla and Zid store owners.'}</p>
          </Big>
          <div className="posts">
            {posts.map((post) => (
              <PostCardLink key={post.slug} post={post} />
            ))}
          </div>
          <div className="act after">
            <Link href="/blog/" className="b2">
              {isAr ? 'كل المقالات' : 'All articles'}
              <Arrow className="h-5 w-5" />
            </Link>
          </div>
        </section>
      )}

      {/* contact */}
      <section id="contact" className="end night">
        <FilmBack film="orbit" />
        <p className="shout reveal"><Words text={isAr ? 'متجرك يستحق' : 'Your store deserves'} /> <em><Words text={isAr ? 'تصميمًا عالميًا' : 'world-class design'} from={2} /></em></p>
        <div className="reach paper">
          <div>
          <h2>
            {isAr ? 'عندك سؤال أو طلب؟' : 'A question or a request?'} <em>{isAr ? 'راسلنا مباشرة.' : 'Message us directly.'}</em>
          </h2>
          <p>
            {isAr ? 'أرسل اسم الثيم أو الخدمة، ورابط متجرك، ووصف ما تحتاجه — وسنرد عليك في أقرب وقت.' : 'Send the theme or the service, your store’s address and what you need — we will reply as soon as we can.'}
          </p>
          <a href={whatsapp} target="_blank" rel="noreferrer" className="b1 green">
            <WhatsAppIcon className="h-6 w-6" />
            {isAr ? 'افتح محادثة واتساب' : 'Open a WhatsApp chat'}
          </a>
          </div>
          <div>
          {profile.hours && (
            <p className="hours">
              <WorkingHours hours={profile.hours} locale={locale} />
            </p>
          )}
          <ul className="mails">
            {[
              { label: isAr ? 'قبل الشراء' : 'Before you buy', address: profile.email_sales },
              { label: isAr ? 'الدعم الفني' : 'Technical support', address: profile.email_support },
              { label: isAr ? 'أي استفسار آخر' : 'Anything else', address: profile.email },
            ]
              .filter((line) => line.address)
              .map((line) => (
                <li key={line.address}>
                  <span>{line.label}</span>
                  <a href={`mailto:${line.address}`} dir="ltr">{line.address}</a>
                </li>
              ))}
            <li>
              <span>{isAr ? 'الهاتف' : 'Phone'}</span>
              <a href={`tel:${profile.phone}`} dir="ltr">{profile.phone}</a>
            </li>
          </ul>
          </div>
        </div>
      </section>
    </>
  );
}
