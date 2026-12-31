'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { GitHubError, type github } from '@/lib/admin';
import type { Theme } from '@/lib/types';
import { explain } from './SignIn';

type Hub = ReturnType<typeof github>;
export interface Stored<T> {
  value: T;
  sha: string;
}

export const ASK_ZID = 'لا تُعرض قبل موافقة زد. هل وافقت زد؟';

/** Writes `change` over the file as it is now; when it was changed from another place meanwhile, over that newer copy. */
export async function store<T>(hub: Hub, token: string, file: string, now: Stored<T>, change: (value: T) => T, message: string): Promise<Stored<T>> {
  const put = async (from: Stored<T>) => {
    const value = change(from.value);
    return { value, sha: await hub.write(file, value, from.sha, message, token) };
  };
  try {
    return await put(now);
  } catch (reason) {
    if (!(reason instanceof GitHubError) || reason.status !== 409) throw reason;
    return put(await hub.read<T>(file, token));
  }
}

/** Every theme with its switch, the hidden ones first. `press` runs a save and tells how it went. */
export function useThemes(hub: Hub, token: string, press: (key: string, name: string, on: boolean, work: () => Promise<void>) => void, say: (note: string) => void) {
  const [themes, setThemes] = useState<Stored<Theme>[] | null>(null);

  useEffect(() => {
    hub
      .list('content/themes', token)
      .then((names) => Promise.all(names.filter((name) => name.endsWith('.json')).map((name) => hub.read<Theme>(`content/themes/${name}`, token))))
      .then((all) => setThemes(all.sort((a, b) => Number(Boolean(b.value.hidden)) - Number(Boolean(a.value.hidden)) || b.value.platform.localeCompare(a.value.platform))))
      .catch((reason) => say(explain(reason)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub, token]);

  const flip = (theme: Stored<Theme>) => {
    const { slug, hidden, name } = theme.value;
    const on = Boolean(hidden);
    if (!window.confirm(on ? `ثيم ${name.ar}: ${ASK_ZID}` : `إخفاء ثيم ${name.ar} من القوائم ومحركات البحث؟ صفحة شرحه تبقى مفتوحة لمن معه رابطها.`)) return;
    press(`theme:${slug}`, `ثيم ${name.ar}`, on, async () => {
      const next = await store<Theme>(
        hub,
        token,
        `content/themes/${slug}.json`,
        theme,
        (value) => {
          const { hidden: _hidden, slug: id, ...rest } = value;
          return (on ? { slug: id, ...rest } : { slug: id, hidden: true, ...rest }) as Theme;
        },
        `Themes: ${on ? 'show' : 'hide'} ${slug}`
      );
      setThemes((all) => all && all.map((item) => (item.value.slug === slug ? next : item)));
    });
  };

  return { themes, flip };
}

/** One press at a time: what is being saved now, and the line that says how it went. */
export function usePress() {
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const press = async (key: string, name: string, on: boolean, work: () => Promise<void>) => {
    setBusy(key);
    setNote('');
    try {
      await work();
      setNote(`${on ? 'ظهر' : 'اختفى'}: ${name}. يصل إلى الموقع خلال دقيقتين تقريباً.`);
    } catch (reason) {
      setNote(explain(reason));
    } finally {
      setBusy('');
    }
  };
  return { busy, note, setNote, press };
}

/** Green and «ظاهر» while visitors see the part. `waiting`: chosen, but its whole section is still hidden. */
export function Switch({ name, on, waiting, busy, locked, onPress }: { name: string; on: boolean; waiting?: boolean; busy: boolean; locked: boolean; onPress: () => void }) {
  const look = !on ? 'flex-row-reverse bg-white/5 text-white/60 ring-white/20' : waiting ? 'bg-brand-500/15 text-brand-200 ring-brand-400/40' : 'bg-green-500/20 text-green-200 ring-green-400/50';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={name}
      disabled={locked}
      onClick={onPress}
      className={`flex min-h-11 w-[6.75rem] shrink-0 items-center justify-between gap-2 rounded-full px-3 text-sm font-bold ring-1 transition disabled:opacity-60 ${look}`}
    >
      <span>{!on ? 'مخفي' : waiting ? 'مختارة' : 'ظاهر'}</span>
      <span className={`grid h-6 w-6 place-items-center rounded-full text-black ${!on ? 'bg-white/40' : waiting ? 'bg-brand-300' : 'bg-green-400'}`}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}</span>
    </button>
  );
}

export function Note({ text }: { text: string }) {
  return text ? (
    <p role="status" className="sticky top-20 z-30 rounded-2xl border border-white/10 bg-bg/90 p-3 text-sm text-white/80 backdrop-blur-xl">
      {text}
    </p>
  ) : null;
}
