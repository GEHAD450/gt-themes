'use client';

import { useEffect, useState } from 'react';
import type { github } from '@/lib/admin';
import { ALL_LANDINGS } from '@/lib/landings';
import { HOME_PARTS, PAGE_PARTS, SITE_PARTS, type Part } from '@/lib/sections';
import { explain } from './SignIn';
import { ASK_ZID, Note, store, Switch, usePress, useThemes, type Stored } from './switches';

type Switches = Record<string, boolean>;

const FILE = 'content/sections.json';

/** «إظهار وإخفاء»: a button for every section, page, theme and landing page of the site. Each press is saved at once. */
export function SectionsTab({ hub, token }: { hub: ReturnType<typeof github>; token: string }) {
  const [switches, setSwitches] = useState<Stored<Switches> | null>(null);
  const { busy, note, setNote, press } = usePress();
  const { themes, flip: flipTheme } = useThemes(hub, token, press, setNote);

  useEffect(() => {
    hub.read<Switches>(FILE, token).then(setSwitches).catch((reason) => setNote(explain(reason)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub, token]);

  const flip = (part: Part, ask = '') => {
    if (!switches) return;
    const on = switches.value[part.key] === false;
    if (ask && !window.confirm(ask)) return;
    void press(part.key, part.name, on, async () => setSwitches(await store<Switches>(hub, token, FILE, switches, (value) => ({ ...value, [part.key]: on }), `Site: ${on ? 'show' : 'hide'} ${part.key}`)));
  };

  if (!switches) return <p className="mt-10 text-center text-white/50">{note || 'جارٍ تحميل الأقسام…'}</p>;
  const shown = (key: string) => switches.value[key] !== false;
  const row = (part: Part, ask?: string, waiting?: boolean) => (
    <Row key={part.key} name={part.name} note={part.note} on={shown(part.key)} waiting={waiting} busy={busy === part.key} locked={Boolean(busy)} onPress={() => flip(part, ask)} />
  );
  const landings = shown('landings');

  return (
    <div className="mt-6 space-y-6">
      <p className="text-sm leading-relaxed text-white/60">اضغطوا على الزر ليظهر القسم، واضغطوا مرة أخرى ليختفي. الحفظ تلقائي مع كل ضغطة.</p>
      <Note text={note} />

      <Group title="صفحات الهبوط بزد" text="الزر الأول للقسم كله: صفحته، ومكانه في الصفحة الرئيسية، ورابطه في القائمة وأسفل الموقع. وتحته زر لكل صفحة هبوط وحدها.">
        {row({ key: 'landings', name: 'قسم صفحات الهبوط كله', note: landings ? undefined : 'مخفي حتى توافق زد. الصفحات المختارة تحته تظهر معه.' }, landings ? 'إخفاء قسم صفحات الهبوط من الموقع كله؟' : `صفحات الهبوط ${ASK_ZID}`)}
        {ALL_LANDINGS.map((page) => row({ key: `landing:${page.id}`, name: `${page.name.ar}: ${page.line.ar}` }, undefined, !landings))}
      </Group>

      <Group title="الثيمات" text="زر لكل ثيم. الثيم المخفي لا يظهر في أي قائمة، وصفحة شرحه تفتح برابطها فقط.">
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

      <Group title="أقسام الصفحة الرئيسية" text="الواجهة وقسم «تواصل» ثابتان، لأن أزرار الموقع كلها تصل إليهما.">
        {HOME_PARTS.map((part) => row(part))}
      </Group>

      <Group title="في كل الصفحات" text="أشياء ثابتة على الشاشة في الموقع كله.">
        {SITE_PARTS.map((part) => row(part))}
      </Group>

      <Group title="صفحات الموقع" text="الصفحة المخفية تخرج من القائمة والروابط ومحركات البحث، وتبقى مفتوحة لمن معه رابطها. الدعم والخصوصية ثابتتان.">
        {PAGE_PARTS.map((part) => row(part, shown(part.key) ? `إخفاء صفحة «${part.name}»؟ ستخرج من نتائج جوجل، ورجوعها إلى ترتيبها بعد الإظهار يأخذ وقتاً.` : undefined))}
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

function Row({ name, note, ...button }: { note?: string } & React.ComponentProps<typeof Switch>) {
  return (
    <div className="flex items-center gap-4 p-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className={`font-semibold leading-relaxed ${button.on ? 'text-white' : 'text-white/50'}`}>{name}</p>
        {note && <p className="mt-0.5 text-xs leading-relaxed text-white/45">{note}</p>}
      </div>
      <Switch name={name} {...button} />
    </div>
  );
}
