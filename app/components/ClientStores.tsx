'use client';

import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import type { ClientStore } from '@/lib/content';
import { asset, pick, PLATFORMS, whatsappLink } from '@/lib/site';
import { Belt } from './Belt';
import Link from './Door';
import { useLocale } from './Shell';
import { Big } from './Words';

/** «متاجر فعّلت ثيماتنا»: clients' stores, added from the control panel. They go by without an end; a single store stands alone. */
export function ClientStores({ stores, whatsapp }: { stores: ClientStore[]; whatsapp: string }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const Arrow = isAr ? ArrowUpLeft : ArrowUpRight;
  const cards = stores.map((store) => {
    const theme = pick(store.themeName, locale), platform = pick(PLATFORMS[store.platform].name, locale);
    return (
      <li key={store.id}>
        <a href={store.url} target="_blank" rel="noreferrer" className="client-pic" aria-label={isAr ? `افتح متجر ${store.name}` : `Open ${store.name}`}>
          {/* not lazy: a picture that enters by moving would arrive empty */}
          {store.image ? <img src={asset(store.image)} alt="" decoding="async" fetchPriority="low" /> : <span aria-hidden="true">{[...store.name.trim()][0]}</span>}
        </a>
        <h3>{store.name}</h3>
        {store.note && (isAr || !/[\u0600-\u06ff]/.test(store.note)) && <p>{store.note}</p>}
        <p className="client-theme">
          {store.themeOpen ? (
            <Link href={`/theme/${store.theme}/`}>{isAr ? `ثيم ${theme} على ${platform}` : `${theme} theme on ${platform}`}</Link>
          ) : isAr ? `ثيم ${theme} على ${platform}` : `${theme} theme on ${platform}`}
        </p>
        <a href={store.url} target="_blank" rel="noreferrer" className="b1">
          {isAr ? 'زيارة المتجر' : 'Visit the store'}
          <Arrow className="h-5 w-5" />
        </a>
      </li>
    );
  });
  return (
    <section id="stores" className="band serv night">
      <Big title={isAr ? 'متاجر فعّلت' : 'Stores running'} accent={isAr ? 'ثيماتنا' : 'our themes'}>
        <p className="lead">{isAr ? 'متاجر عملاء تعمل بثيماتنا الآن. افتح أي متجر وتصفّحه من جوالك.' : 'Client stores running our themes now. Open any of them on your phone.'}</p>
      </Big>
      {stores.length > 1 ? <Belt className="clients">{cards}</Belt> : <ul className="clients one">{cards}</ul>}
      <div className="act after">
        <a href={whatsappLink(whatsapp, isAr ? 'مرحباً، فعّلت ثيمكم على متجري وأريد إضافته إلى موقعكم. رابط المتجر: ' : 'Hello, my store runs your theme and I would like it listed on your site. Its address: ')} target="_blank" rel="noreferrer" className="b2">
          {isAr ? 'فعّلت ثيمنا؟ أرسل رابط متجرك' : 'Running our theme? Send your store’s link'}
        </a>
      </div>
    </section>
  );
}
