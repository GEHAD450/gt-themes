'use client';

import { useEffect, useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { absolute } from '@/lib/site';
import { useLocale, WhatsAppIcon } from './Shell';

const mark = (d: string) =>
  function Mark({ className }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
        <path d={d} />
      </svg>
    );
  };
const XIcon = mark('M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z');
const FacebookIcon = mark(
  'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
);
const TelegramIcon = mark(
  'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
);

/** Puts text on the clipboard, also where the browser only knows the old way. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement('textarea');
    box.value = text;
    box.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(box);
    box.select();
    const done = document.execCommand('copy');
    box.remove();
    return done;
  }
}

/**
 * The ways a page is passed on: copied, sent, or posted. They are plain links, so nothing is loaded from the networks.
 * On a phone the last button opens its own share sheet, where the reader finds every app they have.
 */
export function ShareArticle({ path, title, heading }: { path: string; title: string; heading?: boolean }) {
  const { locale } = useLocale();
  const isAr = locale === 'ar';
  const [copied, setCopied] = useState(false);
  const [sheet, setSheet] = useState(false);
  const url = absolute(path);

  useEffect(() => setSheet(typeof navigator.share === 'function'), []);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const ways = [
    { name: isAr ? 'واتساب' : 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`, Icon: WhatsAppIcon },
    { name: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, Icon: XIcon },
    { name: isAr ? 'فيسبوك' : 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, Icon: FacebookIcon },
    { name: isAr ? 'تيليجرام' : 'Telegram', href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, Icon: TelegramIcon },
  ];
  // under the title the row stays on one line of a phone: its share sheet already holds the other two networks
  const shown = heading || !sheet ? ways : ways.slice(0, 2);
  const button = 'inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/75 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-400/60';

  return (
    <div role="group" aria-label={isAr ? 'مشاركة المقال' : 'Share this article'} className={heading ? 'card mt-12 flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-start' : 'mt-5'}>
      {heading && <p className="flex-1 text-lg font-bold text-white">{isAr ? 'أفادك المقال؟ شاركه' : 'Was it useful? Share it'}</p>}
      <div className={`flex flex-wrap items-center gap-2 ${heading ? 'justify-center' : ''}`}>
        {shown.map(({ name, href, Icon }) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" title={name} aria-label={isAr ? `شارك على ${name}` : `Share on ${name}`} className={`${button} w-11`}>
            <Icon className="h-5 w-5" />
          </a>
        ))}
        <button type="button" onClick={async () => setCopied(await copyText(url))} className={`${button} gap-2 px-4 text-sm font-semibold`}>
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Link2 className="h-4 w-4" />}
          <span aria-live="polite">{copied ? (isAr ? 'تم نسخ الرابط' : 'Link copied') : isAr ? 'نسخ الرابط' : 'Copy link'}</span>
        </button>
        {sheet && (
          <button type="button" onClick={() => navigator.share({ title, url }).catch(() => undefined)} className={`${button} gap-2 px-4 text-sm font-semibold`}>
            <Share2 className="h-4 w-4" />
            {isAr ? 'مشاركة' : 'Share'}
          </button>
        )}
      </div>
    </div>
  );
}
