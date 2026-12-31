'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarClock, ExternalLink, Eye, KeyRound, LifeBuoy, Loader2, LogOut, Newspaper, Pencil, Plus, Save, ShieldCheck, Store, Trash2, UserRound } from 'lucide-react';
import type { Feature, Profile, Service, StoreEntry, Text, WorkHours } from '@/lib/types';
import { fits, github, GitHubError, lockToken, lockWithCode, newDeviceKey, newRecoveryCode, openWithCode, unlockToken, type AdminFile } from '@/lib/admin';
import { dayName, hourText, WEEK, ZONES } from '@/lib/hours';
import { ICONS, iconOf } from '@/lib/icons';
import { endSession, keepSession, openDevice, openSession } from '@/lib/session';
import { asset, ga4IdOf, hostOf } from '@/lib/site';
import { BlogTab } from './BlogEditor';
import { dropDraft, readPlace, unsaved, useDraft, writePlace, type Tab } from './keep';
import { LibraryTab } from './LibraryTab';
import { SectionsTab } from './SectionsTab';
import { CodeShown, explain, Forgot, keyEnds, KeyForm, keyName, KeysPage, Login, PasswordTab, Upgrade } from './SignIn';
import { Note, store as storeFile, Switch, usePress, type Stored } from './switches';
import { Field, Lines, PictureField, Rows, shrink, ThemesTab } from './ThemeEditor';

type ThemeName = { slug: string; name: string; /** the hosts of its demo stores */ demos: string[] };
type Stage = 'loading' | 'offline' | 'unreachable' | 'setup' | 'login' | 'forgot' | 'ready';

const LOCK_FILE = 'content/admin.json';
const today = () => new Date().toISOString().slice(0, 10);

/**
 * The control panel. It runs entirely in the browser: the password, on a device the owner has let
 * in, opens the owner's GitHub token (kept encrypted in the repository, lib/admin.ts), and every
 * save is a commit to the repository — the site rebuilds itself from it within a couple of minutes.
 * A device stays signed in (lib/session.ts), and a refresh comes back to the same place with the
 * unsaved work (keep.ts). The browser lets this page talk to GitHub only (scripts/panel-csp.mjs).
 */
export function AdminApp({ repo, branch, themes }: { repo: string; branch: string; themes: ThemeName[] }) {
  const hub = useMemo(() => github(repo, branch), [repo, branch]);
  const [stage, setStage] = useState<Stage>('loading');
  const [file, setFile] = useState<AdminFile | null>(null);
  const [token, setToken] = useState('');
  /** The device key this browser holds (lib/admin.ts), "" where there is none. */
  const [device, setDevice] = useState('');
  /** The recovery code of a key given just now, on the screen until it is kept; `old`: GitHub's name for the key it replaced. */
  const [fresh, setFresh] = useState<{ code: string; old: string } | null>(null);
  const [remember, setRemember] = useState(false);
  const [tab, setTab] = useState<Tab>('themes');
  /** The article or theme that is open in the tab: its name, "" for a new one, null for the list. */
  const [item, setItem] = useState<string | null>(null);
  const [error, setError] = useState('');
  /** Counts the tries to reach GitHub: "try again" reads the lock afresh. */
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const place = readPlace();
    setTab(place.tab);
    setItem(place.item);
  }, []);

  // The panel's page has an allow-list of its own: a link that leaves it opens the next page afresh, not inside this one.
  useEffect(() => {
    const leave = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (link && link.origin === window.location.origin && link.pathname !== window.location.pathname) event.stopPropagation();
    };
    window.addEventListener('click', leave, true);
    return () => window.removeEventListener('click', leave, true);
  }, []);

  useEffect(() => {
    // shown inside another page, the panel does not open: that page could trick the owner into pressing its buttons
    if (window.top !== window.self) return;
    if (!repo) {
      setStage('offline');
      return;
    }
    let gone = false;
    setStage('loading');
    setError('');

    const start = async () => {
      // Signed in on this device already? Then the panel opens at once, if the password is still the same.
      const kept = await openSession();
      if (kept) {
        try {
          const [writes, admin] = await Promise.all([hub.canWrite(kept.token), hub.read<AdminFile>(LOCK_FILE, kept.token)]);
          if (gone) return;
          if (writes && admin.value.lock?.iv === kept.lockId) {
            setFile(admin.value);
            setDevice(kept.device);
            setRemember(kept.remember);
            setToken(kept.token);
            setStage('ready');
            return;
          }
          await endSession();
          setError(writes ? 'تغيّرت كلمة المرور من جهاز آخر. الدخول بالكلمة الجديدة.' : explain(new GitHubError(403, 'no push')));
        } catch (reason) {
          if (gone) return;
          // the connection failed, not the key: stay signed in and let the visitor try again
          if (!(reason instanceof GitHubError && reason.status === 401)) return setStage('unreachable');
          await endSession();
          setError(explain(reason));
        }
      }

      // Is there a password yet? Read without a token: from GitHub's file server first (it does not
      // ration visitors), from its API if that fails. When neither answers, say so — never offer
      // "first-time setup" on a guess, the panel may already have a password.
      try {
        const copy = await hub.peek<AdminFile>(LOCK_FILE).catch(() => hub.read<AdminFile>(LOCK_FILE).then((read) => read.value));
        // "no password yet" may be a copy a few minutes old: confirm with the API when it answers
        const found = copy.lock ? copy : await hub.read<AdminFile>(LOCK_FILE).then((read) => read.value).catch(() => copy);
        const known = await openDevice();
        if (gone) return;
        setFile(found);
        setDevice(known);
        setStage(found.lock ? 'login' : 'setup');
      } catch {
        if (!gone) setStage('unreachable');
      }
    };
    void start();
    return () => {
      gone = true;
    };
  }, [hub, repo, tries]);

  /** The panel's file with some of it replaced. It is read with the token first, so a stale copy never undoes anything. */
  const saveFile = async (change: Partial<AdminFile>, message: string, withToken: string) => {
    const current = await hub.read<AdminFile>(LOCK_FILE, withToken).catch((reason) => {
      if (reason instanceof GitHubError && reason.status === 404) return null;
      throw reason;
    });
    const next: AdminFile = { ...(current?.value ?? { lock: null }), ...change };
    await hub.write(LOCK_FILE, next, current?.sha, message, withToken);
    setFile(next);
  };

  const enter = async (withToken: string, withDevice: string, lockId: string, stay: boolean) => {
    await keepSession({ token: withToken, device: withDevice, lockId, remember: stay });
    setDevice(withDevice);
    setRemember(stay);
    setToken(withToken);
    setError('');
    setStage('ready');
  };

  /** A new key from GitHub, with a password, a device key and a recovery code of its own: other devices and the old code are out. */
  const newKey = async (withToken: string, password: string, stay: boolean) => {
    if (!(await hub.canWrite(withToken))) throw new GitHubError(403, 'no push');
    const ours = newDeviceKey();
    const code = newRecoveryCode();
    const lock = await lockToken(withToken, password, ours);
    await saveFile({ lock, recovery: await lockWithCode(withToken, ours, code), recovery_at: today(), key_at: today() }, 'Control panel: key', withToken);
    setFresh({ code, old: file?.lock ? keyName(repo, file.key_at === today() ? '' : (file.key_at ?? '')) : '' });
    await enter(withToken, ours, lock.iv, stay);
  };

  /**
   * Tries `way` on the panel's file. The copy read when the page opened can lag a few minutes behind a change:
   * GitHub's API is asked for the file as it is now before the answer is "wrong".
   */
  const openFile = async <T,>(way: (from: AdminFile) => Promise<T | null>): Promise<{ got: T | null; from: AdminFile | null }> => {
    const got = file && (await way(file));
    if (got) return { got, from: file };
    const now = await hub.read<AdminFile>(LOCK_FILE).then((read) => read.value).catch(() => file);
    if (now?.lock?.iv === file?.lock?.iv && now?.recovery?.iv === file?.recovery?.iv) return { got: null, from: file };
    setFile(now);
    return { got: now && (await way(now)), from: now };
  };

  const go = (next: Tab) => {
    setTab(next);
    setItem(null);
    writePlace(next);
  };

  /** The lock that needs one of the owner's devices besides the password. */
  const safe = file?.lock?.v === 2;
  const ends = keyEnds(file);
  const endsSoon = Boolean(ends) && Date.parse(ends) - Date.now() < 30 * 86_400_000;

  return (
    <div className="container-px max-w-5xl pb-16 pt-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">لوحة التحكم</h1>
          <p className="mt-1 text-sm text-white/50">GT-THEMES — تعديل بيانات الموقع</p>
        </div>
        <div className="flex items-center gap-2">
          <a href={asset('/')} className="btn btn-ghost px-4 py-2">
            <ExternalLink className="h-4 w-4" />
            الموقع
          </a>
          {stage === 'ready' && (
            <button
              type="button"
              className="btn btn-ghost px-4 py-2"
              onClick={() => {
                void endSession();
                setToken('');
                setFresh(null);
                // not the visitor's own device: nothing of the lock stays behind
                if (!remember) setDevice('');
                setStage('login');
              }}
            >
              <LogOut className="h-4 w-4" />
              خروج
            </button>
          )}
        </div>
      </div>

      {error && stage !== 'ready' && (
        <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm leading-relaxed text-red-200">
          {error}
        </p>
      )}

      {stage === 'loading' && (
        <p className="mt-16 flex items-center justify-center gap-3 text-white/60">
          <Loader2 className="h-5 w-5 animate-spin" />
          جارٍ التحميل…
        </p>
      )}

      {stage === 'offline' && (
        <div className="card mt-8 p-7 leading-relaxed text-white/70">
          <h2 className="text-lg font-bold text-white">اللوحة تعمل بعد رفع الموقع على GitHub</h2>
          <p className="mt-2">هذه نسخة محلية من الموقع. بعد رفعه تُفتح هذه الصفحة من عنوان الموقع نفسه لتجهيز كلمة المرور وتعديل البيانات.</p>
        </div>
      )}

      {stage === 'unreachable' && (
        <div className="card mt-8 p-7 leading-relaxed text-white/70">
          <h2 className="text-lg font-bold text-white">تعذّر الوصول إلى GitHub الآن</h2>
          <p className="mt-2">اللوحة تقرأ بياناتها من GitHub ولم يصل الرد. تأكدوا من الإنترنت ثم حاولوا مرة أخرى: البيانات وكلمة المرور كما هي.</p>
          <button type="button" className="btn btn-primary mt-5" onClick={() => setTries((count) => count + 1)}>
            محاولة أخرى
          </button>
        </div>
      )}

      {stage === 'setup' && (
        <div className="mx-auto mt-8 max-w-2xl">
          <KeyForm repo={repo} title="الإعداد لأول مرة" onDone={newKey} />
        </div>
      )}

      {stage === 'login' && (
        <Login
          newDevice={Boolean(file?.lock && !fits(file.lock, device))}
          onForgot={() => {
            setError('');
            setStage('forgot');
          }}
          onLogin={async (password, stay, code) => {
            const { got, from } = await openFile(async ({ lock, recovery }) => {
              if (!lock) return null;
              // on a device the lock does not know, the recovery code brings the device key
              const ours = fits(lock, device) ? device : (recovery && code && (await openWithCode(recovery, code))?.device) || '';
              const opened = await unlockToken(lock, password, ours);
              return opened ? { token: opened, device: ours } : null;
            });
            if (!got || !from?.lock) {
              if (!from?.lock || fits(from.lock, device)) return 'كلمة المرور غير صحيحة.';
              return code ? 'كلمة المرور أو الكود غير صحيح. إن أُنشئ كود أحدث فالقديم لا يعمل.' : 'تغيّر قفل اللوحة من جهاز آخر: يلزم كود الاستعادة مرة واحدة على هذا الجهاز.';
            }
            try {
              if (!(await hub.canWrite(got.token))) return explain(new GitHubError(403, 'no push'));
            } catch (reason) {
              return explain(reason);
            }
            setFile(from);
            await enter(got.token, got.device, from.lock.iv, stay);
            return '';
          }}
        />
      )}

      {stage === 'forgot' && (
        <Forgot
          repo={repo}
          file={file}
          onBack={() => setStage('login')}
          onKey={newKey}
          onCode={async (code, password, stay) => {
            const { got } = await openFile(({ recovery }) => (recovery ? openWithCode(recovery, code) : Promise.resolve(null)));
            if (!got) return 'الكود غير صحيح. إن أُنشئ كود أحدث فالقديم لا يعمل.';
            try {
              if (!(await hub.canWrite(got.token))) return explain(new GitHubError(403, 'no push'));
              const lock = await lockToken(got.token, password, got.device);
              await saveFile({ lock }, 'Control panel: password', got.token);
              await enter(got.token, got.device, lock.iv, stay);
              return '';
            } catch (reason) {
              return reason instanceof GitHubError && reason.status === 401 ? 'الكود صحيح، لكن مفتاح GitHub الذي يفتحه انتهت مدته. اختاروا «بدون الكود».' : explain(reason);
            }
          }}
        />
      )}

      {stage === 'ready' && fresh && (
        <div className="mx-auto mt-8 max-w-2xl space-y-5">
          <div className="card space-y-4 p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <LifeBuoy className="h-5 w-5 shrink-0 text-brand-300" />
              تم الحفظ. احتفظوا الآن بكود الاستعادة
            </h2>
            <CodeShown code={fresh.code} onKept={() => setFresh(null)} />
          </div>
          {fresh.old && (
            <p className="rounded-2xl border border-amber-300/25 bg-amber-300/10 p-6 text-sm leading-loose text-amber-100">
              بقيت خطوة أخيرة: افتحوا <KeysPage /> واحذفوا المفتاح القديم للوحة وحده، واسمه{' '}
              <span dir="ltr" className="inline-block font-mono font-bold text-white">
                {fresh.old}
              </span>
              . لا تحذفوا أي مفتاح باسم آخر، فالمفاتيح الأخرى تخص النشر التلقائي.
            </p>
          )}
        </div>
      )}

      {stage === 'ready' && !fresh && (
        <>
          {!safe && tab !== 'password' && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="min-w-[14rem] flex-1">اللوحة تُفتح الآن بكلمة المرور وحدها. خطوة واحدة تأخذ ثلاث دقائق تجعلها لا تُفتح إلا على أجهزتكم.</span>
              <button type="button" className="btn btn-ghost px-4 py-2" onClick={() => go('password')}>
                تأمين اللوحة
              </button>
            </div>
          )}
          {safe && !file?.recovery && tab !== 'password' && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
              <LifeBuoy className="h-4 w-4 shrink-0" />
              <span className="min-w-[14rem] flex-1">لا يوجد كود استعادة حتى الآن. إنشاؤه يأخذ دقيقة، ويعيد فتح اللوحة عند نسيان كلمة المرور.</span>
              <button type="button" className="btn btn-ghost px-4 py-2" onClick={() => go('password')}>
                إنشاء الكود
              </button>
            </div>
          )}
          {endsSoon && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
              <KeyRound className="h-4 w-4 shrink-0" />
              <span className="min-w-[14rem] flex-1">مفتاح GitHub يقترب من نهاية مدته، وبعدها تتوقف اللوحة عن الحفظ. تجديده يأخذ دقيقتين.</span>
              <button type="button" className="btn btn-ghost px-4 py-2" onClick={() => go('password')}>
                تجديد المفتاح
              </button>
            </div>
          )}

          <div role="tablist" className="mt-8 flex flex-wrap gap-2">
            {(
              [
                ['themes', 'الثيمات والشروح', BookOpen],
                ['blog', 'المدونة', Newspaper],
                ['library', 'مكتبة المقالات', CalendarClock],
                ['stores', 'متاجر فعّلت الثيمات', Store],
                ['sections', 'إظهار وإخفاء', Eye],
                ['profile', 'الصفحة الرئيسية وبياناتي', UserRound],
                ['password', 'كلمة المرور', KeyRound],
              ] as const
            ).map(([key, label, Icon]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => go(key)} className={`btn px-4 py-2.5 ${tab === key ? 'btn-primary' : 'btn-ghost'}`}>
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-white/40">كل حفظ يُسجَّل في GitHub، ويظهر على الموقع خلال دقيقتين تقريباً.</p>

          {tab === 'themes' && <ThemesTab hub={hub} token={token} start={item} onPlace={(open) => writePlace('themes', open)} />}
          {tab === 'blog' && <BlogTab hub={hub} token={token} start={item} onPlace={(open) => writePlace('blog', open)} />}
          {tab === 'library' && <LibraryTab hub={hub} token={token} />}
          {tab === 'stores' && <StoresTab hub={hub} token={token} themes={themes} />}
          {tab === 'sections' && <SectionsTab hub={hub} token={token} />}
          {tab === 'profile' && <ProfileTab hub={hub} token={token} />}
          {tab === 'password' && !safe && <Upgrade repo={repo} onKey={newKey} />}
          {tab === 'password' && (
            <PasswordTab
              repo={repo}
              file={file}
              onPassword={async (password) => {
                const lock = await lockToken(token, password, device);
                await saveFile({ lock }, 'Control panel: password', token);
                await keepSession({ token, device, lockId: lock.iv, remember });
              }}
              onCode={async () => {
                const code = newRecoveryCode();
                await saveFile({ recovery: await lockWithCode(token, device, code), recovery_at: today() }, 'Control panel: recovery code', token);
                return code;
              }}
              onKey={newKey}
            />
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ stores */

type Hub = ReturnType<typeof github>;

const blankStore = (theme: string): StoreEntry => ({ id: '', name: '', url: '', theme, note: '', added: '' });

function StoresTab({ hub, token, themes }: { hub: Hub; token: string; themes: ThemeName[] }) {
  const [stores, setStores] = useState<StoreEntry[] | null>(null);
  const [sha, setSha] = useState<string | undefined>();
  const [draft, setDraft] = useState<StoreEntry>(blankStore(themes[0]?.slug ?? ''));
  /** Pictures uploaded in this visit, shown from the device until the site is rebuilt. */
  const [uploaded, setUploaded] = useState<Record<string, string>>({});
  const [sections, setSections] = useState<Stored<Record<string, boolean>> | null>(null);
  const section = usePress();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    hub
      .read<StoreEntry[]>('content/stores.json', token)
      .then(({ value, sha: id }) => {
        setStores(value);
        setSha(id);
      })
      .catch((reason) => setNote(explain(reason)));
    hub.read<Record<string, boolean>>('content/sections.json', token).then(setSections).catch((reason) => setNote(explain(reason)));
  }, [hub, token]);

  const commit = async (next: StoreEntry[], message: string) => {
    setBusy(true);
    setNote('');
    try {
      setSha(await hub.write('content/stores.json', next, sha, message, token));
      setStores(next);
      setNote('تم الحفظ. يظهر على الموقع خلال دقيقتين تقريباً.');
    } catch (reason) {
      setNote(explain(reason));
    } finally {
      setBusy(false);
    }
  };

  if (!stores) return <p className="mt-10 text-center text-white/50">{note || 'جارٍ تحميل المتاجر…'}</p>;
  const themeName = (slug: string) => themes.find((theme) => theme.slug === slug)?.name ?? slug;
  const ours = (url: string) => themes.some((theme) => theme.demos.includes(hostOf(url)));
  const clients = stores.filter((item) => !item.hidden && !ours(item.url)).length;
  const sectionOn = sections?.value['home:stores'] !== false;
  const flipSection = () => {
    if (!sections) return;
    const on = !sectionOn;
    void section.press('home:stores', 'قسم المتاجر في الصفحة الرئيسية', on, async () =>
      setSections(await storeFile<Record<string, boolean>>(hub, token, 'content/sections.json', sections, (value) => ({ ...value, 'home:stores': on }), `Site: ${on ? 'show' : 'hide'} home:stores`))
    );
  };

  return (
    <div className="mt-6 space-y-6">
      <Note text={section.note} />
      {sections && (
        <div className="card flex items-center gap-4 p-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-relaxed text-white">قسم «متاجر فعّلت ثيماتنا» في الصفحة الرئيسية</p>
            <p className="mt-0.5 text-xs leading-relaxed text-white/45">{clients === 0 ? 'لا توجد متاجر عملاء ظاهرة بعد، فلن يظهر القسم حتى يُضاف أول متجر.' : `متاجر العملاء الظاهرة فيه: ${clients}`}</p>
          </div>
          <Switch name="قسم المتاجر في الصفحة الرئيسية" on={sectionOn} busy={Boolean(section.busy)} locked={Boolean(section.busy)} onPress={flipSection} />
        </div>
      )}
      <form
        className="card space-y-4 p-6"
        onSubmit={(event) => {
          event.preventDefault();
          const url = /^https?:\/\//i.test(draft.url.trim()) ? draft.url.trim() : `https://${draft.url.trim()}`;
          const entry: StoreEntry = {
            ...draft,
            name: draft.name.trim(),
            url,
            note: draft.note?.trim() || undefined,
            id: draft.id || `s${Date.now().toString(36)}`,
            added: draft.added || new Date().toISOString().slice(0, 10),
          };
          const next = draft.id ? stores.map((store) => (store.id === draft.id ? entry : store)) : [...stores, entry];
          void commit(next, `Stores: ${draft.id ? 'edit' : 'add'} ${entry.name}`).then(() => setDraft(blankStore(draft.theme)));
        }}
      >
        <h2 className="font-bold text-white">{draft.id ? 'تعديل متجر' : 'إضافة متجر'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="store-name">
              اسم المتجر
            </label>
            <input id="store-name" className="field" required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="store-url">
              رابط المتجر
            </label>
            <input id="store-url" dir="ltr" className="field" required placeholder="https://" value={draft.url} onChange={(event) => setDraft({ ...draft, url: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="store-theme">
              الثيم
            </label>
            <select id="store-theme" className="field" value={draft.theme} onChange={(event) => setDraft({ ...draft, theme: event.target.value })}>
              {themes.map((theme) => (
                <option key={theme.slug} value={theme.slug}>
                  {theme.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="store-note">
              وصف قصير (اختياري)
            </label>
            <input id="store-note" className="field" placeholder="مثال: عطور — الرياض" value={draft.note ?? ''} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
          </div>
          <PictureField
            label="صورة من المتجر (اختياري، لقطة عريضة من الصفحة الرئيسية)"
            src={draft.image ? uploaded[draft.image] || hub.raw(`public${draft.image}`) : ''}
            onPick={async (chosen) => {
              const bytes = await shrink(chosen, 900);
              const image = `/stores/store-${Date.now().toString(36)}.webp`;
              await hub.upload(`public${image}`, bytes, 'Pictures: a store', token);
              setUploaded((seen) => ({ ...seen, [image]: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/webp' })) }));
              setDraft((now) => ({ ...now, image }));
            }}
            onClear={() => setDraft({ ...draft, image: undefined })}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : draft.id ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {draft.id ? 'حفظ التعديل' : 'إضافة'}
          </button>
          {draft.id && (
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(blankStore(draft.theme))}>
              إلغاء
            </button>
          )}
        </div>
        {note && <p className="text-sm text-white/60">{note}</p>}
      </form>

      <div className="card divide-y divide-white/10">
        {stores.length === 0 && <p className="p-6 text-center text-white/50">لا توجد متاجر بعد.</p>}
        {stores.map((store) => (
          <div key={store.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-[11rem] flex-1">
              <div className="font-semibold text-white">{store.name}</div>
              <div className="text-xs text-white/50">
                {themeName(store.theme)}
                {store.note ? ` · ${store.note}` : ''}
              </div>
              {ours(store.url) && <div className="mt-0.5 text-xs text-amber-200/80">متجر تجريبي من متاجرنا: لا يظهر في الصفحة الرئيسية.</div>}
              <a href={store.url} target="_blank" rel="noreferrer" dir="ltr" className="block truncate text-xs text-brand-300 hover:underline">
                {store.url}
              </a>
            </div>
            <Switch
              name={`متجر ${store.name}`}
              on={!store.hidden}
              busy={false}
              locked={busy}
              onPress={() => void commit(stores.map((item) => (item.id === store.id ? { ...item, hidden: store.hidden ? undefined : true } : item)), `Stores: ${store.hidden ? 'show' : 'hide'} ${store.id}`)}
            />
            <button type="button" className="btn btn-ghost px-3 py-2" onClick={() => setDraft({ ...store, note: store.note ?? '' })} aria-label={`تعديل ${store.name}`}>
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="btn btn-danger px-3 py-2"
              disabled={busy}
              aria-label={`حذف ${store.name}`}
              onClick={() => {
                if (window.confirm(`حذف «${store.name}» من القائمة؟`)) void commit(stores.filter((item) => item.id !== store.id), `Stores: remove ${store.name}`);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ profile */

const DEFAULT_HOURS: WorkHours = { days: [6, 0, 1, 2, 3, 4], from: 12, to: 20, timezone: 'Africa/Cairo' };

/** Texts in two languages, edited as lines: «بالعربية | In English». */
const toLines = (items: Text[] | undefined): string[] => (items ?? []).map((item) => (item.en ? `${item.ar} | ${item.en}` : item.ar));
const fromLines = (lines: string[]): Text[] =>
  lines.map((line) => {
    const [ar, en] = line.split('|').map((part) => part.trim());
    return en ? { ar, en } : { ar };
  });

function IconField({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const Icon = iconOf(value);
  return (
    <div>
      <label className="label">الأيقونة</label>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
          <Icon className="h-5 w-5" />
        </span>
        <select className="field" value={value} onChange={(event) => onChange(event.target.value)}>
          {Object.entries(ICONS).map(([key, entry]) => (
            <option key={key} value={key}>
              {entry.ar}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ProfileTab({ hub, token }: { hub: Hub; token: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sha, setSha] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  /** Counts the saves: the lists are drawn afresh after each one, from what was actually saved. */
  const [saves, setSaves] = useState(0);
  const [dirty, setDirty] = useState(false);
  useDraft('profile', profile, dirty, sha);

  useEffect(() => {
    hub
      .read<Profile>('content/profile.json', token)
      .then(({ value, sha: id }) => {
        const mine = unsaved<Profile>('profile', id);
        setProfile(mine ?? value);
        setSha(id);
        if (mine) {
          setDirty(true);
          setNote('استُرجعت تعديلات لم تُحفظ.');
        }
      })
      .catch((reason) => setNote(explain(reason)));
  }, [hub, token]);

  if (!profile) return <p className="mt-10 text-center text-white/50">{note || 'جارٍ تحميل البيانات…'}</p>;

  const change = (next: Profile) => {
    setProfile(next);
    setDirty(true);
  };

  const text = (label: string, value: string, onChange: (next: string) => void, options: { ltr?: boolean; area?: boolean } = {}) => (
    <div>
      <label className="label">{label}</label>
      {options.area ? (
        <textarea className="field min-h-24" dir={options.ltr ? 'ltr' : undefined} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className="field" dir={options.ltr ? 'ltr' : undefined} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );

  return (
    <form
      className="card mt-6 space-y-5 p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setNote('');
        try {
          if (profile.hours && profile.hours.from >= profile.hours.to) {
            setNote('مواعيد العمل: ساعة النهاية يجب أن تكون بعد ساعة البداية.');
            return;
          }
          const clean: Profile = {
            ...profile,
            whatsapp: profile.whatsapp.replace(/\D/g, ''),
            experience: profile.experience.filter((item) => item.ar.trim()),
            services: (profile.services ?? []).filter((item) => item.title.ar.trim()),
            features: (profile.features ?? []).filter((item) => item.title.ar.trim()),
          };
          setSha(await hub.write('content/profile.json', clean, sha, 'Profile: update', token));
          setProfile(clean);
          setSaves((count) => count + 1);
          setDirty(false);
          dropDraft('profile');
          setNote('تم الحفظ. يظهر على الموقع خلال دقيقتين تقريباً.');
        } catch (reason) {
          setNote(explain(reason));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="font-bold text-white">طرق التواصل</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {text('البريد الإلكتروني', profile.email, (email) => change({ ...profile, email }), { ltr: true })}
        {text('بريد المبيعات', profile.email_sales || '', (email_sales) => change({ ...profile, email_sales }), { ltr: true })}
        {text('بريد الدعم الفني', profile.email_support || '', (email_support) => change({ ...profile, email_support }), { ltr: true })}
        {text('رقم الهاتف', profile.phone, (phone) => change({ ...profile, phone }), { ltr: true })}
        {text('رقم واتساب (أرقام فقط مع كود الدولة)', profile.whatsapp, (whatsapp) => change({ ...profile, whatsapp }), { ltr: true })}
      </div>

      <div>
        <label className="label">رمز توثيق Google Search Console (اختياري — الرمز الذي يعطيه جوجل ليتأكد من ملكية الموقع)</label>
        <input
          className="field font-mono"
          dir="ltr"
          placeholder="مثال: abcDEF123…"
          value={profile.google_verification ?? ''}
          onChange={(event) => {
            // the whole <meta … content="…"> tag can be pasted: only the code is kept
            const pasted = event.target.value.trim();
            const code = /content=["']([^"']+)["']/.exec(pasted)?.[1] ?? pasted;
            change({ ...profile, google_verification: code });
          }}
        />
      </div>

      <div>
        <label className="label">معرّف القياس في Google Analytics 4 (اختياري — يبدأ بـ G-، من «مصادر البيانات» في إعدادات Analytics). بدونه لا يُحمَّل أي إحصاء.</label>
        <input
          className="field font-mono"
          dir="ltr"
          placeholder="G-XXXXXXXXXX"
          value={profile.ga4_id ?? ''}
          onChange={(event) => change({ ...profile, ga4_id: event.target.value.trim() || undefined })}
        />
        {profile.ga4_id && !ga4IdOf(profile.ga4_id) && <p className="mt-1.5 text-xs text-amber-300">المعرّف يبدأ بـ G- ثم حروف وأرقام، مثل G-AB12CD34EF. بهذا الشكل لن يعمل.</p>}
      </div>

      <h2 className="pt-2 font-bold text-white">التعريف</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {text('الاسم (عربي)', profile.name.ar, (ar) => change({ ...profile, name: { ...profile.name, ar } }))}
        {text('الاسم (إنجليزي)', profile.name.en ?? '', (en) => change({ ...profile, name: { ...profile.name, en } }), { ltr: true })}
        {text('المسمّى (عربي)', profile.role.ar, (ar) => change({ ...profile, role: { ...profile.role, ar } }))}
        {text('المسمّى (إنجليزي)', profile.role.en ?? '', (en) => change({ ...profile, role: { ...profile.role, en } }), { ltr: true })}
        {text('نبذة (عربي)', profile.bio.ar, (ar) => change({ ...profile, bio: { ...profile.bio, ar } }), { area: true })}
        {text('نبذة (إنجليزي)', profile.bio.en ?? '', (en) => change({ ...profile, bio: { ...profile.bio, en } }), { area: true, ltr: true })}
        {text('عنوان الصفحة الرئيسية (عربي)', profile.hero_title.ar, (ar) => change({ ...profile, hero_title: { ...profile.hero_title, ar } }))}
        {text('عنوان الصفحة الرئيسية (إنجليزي)', profile.hero_title.en ?? '', (en) => change({ ...profile, hero_title: { ...profile.hero_title, en } }), { ltr: true })}
        {text('السطر تحت العنوان (عربي)', profile.hero_subtitle.ar, (ar) => change({ ...profile, hero_subtitle: { ...profile.hero_subtitle, ar } }), { area: true })}
        {text('السطر تحت العنوان (إنجليزي)', profile.hero_subtitle.en ?? '', (en) => change({ ...profile, hero_subtitle: { ...profile.hero_subtitle, en } }), { area: true, ltr: true })}
      </div>
      <p className="text-xs leading-relaxed text-white/40">في النبذة: الكلمات بين نجمتين من كل جهة — مثل **٧ سنوات** — تظهر بارزة على الموقع.</p>
      <Lines
        key={`points-${saves}`}
        label="نقاط تحت النبذة (سطر لكل نقطة — بالعربية | بالإنجليزية)"
        value={toLines(profile.bio_points)}
        onChange={(lines) => change({ ...profile, bio_points: fromLines(lines) })}
      />

      <h2 className="pt-2 font-bold text-white">مواعيد العمل</h2>
      {(() => {
        const hours = profile.hours ?? DEFAULT_HOURS;
        const setHours = (next: WorkHours) => change({ ...profile, hours: next });
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {WEEK.map((day) => {
                const on = hours.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={on}
                    className={`btn px-4 py-2 ${on ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setHours({ ...hours, days: on ? hours.days.filter((item) => item !== day) : [...hours.days, day] })}
                  >
                    {dayName(day, 'ar')}
                  </button>
                );
              })}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">من الساعة</label>
                <select className="field" value={hours.from} onChange={(event) => setHours({ ...hours, from: Number(event.target.value) })}>
                  {Array.from({ length: 24 }, (_, hour) => (
                    <option key={hour} value={hour}>
                      {hourText(hour, 'ar')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">إلى الساعة</label>
                <select className="field" value={hours.to} onChange={(event) => setHours({ ...hours, to: Number(event.target.value) })}>
                  {Array.from({ length: 24 }, (_, index) => index + 1).map((hour) => (
                    <option key={hour} value={hour}>
                      {hourText(hour, 'ar')}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">التوقيت</label>
                <select className="field" value={hours.timezone} onChange={(event) => setHours({ ...hours, timezone: event.target.value })}>
                  {Object.entries(ZONES).map(([zone, label]) => (
                    <option key={zone} value={zone}>
                      {label.ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-white/40">تظهر المواعيد بجانب زر واتساب، ومعها كلمة «متاحون الآن» أو «مغلق الآن» محسوبة على هذا التوقيت.</p>
          </div>
        );
      })()}

      <h2 className="pt-2 font-bold text-white">الخدمات</h2>
      <Rows<Service>
        key={`services-${saves}`}
        items={profile.services ?? []}
        onChange={(services) => change({ ...profile, services })}
        blank={() => ({ icon: 'star', title: { ar: '' }, text: { ar: '' }, points: [], tags: [] })}
        addLabel="خدمة جديدة"
        name={(service) => service.title.ar}
      >
        {(service, set) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="اسم الخدمة (عربي)" value={service.title.ar} onChange={(ar) => set({ ...service, title: { ...service.title, ar } })} />
            <Field label="اسم الخدمة (إنجليزي)" ltr value={service.title.en ?? ''} onChange={(en) => set({ ...service, title: { ...service.title, en } })} />
            <Field label="الوصف (عربي)" area value={service.text.ar} onChange={(ar) => set({ ...service, text: { ...service.text, ar } })} />
            <Field label="الوصف (إنجليزي)" area ltr value={service.text.en ?? ''} onChange={(en) => set({ ...service, text: { ...service.text, en } })} />
            <Lines label="ما تشمله الخدمة (سطر لكل نقطة — بالعربية | بالإنجليزية)" value={toLines(service.points)} onChange={(lines) => set({ ...service, points: fromLines(lines) })} />
            <Lines label="المنصات (سطر لكل منصة — بالعربية | بالإنجليزية)" value={toLines(service.tags)} onChange={(lines) => set({ ...service, tags: fromLines(lines) })} />
            <IconField value={service.icon} onChange={(icon) => set({ ...service, icon })} />
          </div>
        )}
      </Rows>

      <h2 className="pt-2 font-bold text-white">لماذا GT-THEMES (بطاقات المميزات)</h2>
      <Rows<Feature>
        key={`features-${saves}`}
        items={profile.features ?? []}
        onChange={(features) => change({ ...profile, features })}
        blank={() => ({ icon: 'star', title: { ar: '' }, text: { ar: '' } })}
        addLabel="ميزة جديدة"
        name={(feature) => feature.title.ar}
      >
        {(feature, set) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="العنوان (عربي)" value={feature.title.ar} onChange={(ar) => set({ ...feature, title: { ...feature.title, ar } })} />
            <Field label="العنوان (إنجليزي)" ltr value={feature.title.en ?? ''} onChange={(en) => set({ ...feature, title: { ...feature.title, en } })} />
            <Field label="الوصف (عربي)" area value={feature.text.ar} onChange={(ar) => set({ ...feature, text: { ...feature.text, ar } })} />
            <Field label="الوصف (إنجليزي)" area ltr value={feature.text.en ?? ''} onChange={(en) => set({ ...feature, text: { ...feature.text, en } })} />
            <IconField value={feature.icon} onChange={(icon) => set({ ...feature, icon })} />
          </div>
        )}
      </Rows>

      <h2 className="pt-2 font-bold text-white">الخبرة</h2>
      <div className="space-y-3">
        {profile.experience.map((item, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input className="field" placeholder="بالعربية" value={item.ar} onChange={(event) => change({ ...profile, experience: profile.experience.map((row, at) => (at === index ? { ...row, ar: event.target.value } : row)) })} />
            <input className="field" dir="ltr" placeholder="In English" value={item.en ?? ''} onChange={(event) => change({ ...profile, experience: profile.experience.map((row, at) => (at === index ? { ...row, en: event.target.value } : row)) })} />
            <button type="button" className="btn btn-danger px-3" aria-label="حذف السطر" onClick={() => change({ ...profile, experience: profile.experience.filter((_, at) => at !== index) })}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-ghost px-4 py-2" onClick={() => change({ ...profile, experience: [...profile.experience, { ar: '', en: '' }] })}>
          <Plus className="h-4 w-4" />
          سطر جديد
        </button>
      </div>

      <h2 className="pt-2 font-bold text-white">الأرقام في الصفحة الرئيسية</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {profile.stats.map((stat, index) => (
          <div key={index}>
            <label className="label">{stat.label.ar}</label>
            <input
              type="number"
              min={0}
              className="field"
              dir="ltr"
              value={stat.value}
              onChange={(event) => change({ ...profile, stats: profile.stats.map((row, at) => (at === index ? { ...row, value: Number(event.target.value) || 0 } : row)) })}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          حفظ البيانات
        </button>
        {dirty && (
          <button
            type="button"
            className="btn btn-ghost"
            disabled={busy}
            onClick={() => {
              if (!window.confirm('التراجع عن كل التعديلات التي لم تُحفظ؟')) return;
              dropDraft('profile');
              setDirty(false);
              setNote('');
              setProfile(null);
              hub
                .read<Profile>('content/profile.json', token)
                .then(({ value, sha: id }) => {
                  setProfile(value);
                  setSha(id);
                  setSaves((count) => count + 1);
                })
                .catch((reason) => setNote(explain(reason)));
            }}
          >
            تراجع عن التعديلات
          </button>
        )}
        {(note || dirty) && <p className="text-sm text-white/60">{note || 'تعديلات لم تُحفظ'}</p>}
      </div>
    </form>
  );
}
