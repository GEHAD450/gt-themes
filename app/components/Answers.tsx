'use client';

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { Answer } from '@/lib/guides';
import { pick } from '@/lib/site';
import { useLocale } from './Shell';

/** Questions that open on a tap, each with its answer and where to read more. The text is on the page either way. */
export function Answers({ items }: { items: Answer[] }) {
  const { locale } = useLocale();
  return (
    <div className="card divide-y divide-white/10 overflow-clip">
      {items.map((item, index) => (
        <details key={index} className="group" open={index === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-white transition hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
            <h3 className="text-base">{pick(item.q, locale)}</h3>
            <ChevronDown className="h-5 w-5 shrink-0 text-white/50 transition group-open:rotate-180" />
          </summary>
          <div className="px-5 pb-5 leading-relaxed text-white/70">
            <p>{pick(item.a, locale)}</p>
            {item.more && (
              <Link href={item.more.href} className="mt-2 inline-block font-semibold text-brand-300 underline decoration-brand-400/40 underline-offset-4 hover:text-brand-200">
                {pick(item.more.label, locale)}
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
