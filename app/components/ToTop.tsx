'use client';

import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLocale } from './Shell';

/** Back to the top of the page: there once a screen and a half has gone by. */
export function ToTop() {
  const { locale } = useLocale();
  const ref = useRef<HTMLButtonElement>(null);
  const label = locale === 'ar' ? 'الرجوع إلى أعلى الصفحة' : 'Back to the top';
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const check = () => {
      const on = window.scrollY > window.innerHeight * 1.5;
      node.classList.toggle('on', on);
      node.tabIndex = on ? 0 : -1;
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      className="to-top"
      tabIndex={-1}
      aria-label={label}
      title={label}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
    >
      <ArrowUp />
    </button>
  );
}
