import { getPosts, getProfile, getThemes } from '@/lib/content';
import { LANDINGS, LANDINGS_LIVE, LANDING_PRICE } from '@/lib/landings';
import { opens } from '@/lib/sections';
import { SITE_DESCRIPTION } from '@/lib/seo';
import { PRICED } from '@/lib/services';
import { absolute, offerText, PLATFORMS } from '@/lib/site';

/**
 * /llms.txt: the site in plain words for AI assistants and their search (ChatGPT, Claude, Perplexity...):
 * who GT-THEMES is, every theme with its platform, price and guide, the services, and how to reach us.
 * Built from the same content as the pages, so it never says something the site does not.
 */
export const dynamic = 'force-static';

export function GET(): Response {
  const profile = getProfile();
  const themes = getThemes();
  const services = profile.services ?? [];
  const posts = getPosts().slice(0, 12);
  const line = (text: string) => text.replace(/\s+/g, ' ').trim();

  const themeLine = (theme: (typeof themes)[number]) => {
    const platform = PLATFORMS[theme.platform].name;
    const sale = theme.store_url && theme.price ? `${offerText(theme, 'ar')} قبل الضريبة، يُشترى من سوق ثيمات ${platform.ar}: ${theme.store_url}` : `بانتظار اعتماد ${platform.ar}، السعر يُعلن عند النشر`;
    return `- [${theme.name.ar} (${theme.name.en})](${absolute(`/theme/${theme.slug}/`)}): ثيم ${platform.ar} (${platform.en} theme). ${line(theme.summary?.ar ?? theme.tagline?.ar ?? '')} السعر: ${sale}.`;
  };

  const text = [
    `# ${profile.brand}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `${profile.brand} شركة تطوير ثيمات لمنصتي سلة وزد السعوديتين للتجارة الإلكترونية. تبيع ثيمات جاهزة في سوق ثيمات كل منصة، ولكل ثيم شرح مصوّر لكل قسم ومتاجر تجريبية حيّة، وتقدّم خدمات مدفوعة للمتاجر إلى جانب الثيمات. لغة الموقع العربية، وفيه نسخة إنجليزية.`,
    `${profile.brand} is a theme studio for the Saudi e-commerce platforms Salla and Zid: ready-made themes sold in each platform's theme market, an illustrated guide for every theme, live demo stores, and paid store services besides the themes.`,
    '',
    `## الثيمات`,
    '',
    ...themes.map(themeLine),
    '',
    '## الخدمات',
    '',
    ...services.map((service) => `- ${service.title.ar} (${service.title.en}): ${line(service.text.ar)}`),
    ...PRICED.map((service) => `- ${service.name.ar} (${service.name.en}): ${service.from ? 'يبدأ من ' : ''}${service.price} ريال${service.monthly ? ' شهريًا' : ''}. ${absolute('/services/')}`),
    '',
    ...(LANDINGS_LIVE ? ['## صفحات هبوط لمتاجر زد', '', `صفحات هبوط جاهزة لمنتج واحد، سعر الصفحة ${LANDING_PRICE} ريال: ${absolute('/landing-pages/')}`, '', ...LANDINGS.map((page) => `- ${page.name.ar} (${page.name.en}): ${line(page.line.ar)}`), ''] : []),
    '## صفحات مهمة',
    '',
    ...[
      ['ثيمات زد', '/platform/zid/'],
      ['ثيمات سلة', '/platform/salla/'],
      ['أي ثيم يناسب متجري؟', '/which-theme/'],
      ['متاجر تجريبية حيّة', '/demos/'],
      ['من نحن', '/about/'],
      ['الدعم والاسترجاع', '/support/'],
      ['المدونة', '/blog/'],
    ]
      .filter(([, path]) => opens(path))
      .map(([name, path]) => `- [${name}](${absolute(path)})`),
    '',
    '## أحدث المقالات',
    '',
    ...posts.map((post) => `- [${post.title.ar}](${absolute(`/blog/${post.slug}/`)}): ${line(post.summary.ar)}`),
    '',
    '## التواصل',
    '',
    ...(profile.email ? [`- البريد: ${profile.email}`] : []),
    ...(profile.email_sales ? [`- المبيعات: ${profile.email_sales}`] : []),
    ...(profile.email_support ? [`- الدعم: ${profile.email_support}`] : []),
    `- الموقع: ${absolute('/')}`,
    '',
  ].join('\n');

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
