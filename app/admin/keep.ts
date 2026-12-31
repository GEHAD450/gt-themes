'use client';

import { useEffect } from 'react';

/**
 * What a refresh must not lose in the control panel: where the visitor was, and what they had
 * written but not saved yet.
 */

/* ------------------------------------------------------------------ the place, in the address */

export const TABS = ['themes', 'blog', 'library', 'stores', 'sections', 'profile', 'password'] as const;
export type Tab = (typeof TABS)[number];

/** #blog/salla-image-sizes → the tab "blog" with that article open ("" is a new one, null the list). */
export function readPlace(): { tab: Tab; item: string | null } {
  const [tab, item] = decodeURIComponent(window.location.hash.slice(1)).split('/');
  if (!TABS.includes(tab as Tab)) return { tab: 'themes', item: null };
  return { tab: tab as Tab, item: item === undefined ? null : item === 'new' ? '' : item };
}

export function writePlace(tab: Tab, item: string | null = null): void {
  window.history.replaceState(null, '', `#${tab}${item === null ? '' : `/${item || 'new'}`}`);
}

/* ------------------------------------------------------------------ unsaved work */

interface Draft<T> {
  value: T;
  /** The version of the file the changes were made on. */
  sha?: string;
}

const at = (name: string) => `gt-admin-draft:${name}`;

export function dropDraft(name: string): void {
  try {
    localStorage.removeItem(at(name));
  } catch {
    /* no storage in this browser */
  }
}

/**
 * The changes to `name` that were never saved, or null. When the file was changed from another
 * place after them, the visitor decides whether they still count.
 */
export function unsaved<T>(name: string, sha: string | undefined): T | null {
  let draft: Draft<T> | null = null;
  try {
    draft = JSON.parse(localStorage.getItem(at(name)) ?? 'null') as Draft<T> | null;
  } catch {
    /* unreadable: as if there were none */
  }
  if (!draft?.value) return null;
  if (draft.sha === sha || window.confirm('توجد هنا تعديلات لم تُحفظ من زيارة سابقة، والملف تغيّر بعدها من مكان آخر. نسترجعها فوق النسخة الجديدة؟')) return draft.value;
  dropDraft(name);
  return null;
}

/** Copies unsaved changes to this browser while they are being made; a save or "leave without saving" removes the copy. */
export function useDraft<T>(name: string, value: T | null, dirty: boolean, sha: string | undefined): void {
  useEffect(() => {
    if (!dirty || value === null) return;
    const write = () => {
      try {
        localStorage.setItem(at(name), JSON.stringify({ value, sha } satisfies Draft<T>));
      } catch {
        /* full or forbidden: the editor still works, only without the copy */
      }
    };
    const timer = setTimeout(write, 400);
    // a refresh within those 400 ms still keeps the last letters
    window.addEventListener('pagehide', write);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', write);
    };
  }, [name, value, dirty, sha]);
}
