'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { GitHubError, type github } from '@/lib/admin';
import { ALL_LANDINGS } from '@/lib/landings';
import { HOME_PARTS, PAGE_PARTS, type Part } from '@/lib/sections';
import type { Theme } from '@/lib/types';
import { explain } from './SignIn';

type Hub = ReturnType<typeof github>;
type Switches = Record<string, boolean>;

const FILE = 'content/sections.json';
const ASK_ZID = 'لا تُعرض قبل موافقة زد. هل وافقت زد؟';

/** «إظهار وإخفاء»: a button for every section, page and theme of the site. Each press is saved at once. */
export function SectionsTab({ hub, token }: { hub: Hub; token: string }) {
  const [switches, setSwitches] = useState<{ value: Switches; sha: string } | null>(null);
  const [themes, setThemes] = useState<{ value: Theme; sha: string }[] | null>(null);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    hub.read<Switches>(FILE, token).then(setSwitches).catch((reason) => setNote(explain(reason)));
    hub
      .list('content/themes', token)
      .then((names) => Promise.all(names.filter((name) => name.endsWith('.json')).map((name) => hub.read<Theme>(`content/themes/${name}`, token))))
      .then((all) => setThemes(all.sort((a, b) => Number(Boolean(b.value.hidden)) - Number(Boolean(a.value.hidden)) || a.value.platform.localeCompare(b.value.platform))))
      .catch((reason) => setNote(explain(reason)));
  }, [hub, token]);

  /** Writes `change` over the file as it is now; when it was changed from another place meanwhile, over that newer copy. */
  const store = async <T,>(file: string, now: { value: T; sha: string }, change: (value: T) => T, message: string) => {
    const put = async (from: { value: T; sha: string }) => {
      const value = change(from.value);
      return { value, sha: await hub.write(file, value, from.sha, message, token) };
    };
    try {
      return await put(now);
    } catch (reason) {
      if (!(reason instanceof GitHubError) || reason.status !== 409) throw reason;
      return put(await hub.read<T>(file, token));
    }
  };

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

  const flip = (part: Part, ask = '') => {
    if (!switches) return;
    const on = switches.value[part.key] === false;
    if (ask && !window.confirm(ask)) return;
    void press(part.key, part.name, on, async () => setSwitches(await store(FILE, switches, (value) => ({ ...value, [part.key]: on }), `Site: ${on ? 'show' : 'hide'} ${part.key}`)));
  };

  const flipTheme = (theme: { value: Theme; sha: string }) => {
    const { slug, hidden, name } = theme.value;
    const on = Boolean(hidden);
    if (!window.confirm(on ? `ثيم ${name.ar}: ${ASK_ZID}` : `إخفاء ثيم ${name.ar} من القوائم ومحركات البحث؟ صفحة شرحه تبقى مفتوحة لمن معه رابطها.`)) return;
    void press(`theme:${slug}`, `ثيم ${name.ar}`, on, async () => {
      const next = await store(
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

  if (!switches) return <p className="mt-10 text-center text-white/50">{note || 'جارٍ تحميل الأقسام…'}</p>;
  const shown = (key: string) => switches.value[key] !== false;
  const row = (part: Part, ask?: string, off?: boolean) => (
    <Row key={part.key} name={part.name} note={part.note} on={shown(part.key)} busy={busy === part.key} locked={Boolean(busy) || Boolean(off)} onPress={() => flip(part, ask)} />
  );
  const landings = shown('landings');

  return (
    <div className="mt-6 space-y-6">
      <p className="text-sm leading-relaxed text-white/60">اضغطوا على الزر ليظهر القسم، واضغطوا مرة أخرى ليختفي. الحفظ تلقائي مع كل ضغطة.</p>
      {note && (
        <p role="status" className="sticky top-20 z-30 rounded-2xl border border-white/10 bg-bg/90 p-3 text-sm text-white/80 backdrop-blur-xl">
          {note}
        </p>
      )}

      <Group title="صفحات الهبوط بزد" text="زر واحد للقسم كله: صفحته، ومكانه في الصفحة الرئيسية، ورابطه في القائمة وأسفل الموقع.">
        {row({ key: 'landings', name: 'قسم صفحات الهبوط', note: landings ? undefined : 'مخفي حتى توافق زد على الصفحات.' }, landings ? 'إخفاء قسم صفحات الهبوط من الموقع كله؟' : `صفحات الهبوط ${ASK_ZID}`)}
        {landings && ALL_LANDINGS.map((page) => row({ key: `landing:${page.id}`, name: `${page.name.ar}: ${page.line.ar}` }))}
      </Group>

      <Group title="أقسام الصفحة الرئيسية" text="الواجهة وقسم «تواصل» ثابتان، لأن أزرار الموقع كلها تصل إليهما.">
        {HOME_PARTS.map((part) => row(part))}
      </Group>

      <Group title="صفحات الموقع" text="الصفحة المخفية تخرج من القائمة والروابط ومحركات البحث، وتبقى مفتوحة لمن معه رابطها. الدعم والخصوصية ثابتتان.">
        {PAGE_PARTS.map((part) => row(part, shown(part.key) ? `إخفاء صفحة «${part.name}»؟ ستخرج من نتائج جوجل، ورجوعها إلى ترتيبها بعد الإظهار يأخذ وقتاً.` : undefined))}
      </Group>

      <Group title="الثيمات" text="الثيم المخفي لا يظهر في أي قائمة، وصفحة شرحه تفتح برابطها فقط.">
        {!themes && <p className="p-4 text-sm text-white/50">جارٍ تحميل الثيمات…</p>}
        {themes?.map((theme) => (
          <Row
            key={theme.value.slug}
            name={`${theme.value.name.ar} (${theme.value.platform === 'zid' ? 'زد' : 'سلة'})`}
            note={theme.value.hidden && !theme.value.store_url ? 'بدون رابط شراء بعد: يُضاف من «الثيمات والشروح».' : undefined}
            on={!theme.value.hidden}
            busy={busy === `theme:${theme.value.slug}`}
            locked={Boolean(busy)}
            onPress={() => flipTheme(theme)}
          />
        ))}
      </Group>
    </div>
  );
}

function Group({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="card overflow-hidden">
      <div className="p-4 sm:p-6">
        <h2 className="font-bold text-white">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-white/55">{text}</p>
      </div>
      <div className="divide-y divide-white/10 border-t border-white/10">{children}</div>
    </section>
  );
}

/** One part and its button: green and «ظاهر» while visitors see it. */
function Row({ name, note, on, busy, locked, onPress }: { name: string; note?: string; on: boolean; busy: boolean; locked: boolean; onPress: () => void }) {
  return (
    <div className="flex items-center gap-4 p-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className={`font-semibold leading-relaxed ${on ? 'text-white' : 'text-white/50'}`}>{name}</p>
        {note && <p className="mt-0.5 text-xs leading-relaxed text-white/45">{note}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={name}
        disabled={locked}
        onClick={onPress}
        className={`flex min-h-11 w-[6.75rem] shrink-0 items-center justify-between gap-2 rounded-full px-3 text-sm font-bold transition disabled:opacity-60 ${on ? 'bg-green-500/20 text-green-200 ring-1 ring-green-400/50' : 'flex-row-reverse bg-white/5 text-white/60 ring-1 ring-white/20'}`}
      >
        <span>{on ? 'ظاهر' : 'مخفي'}</span>
        <span className={`grid h-6 w-6 place-items-center rounded-full ${on ? 'bg-green-400 text-black' : 'bg-white/40 text-black'}`}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}</span>
      </button>
    </div>
  );
}
