'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, ExternalLink, Eye, Loader2, Search, Send, Undo2, X } from 'lucide-react';
import type { Library, LibraryEntry, LibraryStatus, Post } from '@/lib/types';
import { github, GitHubError } from '@/lib/admin';
import { KIND_NAMES, LIBRARY_INDEX, libraryPost, riyadhDay, unzip, zip } from '@/lib/library';
import { asset } from '@/lib/site';
import { Prose } from '../components/Prose';

type Hub = ReturnType<typeof github>;
type Change = { path: string; bytes: Uint8Array | null };

const STATUS: Record<LibraryStatus, { name: string; tone: string }> = {
  ready: { name: 'جاهز', tone: 'bg-brand-500/20 text-brand-200' },
  scheduled: { name: 'مجدول', tone: 'bg-amber-400/15 text-amber-200' },
  published: { name: 'منشور', tone: 'bg-green-400/15 text-green-300' },
  planned: { name: 'قيد التجهيز', tone: 'bg-white/10 text-white/55' },
};
const ORDER: LibraryStatus[] = ['ready', 'scheduled', 'published', 'planned'];

/** A message that starts with "!" is already in words for the owner. */
const said = (text: string) => new Error(`!${text}`);

function why(error: unknown): string {
  if (error instanceof GitHubError) {
    if (error.status === 401) return 'مفتاح GitHub لم يعد صالحاً: يلزم إعداد مفتاح جديد.';
    if (error.status === 403) return 'المفتاح لا يملك صلاحية الكتابة على المستودع.';
    if (error.status === 409 || error.status === 422) return 'تغيّرت المكتبة من مكان آخر في اللحظة نفسها. أعيدوا المحاولة.';
    return `GitHub: ${error.message}`;
  }
  if (error instanceof Error && error.message.startsWith('!')) return error.message.slice(1);
  return 'تعذّر الاتصال. تأكدوا من الإنترنت ثم أعيدوا المحاولة.';
}

const day = (ymd: string) => new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${ymd}T00:00:00Z`));
const month = (ymd: string) => new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd.slice(0, 7)}-01T00:00:00Z`));
const moment = (iso: string) =>
  new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const two = (n: number) => String(n).padStart(2, '0');
/** An ISO time as a datetime-local field holds it: this device's local time. */
const fieldOf = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
};
const ZONES: Record<string, string> = { 'Africa/Cairo': 'القاهرة', 'Asia/Riyadh': 'الرياض', 'Asia/Dubai': 'دبي', 'Asia/Kuwait': 'الكويت', 'Asia/Qatar': 'الدوحة', 'Asia/Bahrain': 'البحرين' };
const zone = () => {
  const name = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return ZONES[name] ?? name;
};

/**
 * The articles written ahead. Each waits here, out of the site, until the owner publishes it or
 * gives it a day and an hour; `.github/workflows/publish-scheduled.yml` publishes a scheduled one
 * at its time (`clock.yml` wakes it), with every device switched off.
 */
export function LibraryTab({ hub, token }: { hub: Hub; token: string }) {
  const [library, setLibrary] = useState<Library | null>(null);
  const [note, setNote] = useState('');
  /** The article being worked on ("all" for every ready one). */
  const [busy, setBusy] = useState<string | null>(null);
  const [show, setShow] = useState<LibraryStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<{ slug: string; value: string } | null>(null);
  const [preview, setPreview] = useState<Post | null>(null);
  const [hour, setHour] = useState('09:00');

  const load = async () => {
    const bytes = await hub.bytes(LIBRARY_INDEX, token);
    setLibrary(bytes ? (JSON.parse(await unzip(bytes)) as Library) : { entries: [] });
  };
  useEffect(() => {
    load().catch((error) => setNote(why(error)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub, token]);

  useEffect(() => {
    if (!preview) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setPreview(null);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [preview]);

  /**
   * Reads the library at the branch's newest commit, lets `change` edit it, and commits the edit
   * with the files it adds or removes, all in one commit. When the branch moves meanwhile (the
   * publisher of scheduled articles, another device), it reads again and starts over.
   */
  const run = async (slug: string, message: string, change: (library: Library, at: string) => Promise<{ files?: Change[]; done: string }>) => {
    setBusy(slug);
    setNote('');
    try {
      for (let attempt = 1; ; attempt++) {
        const at = await hub.head(token);
        const bytes = await hub.bytes(LIBRARY_INDEX, token, at);
        if (!bytes) throw said('لم أجد المكتبة في المستودع.');
        const fresh = JSON.parse(await unzip(bytes)) as Library;
        const { files = [], done } = await change(fresh, at);
        try {
          await hub.commit(at, [...files, { path: LIBRARY_INDEX, bytes: await zip(JSON.stringify(fresh) + '\n') }], message, token);
          setLibrary(fresh);
          setNote(done);
          return true;
        } catch (error) {
          if (!(error instanceof GitHubError && error.status === 422) || attempt >= 3) throw error;
        }
      }
    } catch (error) {
      setNote(why(error));
      await load().catch(() => undefined);
      return false;
    } finally {
      setBusy(null);
    }
  };

  const entryOf = (from: Library, slug: string, allowed: LibraryStatus[]): LibraryEntry => {
    const entry = from.entries.find((item) => item.slug === slug);
    if (!entry || !allowed.includes(entry.status)) throw said('تغيّرت حالة المقال من مكان آخر، وحُدّثت القائمة.');
    return entry;
  };

  const schedule = async (slug: string, value: string) => {
    const when = new Date(value);
    if (!value || Number.isNaN(when.getTime())) return setNote('الميعاد غير مكتمل: يلزم اختيار اليوم والساعة.');
    if (when.getTime() < Date.now() + 60_000) return setNote('هذا الميعاد فات. اختاروا وقتاً قادماً، أو استعملوا «نشر الآن».');
    const ok = await run(slug, `Library: schedule ${slug}`, async (from) => {
      const entry = entryOf(from, slug, ['ready', 'scheduled']);
      entry.status = 'scheduled';
      entry.at = when.toISOString();
      return { done: `تمت الجدولة: ينزل المقال ${moment(entry.at)}، في دقائق من الميعاد.` };
    });
    if (ok) setEditing(null);
  };

  const unschedule = (slug: string) =>
    run(slug, `Library: unschedule ${slug}`, async (from) => {
      const entry = entryOf(from, slug, ['scheduled']);
      entry.status = 'ready';
      delete entry.at;
      return { done: 'أُلغيت الجدولة. المقال جاهز وينتظر ميعاداً.' };
    });

  const publishNow = (entry: LibraryEntry) => {
    if (!window.confirm(`نشر «${entry.title}» على الموقع الآن؟`)) return;
    void run(entry.slug, `Blog: publish ${entry.slug}`, async (from, at) => {
      const current = entryOf(from, entry.slug, ['ready', 'scheduled']);
      const source = libraryPost(entry.slug);
      const target = `content/blog/${entry.slug}.json`;
      const [bytes, taken] = await Promise.all([hub.bytes(source, token, at), hub.bytes(target, token, at)]);
      if (taken) throw said('في المدونة مقال بالاسم نفسه في الرابط.');
      if (!bytes) throw said('لم أجد نص المقال في المكتبة.');
      const post = JSON.parse(await unzip(bytes)) as Post;
      const today = riyadhDay();
      current.status = 'published';
      current.published = today;
      delete current.at;
      return {
        files: [
          { path: target, bytes: new TextEncoder().encode(JSON.stringify({ ...post, slug: entry.slug, date: today, published: true }, null, 2) + '\n') },
          { path: source, bytes: null },
        ],
        done: 'نُشر المقال. يظهر على الموقع خلال دقيقتين تقريباً.',
      };
    });
  };

  const scheduleAll = () => {
    const ready = library?.entries.filter((entry) => entry.status === 'ready').length ?? 0;
    if (!ready || !window.confirm(`جدولة ${ready.toLocaleString('ar-EG')} مقال جاهز، كلٌّ في يومه المقترح الساعة ${hour}؟`)) return;
    void run('all', 'Library: schedule the ready articles', async (from) => {
      let set = 0;
      let past = 0;
      for (const entry of from.entries) {
        if (entry.status !== 'ready') continue;
        const when = new Date(`${entry.suggested}T${hour}`);
        if (when.getTime() < Date.now() + 60_000) {
          past++;
          continue;
        }
        entry.status = 'scheduled';
        entry.at = when.toISOString();
        set++;
      }
      if (!set) throw said('كل المقالات الجاهزة فات يومها المقترح: جدولوها واحداً واحداً بمواعيد قادمة.');
      return {
        done: `جُدول ${set.toLocaleString('ar-EG')} مقال.${past ? ` و${past.toLocaleString('ar-EG')} فات يومها المقترح فبقيت «جاهز»: جدولوها بمواعيد قادمة.` : ''}`,
      };
    });
  };

  const open = async (slug: string) => {
    setBusy(slug);
    setNote('');
    try {
      const bytes = await hub.bytes(libraryPost(slug), token);
      if (!bytes) throw said('لم أجد نص المقال في المكتبة.');
      setPreview(JSON.parse(await unzip(bytes)) as Post);
    } catch (error) {
      setNote(why(error));
    } finally {
      setBusy(null);
    }
  };

  /** A picture as the repository has it: the site itself shows it only once the article is out. */
  const shown = (picture: string) => (picture.startsWith('/') ? hub.raw(`public${picture}`) : picture);

  if (!library) return <p className="mt-10 text-center text-white/50">{note || 'جارٍ تحميل المكتبة…'}</p>;

  const count = (status: LibraryStatus) => library.entries.filter((entry) => entry.status === status).length;
  /** The article whose turn it is: the next scheduled one, or else the first ready one by its suggested day. */
  const next =
    library.entries.filter((entry) => entry.status === 'scheduled' && entry.at).sort((a, b) => Date.parse(a.at!) - Date.parse(b.at!))[0] ??
    library.entries.filter((entry) => entry.status === 'ready').sort((a, b) => a.suggested.localeCompare(b.suggested))[0];
  const words = query.trim();
  const listed = library.entries
    .map((entry, index) => ({ entry, n: index + 1 }))
    .filter(({ entry }) => (show === 'all' || entry.status === show) && (!words || `${entry.title} ${entry.phrase}`.includes(words)));
  const months: { name: string; items: typeof listed }[] = [];
  for (const item of listed) {
    const name = month(item.entry.suggested);
    if (months.at(-1)?.name !== name) months.push({ name, items: [] });
    months.at(-1)!.items.push(item);
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {ORDER.map((status) => (
            <span key={status} className={`rounded-md px-2.5 py-1 font-semibold ${STATUS[status].tone}`}>
              {STATUS[status].name}: {count(status).toLocaleString('ar-EG')}
            </span>
          ))}
        </div>
        <p className="text-sm leading-loose text-white/60">
          المقالات هنا لا تظهر على الموقع ولا في جوجل قبل نشرها. «نشر الآن» يُظهر المقال خلال دقيقتين، و«جدولة» تنشره وحدها في ميعاده، بفارق دقائق قليلة، حتى
          والأجهزة مغلقة. بعد النشر يُعدَّل المقال من تبويب «المدونة». المواعيد بتوقيت هذا الجهاز: {zone()}.
        </p>
        {next && (
          <p className="rounded-xl border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
            <b>عليه الدور:</b> «{next.title}»{' '}
            {next.status === 'scheduled' && next.at ? `· ينزل وحده ${moment(next.at)}` : '· جاهز وينتظر ميعاداً'}
          </p>
        )}
        {count('ready') > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="text-sm text-white/70">جدولة كل المقالات الجاهزة على أيامها المقترحة، الساعة</span>
            <input type="time" className="field w-auto" dir="ltr" value={hour} onChange={(event) => setHour(event.target.value)} aria-label="ساعة النشر" />
            <button type="button" className="btn btn-ghost px-4 py-2" disabled={busy !== null} onClick={scheduleAll}>
              {busy === 'all' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />}
              جدولة الكل
            </button>
          </div>
        )}
        {note && (
          <p role="status" className="rounded-xl bg-white/5 px-4 py-3 text-sm leading-relaxed text-white/85">
            {note}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['all', ...ORDER] as const).map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={show === status}
            onClick={() => setShow(status)}
            className={`btn px-3.5 py-2 text-sm ${show === status ? 'btn-primary' : 'btn-ghost'}`}
          >
            {status === 'all' ? 'الكل' : STATUS[status].name}
          </button>
        ))}
        <label className="relative min-w-[14rem] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input className="field ps-9" type="search" placeholder="بحث في العناوين وجمل البحث" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>

      {library.entries.length === 0 && <p className="card p-6 text-center text-white/50">المكتبة فارغة حتى الآن.</p>}
      {library.entries.length > 0 && months.length === 0 && <p className="card p-6 text-center text-white/50">لا مقالات بهذا الاختيار.</p>}

      {months.map(({ name, items }) => (
        <section key={name}>
          <h2 className="mb-3 text-lg font-black text-white">
            {name} <span className="text-sm font-normal text-white/40">· {items.length.toLocaleString('ar-EG')} مقال</span>
          </h2>
          <ul className="card divide-y divide-white/10">
            {items.map(({ entry, n }) => (
              <li key={entry.slug} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-start">
                <span className="w-8 shrink-0 pt-0.5 font-mono text-sm text-white/35">{n}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-relaxed text-white">{entry.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/45">
                    {KIND_NAMES[entry.kind]} · جملة البحث: «{entry.phrase}» · المقترح: {day(entry.suggested)}
                    {entry.note ? ` · ${entry.note}` : ''}
                    {entry.words ? ` · ${entry.words.toLocaleString('ar-EG')} كلمة` : ''}
                  </p>
                  {entry.status === 'scheduled' && entry.at && <p className="mt-2 text-sm font-semibold text-amber-200">ينزل: {moment(entry.at)}</p>}
                  {entry.status === 'published' && entry.published && (
                    <p className="mt-2 text-sm text-green-300">
                      نُشر يوم {day(entry.published)} ·{' '}
                      <a href={asset(`/blog/${entry.slug}/`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">
                        فتحه على الموقع
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </p>
                  )}
                  {editing?.slug === entry.slug && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="datetime-local"
                        className="field w-auto"
                        dir="ltr"
                        value={editing.value}
                        onChange={(event) => setEditing({ slug: entry.slug, value: event.target.value })}
                        aria-label="يوم النشر وساعته"
                      />
                      <button type="button" className="btn btn-primary px-4 py-2" disabled={busy !== null} onClick={() => void schedule(entry.slug, editing.value)}>
                        حفظ الميعاد
                      </button>
                      <button type="button" className="btn btn-ghost px-4 py-2" onClick={() => setEditing(null)}>
                        إلغاء
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {entry.slug === next?.slug && <span className="rounded-md bg-amber-300 px-2.5 py-1 text-xs font-bold text-black">عليه الدور</span>}
                  <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${STATUS[entry.status].tone}`}>{STATUS[entry.status].name}</span>
                  {(entry.status === 'ready' || entry.status === 'scheduled') && (
                    <>
                      <button type="button" className="btn btn-ghost px-3 py-1.5 text-sm" disabled={busy !== null} onClick={() => void open(entry.slug)}>
                        <Eye className="h-4 w-4" />
                        معاينة
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost px-3 py-1.5 text-sm"
                        disabled={busy !== null}
                        onClick={() => setEditing({ slug: entry.slug, value: entry.at ? fieldOf(entry.at) : `${entry.suggested}T${hour}` })}
                      >
                        <CalendarClock className="h-4 w-4" />
                        {entry.status === 'scheduled' ? 'تغيير الميعاد' : 'جدولة'}
                      </button>
                      {entry.status === 'scheduled' && (
                        <button type="button" className="btn btn-ghost px-3 py-1.5 text-sm" disabled={busy !== null} onClick={() => void unschedule(entry.slug)}>
                          <Undo2 className="h-4 w-4" />
                          إلغاء الجدولة
                        </button>
                      )}
                      <button type="button" className="btn btn-primary px-3 py-1.5 text-sm" disabled={busy !== null} onClick={() => publishNow(entry)}>
                        <Send className="h-4 w-4" />
                        نشر الآن
                      </button>
                    </>
                  )}
                  {busy === entry.slug && <Loader2 className="h-4 w-4 animate-spin text-white/60" />}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="معاينة المقال"
          className="fixed inset-0 z-[60] overflow-y-auto bg-black/85 px-4 py-8 backdrop-blur-sm"
          onClick={(event) => event.target === event.currentTarget && setPreview(null)}
        >
          <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-bg p-5 sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <span className="text-sm text-white/50">معاينة: هكذا يظهر المقال على الموقع</span>
              <button type="button" className="btn btn-ghost px-3 py-2" onClick={() => setPreview(null)} aria-label="إغلاق المعاينة">
                <X className="h-4 w-4" />
              </button>
            </div>
            <h1 className="text-3xl font-black leading-[1.45] text-white">{preview.title.ar}</h1>
            <p className="mt-4 text-lg leading-relaxed text-white/60">{preview.summary.ar}</p>
            {preview.cover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shown(preview.cover)} alt="" className="mt-8 block h-auto w-full rounded-2xl border border-white/10" />
            )}
            <div className="mt-10">
              <Prose text={preview.body.ar} resolve={shown} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
