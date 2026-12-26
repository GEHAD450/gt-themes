'use client';

import Link from 'next/link';
import type { Answer } from '@/lib/guides';
import { pick } from '@/lib/site';
import { useLocale } from './Shell';

/** Questions that open on a tap, each with its answer and where to read more. The text is on the page either way. */
export function Answers({ items }: { items: Answer[] }) {
  const { locale } = useLocale();
  return (
    <div className="rows answers">
      {items.map((item, index) => (
        <details key={index} open={index === 0}>
          <summary>
            <h3>{pick(item.q, locale)}</h3>
          </summary>
          <div>
            <p>{pick(item.a, locale)}</p>
            {item.more && (
              <Link href={item.more.href} className="more">
                {pick(item.more.label, locale)}
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
