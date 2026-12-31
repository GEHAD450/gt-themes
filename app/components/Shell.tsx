'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Phone } from 'lucide-react';
import type { Locale, Profile } from '@/lib/types';
import { opens } from '@/lib/sections';
import { asset, pick, SOCIAL_LINKS, whatsappLink } from '@/lib/site';
import { WorkingHours } from './Hours';
import { Logo } from './Logo';

/* --- the reader's language: Arabic first, English on request, remembered on the device --- */
const LocaleContext = createContext<{ locale: Locale; setLocale: (next: Locale) => void }>({
  locale: 'ar',
  setLocale: () => {},
});

export const useLocale = () => useContext(LocaleContext);

/**
 * The browser tab's title in English while the reader reads in English. The page is built
 * with its Arabic title (the one search engines see), and React writes that title back
 * whenever it tidies the page's head — so the English title is watched and put again.
 * Back in Arabic, the built title returns.
 */
export function useEnglishTitle(title: string) {
  const { locale } = useLocale();
  const arabic = useRef<string | null>(null);

  useEffect(() => {
    if (locale !== 'en' || !title) return;
    const wanted = `${title} — GT-THEMES`;
    // whatever title is there now is the built one: remember it for the way back
    if (document.title !== wanted) arabic.current = document.title;
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    const watcher = new MutationObserver(apply);
    watcher.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => {
      watcher.disconnect();
      if (arabic.current !== null && document.title === wanted) document.title = arabic.current;
    };
  }, [locale, title]);
}

/** The parts app/site.css leaves undrawn at first: the same list in both places. */
const FAR = '.picker, .platforms, .own, .band, .end, .foot, .container-px > section, .container-px > .grid, [data-doc-section]';

/** True until the first page of the visit is on the screen: the ones after it are opened by the site itself. */
let firstPage = true;

const STORAGE_KEY = 'gt-locale';

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar');

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === 'en') setLocaleState('en');
    } catch {
      /* private mode: stay on Arabic */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* not remembered, still switched */
    }
  };

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

/** WhatsApp's mark (lucide has no brand icons). */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42" />
    </svg>
  );
}

/** Brand marks (lucide ships none), drawn from simple-icons paths. */
const SOCIAL_PATHS: Record<string, string> = {
  instagram:
    'M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm0 2h10c1.65 0 3 1.35 3 3v10c0 1.65-1.35 3-3 3H7c-1.65 0-3-1.35-3-3V7c0-1.65 1.35-3 3-3zm5 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm4.5-2.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  tiktok:
    'M16.6 5.82a4.28 4.28 0 0 1-1.06-2.82h-3.3v12.9a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 3.2-2.51V9.94a5.9 5.9 0 0 0-.61-.03A5.84 5.84 0 0 0 4.4 20.1a5.84 5.84 0 0 0 9.96-4.13V9.01a7.57 7.57 0 0 0 4.42 1.42V7.1a4.28 4.28 0 0 1-2.18-1.28z',
  x: 'M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.46l8.6-9.83L0 1.15h7.59l5.24 6.93 6.08-6.93zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41z',
  youtube:
    'M23.5 6.2a3 3 0 0 0-2.12-2.13C19.5 3.56 12 3.56 12 3.56s-7.5 0-9.38.51A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.13c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3 3 0 0 0 2.12-2.13A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z',
  facebook:
    'M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z',
};

function BrandIcon({ name, className }: { name: string; className?: string }) {
  const d = SOCIAL_PATHS[name];
  if (!d) return null;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

/**
 * The frame every page sits in: the floating menu, the page, the footer with the ways to
 * reach the developer, and a WhatsApp button that stays in the corner.
 */
/** `long`: a very long page (a theme's guide), where asking for the letters early would hold back the page itself. */
export function Shell({ profile, long = false, children }: { profile: Profile; long?: boolean; children: React.ReactNode }) {
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAr = locale === 'ar';

  // parts marked `reveal` rise into place as they come on screen
  useEffect(() => {
    const parts = document.querySelectorAll('.reveal:not(.visible)');
    if (typeof IntersectionObserver === 'undefined') {
      parts.forEach((part) => part.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible')),
      { threshold: 0.08 }
    );
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, [pathname, locale]);

  useEffect(() => setMenuOpen(false), [pathname]);

  // the page does not scroll behind the phone's full-screen menu, and Escape closes it
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', close);
    return () => { document.documentElement.style.overflow = ''; window.removeEventListener('keydown', close); };
  }, [menuOpen]);

  // the menu is clear at the top of the page, a dark pill once anything passes under it
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const check = () => {
      const hero = node.querySelector<HTMLElement>('.hero');
      node.classList.toggle('past', window.scrollY > (hero ? 90 : 30));
      node.classList.toggle('opened', !hero || window.scrollY > hero.offsetHeight - 140);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [pathname]);

  // The parts far below the screen are not drawn at first (app/site.css, «speed»), so the first screen comes sooner. Once the
  // page has loaded they are drawn one by one while the browser is idle: a door to a part of the page then lands right on it.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const far = [...node.querySelectorAll<HTMLElement>(FAR)];
    let timer = 0, over = false;
    const all = () => { over = true; window.clearTimeout(timer); node.classList.add('drawn'); };
    const next = () => {
      if (over) return;
      const part = far.shift();
      if (!part) return all();
      part.style.contentVisibility = 'visible';
      timer = window.setTimeout(next, 60);
    };
    const early = (event: Event) => { if (event.type !== 'click' || (event.target as Element | null)?.closest?.('a[href*="#"]')) all(); };
    const begin = () => { timer = window.setTimeout(next, 500); };
    // an address that names a part of the page: draw everything, then stand on that part (a reload keeps the reader's place)
    const land = () => {
      if (!window.location.hash) return false;
      all();
      const way = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
      if (!opened || (way !== 'back_forward' && way !== 'reload')) document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
      return true;
    };
    const opened = firstPage;
    firstPage = false;
    if (opened && land()) return;
    if (document.readyState !== 'complete') window.addEventListener('load', begin, { once: true });
    // coming from another page of the site, the address changes a moment after the page does
    else timer = window.setTimeout(() => { if (!land()) begin(); }, 120);
    const events = ['click', 'change', 'input', 'keydown'];
    events.forEach((name) => document.addEventListener(name, early, true));
    return () => { over = true; window.clearTimeout(timer); window.removeEventListener('load', begin); events.forEach((name) => document.removeEventListener(name, early, true)); };
  }, [pathname]);

  // a picture marked `data-tilt` leans towards the pointer, with a light that follows it (computers only)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let on: HTMLElement | null = null;
    const move = (event: PointerEvent) => {
      const part = (event.target as Element | null)?.closest?.<HTMLElement>('[data-tilt]') ?? null;
      if (on && on !== part) { on.style.removeProperty('--rx'); on.style.removeProperty('--ry'); on.style.removeProperty('--shine'); }
      on = part;
      if (!part) return;
      const box = part.getBoundingClientRect(), x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
      part.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
      part.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
      part.style.setProperty('--shine', '1');
      part.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      part.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);

  // the logo already leads home, so the wide menu leaves "Home" out; the phone menu lists it
  const links = [
    { href: '/', label: isAr ? 'الرئيسية' : 'Home', on: pathname === '/', phoneOnly: true },
    { href: '/services/', label: isAr ? 'خدماتنا' : 'Services', on: pathname.startsWith('/services') },
    { href: '/platform/salla/', label: isAr ? 'ثيمات سلة' : 'Salla themes', on: pathname.startsWith('/platform/salla') },
    { href: '/platform/zid/', label: isAr ? 'ثيمات زد' : 'Zid themes', on: pathname.startsWith('/platform/zid') },
    { href: '/landing-pages/', label: isAr ? 'صفحات هبوط' : 'Landing pages', on: pathname.startsWith('/landing-pages') },
    { href: '/demos/', label: isAr ? 'متاجر تجريبية' : 'Live demos', on: pathname.startsWith('/demos') },
    { href: '/tutorials/', label: isAr ? 'شروحات' : 'Tutorials', on: pathname.startsWith('/tutorials') },
    { href: '/blog/', label: isAr ? 'المدونة' : 'Blog', on: pathname.startsWith('/blog') },
    { href: '/#contact', label: isAr ? 'تواصل' : 'Contact', on: false, phoneOnly: true },
  ].filter((link) => opens(link.href));
  const whatsapp = whatsappLink(profile.whatsapp, pick(profile.whatsapp_message, locale));

  return (
    <div ref={root} className="site" data-menu={menuOpen ? 'open' : undefined}>
      {!long && <link rel="preload" as="font" type="font/woff2" href={asset('/fonts/alexandria-arabic.woff2')} crossOrigin="" />}
      <div className="top">
        <Link href="/" className="logo">
          <Logo brand={profile.brand} />
        </Link>
        <nav id="menu" aria-label={isAr ? 'القائمة الرئيسية' : 'Main menu'}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={link.on ? 'page' : undefined} className={link.phoneOnly ? 'phone-only' : undefined} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="lang" dir="ltr">
          {(['en', 'ar'] as const).map((code) => (
            <button key={code} type="button" onClick={() => setLocale(code)} aria-pressed={locale === code} aria-label={code === 'en' ? 'English' : isAr ? 'العربية' : 'Arabic'}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <Link href="/#contact" className="cta">
          {isAr ? 'راسلنا' : 'Contact'}
        </Link>
        <button type="button" className="burger" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="menu" aria-label={isAr ? 'القائمة' : 'Menu'}>
          <i />
          <i />
        </button>
      </div>

      <main className="paper">{children}</main>

      <footer className="foot night">
        <div className="foot-row">
          <div className="foot-brand">
            <Logo brand={profile.brand} />
            <div>{pick(profile.name, locale)}</div>
          </div>
          <div className="foot-reach">
            <a href={whatsapp} target="_blank" rel="noreferrer">
              <WhatsAppIcon className="h-5 w-5" />
              {isAr ? 'واتساب' : 'WhatsApp'}
            </a>
            <a href={`mailto:${profile.email}`} dir="ltr">
              <Mail className="h-5 w-5" />
              {profile.email}
            </a>
            <a href={`tel:${profile.phone}`} dir="ltr">
              <Phone className="h-5 w-5" />
              {profile.phone}
            </a>
          </div>
        </div>
        <nav aria-label={isAr ? 'روابط الموقع' : 'Site links'} className="foot-links">
          {[
            { href: '/services/', label: isAr ? 'خدماتنا وأسعارها' : 'Our services and prices' },
            { href: '/landing-pages/', label: isAr ? 'صفحات هبوط لمتاجر زد' : 'Landing pages for Zid stores' },
            { href: '/tutorials/', label: isAr ? 'طريقة تركيب الثيمات بالفيديو' : 'How to install a theme, on video' },
            { href: '/demos/', label: isAr ? 'متاجر تجريبية حيّة' : 'Live demo stores' },
            { href: '/which-theme/', label: isAr ? 'أي ثيم يناسب متجرك؟' : 'Which theme suits your store?' },
            { href: '/blog/', label: isAr ? 'المدونة' : 'Blog' },
            { href: '/about/', label: isAr ? 'من نحن' : 'About us' },
            { href: '/support/', label: isAr ? 'الدعم والاسترجاع' : 'Support and refunds' },
            { href: '/privacy/', label: isAr ? 'سياسة الخصوصية' : 'Privacy policy' },
          ].filter((link) => opens(link.href)).map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="foot-row foot-end">
          {profile.hours && <WorkingHours hours={profile.hours} locale={locale} />}
          <nav aria-label={isAr ? 'تابعونا على السوشيال' : 'Follow us'} className="foot-social">
            {SOCIAL_LINKS.map((social) => (
              <a key={social.name} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label} title={social.label}>
                <BrandIcon name={social.name} className="h-5 w-5" />
              </a>
            ))}
          </nav>
        </div>
        <div className="foot-small">
          <span>
            © {new Date().getFullYear()} {profile.brand}
          </span>
          {/* a plain link: the panel starts as a page of its own, without the site's Google Analytics */}
          <a href={asset('/admin/')}>{isAr ? 'لوحة التحكم' : 'Control panel'}</a>
        </div>
        <div className="word" aria-hidden="true">{profile.brand}</div>
      </footer>

      <a
        href={whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label={isAr ? 'تواصل معنا على واتساب' : 'Chat with us on WhatsApp'}
        className="wa"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  );
}
