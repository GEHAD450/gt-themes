import type { Platform, Profile, Theme } from './types';
import { PRICED } from './services';
import { absolute, PLATFORMS, SOCIAL_LINKS } from './site';
import type { FILM, Promo } from './promos';
import { embedUrl, isoDuration, type Tutorial } from './tutorials';

/**
 * What search engines read about the site, besides the pages' text: titles and descriptions in
 * the words merchants search with, and structured data (schema.org) that says what each page is.
 * Arabic only: the pages are served in Arabic, English is switched to in the browser.
 */

/** The site's description: the home page's, and the default of every page. */
export const SITE_DESCRIPTION = 'GT-THEMES: تطوير ثيمات سلة وزد، إنشاء ثيمات خاصة، وتجهيز المتاجر من الصفر حتى الانطلاق — مع شرح مصوّر لكل ثيم ودعم مباشر على واتساب.';

/** A theme page's title (the site adds « — GT-THEMES»): the theme's own `seo.title`, else its name and tagline. */
export const themeTitle = (theme: Theme): string =>
  theme.seo?.title?.ar || (theme.tagline?.ar ? `${theme.name.ar}: ${theme.tagline.ar}` : `شرح ثيم ${theme.name.ar}`);

/** A theme page's description: the theme's own `seo.description`, else its summary. */
export const themeDescription = (theme: Theme): string | undefined => theme.seo?.description?.ar || theme.summary?.ar;

/** The title and description of a platform's page («ثيمات زد»). */
export const platformSeo = (platform: Platform): { title: string; description: string; full?: string } => PLATFORMS[platform].seo;

const brandLogo = () => absolute('/brand/gt-themes-avatar.png');

/** GT-THEMES as the author and publisher of a page. */
const publisher = (profile: Profile) => ({
  '@type': 'Organization',
  name: profile.brand,
  url: absolute('/'),
  logo: { '@type': 'ImageObject', url: brandLogo() },
});

/** Who is behind the site, with the same ways to reach it as the footer shows. */
export const organizationData = (profile: Profile) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': absolute('/#organization'),
  name: profile.brand,
  url: absolute('/'),
  logo: brandLogo(),
  description: SITE_DESCRIPTION,
  sameAs: SOCIAL_LINKS.map((social) => social.href),
  slogan: 'ثيمات سلة وزد مع شرح مصوّر لكل قسم',
  knowsAbout: ['ثيمات سلة', 'ثيمات زد', 'Salla themes', 'Zid themes', 'Salla Twilight', 'Zid Vitrin', 'تجهيز المتاجر الإلكترونية'],
  areaServed: 'SA',
  ...(profile.services && profile.services.length > 0
    ? {
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'خدمات GT-THEMES',
          itemListElement: profile.services.map((service) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: service.title.ar, alternateName: service.title.en, description: service.text.ar },
          })),
        },
      }
    : {}),
  email: profile.email || undefined,
  telephone: profile.phone || undefined,
  contactPoint: [
    ...(profile.phone || profile.email_support
      ? [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: profile.phone || undefined, email: profile.email_support || undefined, availableLanguage: ['Arabic', 'English'] }]
      : []),
    ...(profile.email_sales ? [{ '@type': 'ContactPoint', contactType: 'sales', email: profile.email_sales, availableLanguage: ['Arabic', 'English'] }] : []),
  ],
});

/** The site itself: its name as search results show it. */
export const websiteData = (profile: Profile) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': absolute('/#website'),
  name: profile.brand,
  url: absolute('/'),
  inLanguage: 'ar',
  publisher: { '@id': absolute('/#organization') },
});

/**
 * A theme as what it is to a merchant: an app for a Salla or Zid store, made by GT-THEMES, with its price
 * when it is on sale in the platform's theme market (the site's price is before VAT, as Zid lists it).
 */
export const themeAppData = (theme: Theme) => ({
  '@context': 'https://schema.org',
  // sold on the market: a product with its price too
  '@type': theme.store_url && theme.price ? ['SoftwareApplication', 'Product'] : 'SoftwareApplication',
  '@id': absolute(`/theme/${theme.slug}/#theme`),
  name: `${theme.name.ar} (${theme.name.en})`,
  alternateName: theme.name.en,
  description: themeDescription(theme),
  url: absolute(`/theme/${theme.slug}/`),
  image: theme.cover ? absolute(theme.cover) : undefined,
  applicationCategory: 'BusinessApplication',
  applicationSubCategory: `ثيم ${PLATFORMS[theme.platform].name.ar} (${PLATFORMS[theme.platform].name.en} theme)`,
  operatingSystem: `${PLATFORMS[theme.platform].name.en} (${PLATFORMS[theme.platform].name.ar})`,
  inLanguage: ['ar', 'en'],
  author: { '@id': absolute('/#organization') },
  publisher: { '@id': absolute('/#organization') },
  ...(theme.store_url && theme.price
    ? {
        brand: { '@type': 'Brand', name: 'GT-THEMES' },
        category: `ثيمات ${PLATFORMS[theme.platform].name.ar}`,
        offers: {
          '@type': 'Offer',
          price: theme.price,
          priceCurrency: 'SAR',
          priceSpecification: { '@type': 'PriceSpecification', price: theme.price, priceCurrency: 'SAR', valueAddedTaxIncluded: false },
          availability: 'https://schema.org/InStock',
          url: theme.store_url,
          seller: { '@id': absolute('/#organization') },
        },
      }
    : {}),
});

/** All the themes on the site, in the site's order: what search engines and AI readers learn from the home page. */
export const themesListData = (themes: Theme[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': absolute('/#themes'),
  name: 'ثيمات GT-THEMES لمتاجر سلة وزد',
  numberOfItems: themes.length,
  itemListElement: themes.map((theme, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: absolute(`/theme/${theme.slug}/`),
    name: `${theme.name.ar} (${theme.name.en}): ثيم ${PLATFORMS[theme.platform].name.ar}`,
  })),
});

/** A theme's page: a guide to the theme, written by GT-THEMES. */
export const themeGuideData = (theme: Theme, profile: Profile) => ({
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: themeTitle(theme),
  description: themeDescription(theme),
  inLanguage: 'ar',
  url: absolute(`/theme/${theme.slug}/`),
  mainEntityOfPage: absolute(`/theme/${theme.slug}/`),
  image: theme.cover ? [absolute(theme.cover)] : undefined,
  author: publisher(profile),
  publisher: publisher(profile),
});

/** A blog article. */
export const articleData = (post: { slug: string; title: { ar: string }; summary: { ar: string }; date: string; cover?: string }, profile: Profile) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.title.ar,
  description: post.summary.ar,
  datePublished: post.date,
  inLanguage: 'ar',
  mainEntityOfPage: absolute(`/blog/${post.slug}/`),
  image: post.cover ? [absolute(post.cover)] : undefined,
  author: { '@type': 'Person', name: profile.name.ar },
  publisher: publisher(profile),
});

/** Questions and answers shown on a page, in plain text (one FAQPage per page). */
export const faqData = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  inLanguage: 'ar',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
});

/** The services with a price: what each covers, for stores in Saudi Arabia. */
export const servicesData = () => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': absolute('/services/#services'),
  name: 'خدمات GT-THEMES لمتاجر سلة وزد',
  itemListElement: PRICED.map((service, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Service',
      '@id': absolute(`/services/#${service.id}`),
      name: service.name.ar,
      alternateName: service.name.en,
      description: service.text.ar,
      url: absolute(`/services/#${service.id}`),
      areaServed: 'SA',
      provider: { '@type': 'Organization', '@id': absolute('/#organization'), name: 'GT-THEMES', url: absolute('/') },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'SAR',
        ...(service.from
          ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: service.price, priceCurrency: 'SAR' } }
          : service.monthly
            ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: service.price, priceCurrency: 'SAR', unitCode: 'MON', unitText: 'شهر' } }
            : { price: service.price }),
      },
    },
  })),
});

/** The about page: who builds the themes, as the organization and the developer behind it. */
export const aboutData = (profile: Profile, description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: `من نحن — ${profile.brand}`,
  description,
  inLanguage: 'ar',
  url: absolute('/about/'),
  about: { '@id': absolute('/#organization') },
  mainEntity: {
    '@type': 'Person',
    name: profile.name.ar,
    alternateName: profile.name.en || undefined,
    jobTitle: profile.role.ar,
    worksFor: { '@id': absolute('/#organization') },
    knowsAbout: profile.skills,
  },
});

/** A page that gathers other pages or stores (the live demo stores, the theme chooser). */
export const collectionData = (name: string, description: string, path: string, items: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name,
  description,
  inLanguage: 'ar',
  url: absolute(path),
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: item.url })),
  },
});

/** A page's place in the site (الرئيسية › … › the page), as the breadcrumb at the top of the page shows it. */
export const breadcrumbData = (trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'الرئيسية', path: '/' }, ...trail].map((step, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: step.name,
    item: absolute(step.path),
  })),
});

/**
 * A tutorial video, as search engines read it: where it plays, how long it is, when it came out. On its
 * own page (`watchPage`) it also lists its chapters as key moments, each with the page's address at that
 * second (`?t=17`), which the page's player starts from.
 */
export const videoData = (tutorial: Tutorial, profile: Profile, watchPage: boolean) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: tutorial.title.ar,
  description: tutorial.description.ar,
  thumbnailUrl: [absolute(tutorial.poster)],
  uploadDate: tutorial.uploaded,
  duration: isoDuration(tutorial.seconds),
  embedUrl: embedUrl(tutorial.youtube),
  url: absolute(`/tutorials/${tutorial.slug}/`),
  inLanguage: 'ar',
  isFamilyFriendly: true,
  publisher: publisher(profile),
  ...(watchPage
    ? {
        hasPart: tutorial.chapters.map((chapter, index) => ({
          '@type': 'Clip',
          name: chapter.title.ar,
          startOffset: chapter.at,
          endOffset: tutorial.chapters[index + 1]?.at ?? tutorial.seconds,
          url: absolute(`/tutorials/${tutorial.slug}/?t=${chapter.at}`),
        })),
      }
    : {}),
});

/** The company's film on the home page, as search engines read a video. */
export const filmData = (film: typeof FILM, profile: Profile) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: film.title.ar,
  description: film.description.ar,
  thumbnailUrl: [absolute(film.poster)],
  uploadDate: film.uploaded,
  duration: isoDuration(film.seconds),
  embedUrl: embedUrl(film.youtube),
  url: absolute('/'),
  inLanguage: 'ar',
  isFamilyFriendly: true,
  publisher: publisher(profile),
});

/** A theme's advert (a vertical video in its guide), as search engines read a video. */
export const promoData = (promo: Promo, profile: Profile) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: promo.title.ar,
  description: promo.description.ar,
  thumbnailUrl: [absolute(promo.poster)],
  uploadDate: promo.uploaded,
  duration: isoDuration(promo.seconds),
  embedUrl: embedUrl(promo.youtube),
  url: absolute(`/theme/${promo.theme}/`),
  inLanguage: 'ar',
  isFamilyFriendly: true,
  publisher: publisher(profile),
});

/** The text of a `<script type="application/ld+json">`: `<` is escaped so no text can close the tag. */
export const ldText = (data: object): string => JSON.stringify(data).replace(/</g, '\\u003c');
