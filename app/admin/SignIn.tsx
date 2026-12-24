'use client';

import { useId, useState } from 'react';
import { ArrowRight, Check, Copy, Download, ExternalLink, Eye, EyeOff, KeyRound, LifeBuoy, Loader2, RefreshCw, Save, ShieldCheck } from 'lucide-react';
import { CODE_LENGTH, GitHubError, plainCode, type AdminFile } from '@/lib/admin';

const MIN_PASSWORD = 10;

/** What a failed call to GitHub means, in words the owner can act on. */
export function explain(error: unknown): string {
  if (error instanceof GitHubError) {
    if (error.status === 401) return 'مفتاح GitHub المحفوظ انتهت مدته أو أُلغي. يلزم مفتاح جديد من GitHub (تبويب «كلمة المرور»، أو «نسيتم كلمة المرور؟» في شاشة الدخول).';
    if (error.status === 403) return 'المفتاح لا يملك صلاحية الكتابة على هذا المستودع (Contents: Read and write).';
    if (error.status === 404) return 'لم أجد المستودع أو الملف. تأكدوا أن المفتاح مخصّص لهذا المستودع.';
    if (error.status === 409 || error.status === 422) return 'الملف تغيّر من مكان آخر. حدّثوا الصفحة ثم أعيدوا التعديل.';
    return `GitHub: ${error.message}`;
  }
  return 'تعذّر الاتصال. تأكدوا من الإنترنت ثم حاولوا مرة أخرى.';
}

const day = (ymd: string) => new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd}T00:00:00Z`));

/* ------------------------------------------------------------------ fields */

function PasswordField({ label, value, onChange, kind, autoFocus }: { label: string; value: string; onChange: (next: string) => void; kind: 'current-password' | 'new-password'; autoFocus?: boolean }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <input id={id} type={shown ? 'text' : 'password'} dir="ltr" className="field pr-12" required autoFocus={autoFocus} autoComplete={kind} value={value} onChange={(event) => onChange(event.target.value)} />
        <button
          type="button"
          className="absolute inset-y-0 right-0 grid w-11 place-items-center text-white/45 transition hover:text-white"
          onClick={() => setShown(!shown)}
          aria-label={shown ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        >
          {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

/** Lets the browser's password manager file the password under one name, so it can fill it in next time. */
const AccountName = () => <input type="text" name="username" autoComplete="username" value="GT-THEMES" readOnly hidden />;

const wrong = (password: string, again: string): string =>
  password.length < MIN_PASSWORD ? `كلمة المرور ${MIN_PASSWORD} أحرف على الأقل.` : password !== again ? 'كلمتا المرور غير متطابقتين.' : '';

function NewPassword({ password, again, onChange }: { password: string; again: string; onChange: (password: string, again: string) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <PasswordField label={`كلمة المرور الجديدة (${MIN_PASSWORD} أحرف على الأقل)`} kind="new-password" value={password} onChange={(next) => onChange(next, again)} />
      <PasswordField label="كلمة المرور مرة أخرى" kind="new-password" value={again} onChange={(next) => onChange(password, next)} />
    </div>
  );
}

const Submit = ({ busy, wide, children }: { busy: boolean; wide?: boolean; children: React.ReactNode }) => (
  <button type="submit" className={`btn btn-primary ${wide ? 'w-full' : ''}`} disabled={busy}>
    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
    {children}
  </button>
);

/* ------------------------------------------------------------------ coming in */

/** "Stay in on this device": without it the browser keeps nothing, and the code is asked for again next time. */
function Stay({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm text-white/75">
      <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-violet-500" checked={on} onChange={(event) => onChange(event.target.checked)} />
      <span>
        هذا جهازي: البقاء داخل اللوحة عليه
        <span className="mt-1 block text-xs leading-relaxed text-white/50">تُفتح بدون كلمة المرور لمدة ٣٠ يوماً من آخر زيارة، وبعدها بكلمة المرور وحدها. على جهاز لا يخصّكم أزيلوا العلامة.</span>
      </span>
    </label>
  );
}

/** The recovery code as it is typed. */
function CodeField({ label, value, onChange, note }: { label: string; value: string; onChange: (next: string) => void; note?: string }) {
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        dir="ltr"
        className="field font-mono uppercase tracking-wider"
        required
        autoComplete="off"
        spellCheck={false}
        placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {note && <p className="mt-2 text-xs leading-relaxed text-white/50">{note}</p>}
    </div>
  );
}

const shortCode = (code: string): string => (plainCode(code).length === CODE_LENGTH ? '' : `الكود ${CODE_LENGTH} حرفاً ورقماً، في ست مجموعات.`);

/** `newDevice`: this browser holds no device key for the lock, so the recovery code is asked for once. */
export function Login({
  newDevice,
  onLogin,
  onForgot,
}: {
  newDevice: boolean;
  onLogin: (password: string, remember: boolean, code: string) => Promise<string>;
  onForgot: () => void;
}) {
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  return (
    <form
      className="card mx-auto mt-10 max-w-md space-y-5 p-6 sm:p-8"
      onSubmit={async (event) => {
        event.preventDefault();
        const bad = newDevice ? shortCode(code) : '';
        if (bad) return setError(bad);
        setBusy(true);
        setError(await onLogin(password, remember, code));
        setBusy(false);
      }}
    >
      <h2 className="text-lg font-bold text-white">الدخول</h2>
      <AccountName />
      <PasswordField label="كلمة المرور" kind="current-password" autoFocus value={password} onChange={setPassword} />
      {newDevice && (
        <CodeField
          label="كود الاستعادة"
          value={code}
          onChange={setCode}
          note="هذا الجهاز جديد على اللوحة، فيلزم الكود مرة واحدة مع كلمة المرور. ضاع الكود؟ أنشئوا غيره من جهاز اللوحة مفتوحة عليه، أو من «نسيتم كلمة المرور؟» ثم «بدون الكود»."
        />
      )}
      <Stay on={remember} onChange={setRemember} />
      {error && (
        <p role="alert" className="text-sm leading-relaxed text-red-300">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        دخول
      </button>
      <button type="button" onClick={onForgot} className="btn btn-ghost w-full">
        <LifeBuoy className="h-4 w-4" />
        نسيتم كلمة المرور؟
      </button>
    </form>
  );
}

/**
 * The way back in without the password: the recovery code, or a new key from GitHub (which proves
 * that the visitor owns the repository). Both end with a new password; the site's contents are not touched.
 */
export function Forgot({
  repo,
  file,
  onCode,
  onKey,
  onBack,
}: {
  repo: string;
  file: AdminFile | null;
  onCode: (code: string, password: string, stay: boolean) => Promise<string>;
  onKey: (token: string, password: string, stay: boolean) => Promise<void>;
  onBack: () => void;
}) {
  const hasCode = Boolean(file?.recovery);
  const [way, setWay] = useState<'code' | 'key'>(hasCode ? 'code' : 'key');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [stay, setStay] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  return (
    <div className="mx-auto mt-8 max-w-2xl space-y-5">
      <div className="card space-y-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">استعادة الدخول</h2>
          <button type="button" className="btn btn-ghost px-4 py-2" onClick={onBack}>
            <ArrowRight className="h-4 w-4" />
            رجوع إلى الدخول
          </button>
        </div>
        <p className="text-sm leading-relaxed text-white/60">من هنا تُختار كلمة مرور جديدة. المقالات والصور وكل بيانات الموقع تبقى كما هي.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={way === 'code'} className={`btn px-4 py-2 ${way === 'code' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setWay('code')}>
            بكود الاستعادة
          </button>
          <button type="button" aria-pressed={way === 'key'} className={`btn px-4 py-2 ${way === 'key' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setWay('key')}>
            بدون الكود
          </button>
        </div>
        <p className="text-xs leading-relaxed text-white/40">اللوحة مفتوحة على جهاز آخر؟ من تبويب «كلمة المرور» هناك تتغيّر الكلمة بدون الحاجة إلى القديمة.</p>
      </div>

      {way === 'key' && <KeyForm repo={repo} title="كلمة مرور جديدة بمفتاح من GitHub" onDone={onKey} />}

      {way === 'code' && !hasCode && (
        <p className="card p-6 text-sm leading-loose text-white/70">
          لم يُنشأ كود استعادة لهذه اللوحة بعد. اختاروا «بدون الكود»، وبعد الدخول أنشئوا الكود من تبويب «كلمة المرور» للمرة القادمة.
        </p>
      )}

      {way === 'code' && hasCode && (
        <form
          className="card space-y-5 p-6 sm:p-8"
          onSubmit={async (event) => {
            event.preventDefault();
            const bad = shortCode(code) || wrong(password, again);
            if (bad) return setError(bad);
            setBusy(true);
            setError(await onCode(code, password, stay));
            setBusy(false);
          }}
        >
          <AccountName />
          <CodeField label={`كود الاستعادة${file?.recovery_at ? ` (أُنشئ يوم ${day(file.recovery_at)})` : ''}`} value={code} onChange={setCode} />
          <NewPassword
            password={password}
            again={again}
            onChange={(next, nextAgain) => {
              setPassword(next);
              setAgain(nextAgain);
            }}
          />
          <Stay on={stay} onChange={setStay} />
          {error && (
            <p role="alert" className="text-sm leading-relaxed text-red-300">
              {error}
            </p>
          )}
          <Submit busy={busy}>حفظ الكلمة الجديدة والدخول</Submit>
        </form>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ GitHub's key */

/** The name the panel's key gets on GitHub: the owner's other keys are on the same page, this one must be told from them. */
export const keyName = (repo: string, made: string): string => `${repo.split('/')[1]} panel ${made}`.trim();

/** GitHub's page for a new key with everything filled in except the choice of the repository. */
function keyPage(repo: string): string {
  const [owner] = repo.split('/');
  const fields = new URLSearchParams({
    name: keyName(repo, new Date().toISOString().slice(0, 10)),
    description: 'GT-THEMES control panel',
    target_name: owner,
    expires_in: '366',
    contents: 'write',
  });
  return `https://github.com/settings/personal-access-tokens/new?${fields}`;
}

export function KeyForm({ repo, title, note, onDone }: { repo: string; title: string; note?: string; onDone: (token: string, password: string, stay: boolean) => Promise<void> }) {
  const [stay, setStay] = useState(true);
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const tokenId = useId();

  return (
    <form
      className="card space-y-5 p-6 sm:p-8"
      onSubmit={async (event) => {
        event.preventDefault();
        const bad = wrong(password, again);
        if (bad) return setError(bad);
        setBusy(true);
        setError('');
        try {
          await onDone(token.trim(), password, stay);
        } catch (reason) {
          setError(reason instanceof GitHubError && reason.status === 401 ? 'GitHub لا يعرف هذا المفتاح. انسخوه كاملاً من جديد.' : explain(reason));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div>
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/60">
          {note ?? 'اللوحة تحفظ التعديلات في GitHub مباشرة، فتحتاج مرة واحدة إلى «مفتاح» من حساب GitHub نفسه. يُحفظ مشفّراً، وبعدها يكون الدخول بكلمة المرور على أجهزتكم وحدها.'}
        </p>
      </div>

      <ol className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm leading-relaxed text-white/70">
        <li className="flex flex-wrap items-center gap-3">
          <span>١. افتحوا صفحة المفتاح: الاسم والصلاحية والمدة مكتوبة فيها.</span>
          <a href={keyPage(repo)} target="_blank" rel="noreferrer" className="btn btn-ghost px-4 py-2">
            <ExternalLink className="h-4 w-4" />
            صفحة المفتاح في GitHub
          </a>
        </li>
        <li>
          ٢. تحت Repository access اختاروا «Only select repositories» ثم المستودع{' '}
          <span dir="ltr" className="font-mono text-brand-200">
            {repo}
          </span>
          .
        </li>
        <li>٣. اضغطوا Generate token في آخر الصفحة، ثم انسخوا المفتاح والصقوه هنا.</li>
      </ol>

      <AccountName />
      <div>
        <label className="label" htmlFor={tokenId}>
          المفتاح
        </label>
        <input id={tokenId} dir="ltr" className="field font-mono" required autoComplete="off" spellCheck={false} value={token} onChange={(event) => setToken(event.target.value)} placeholder="github_pat_…" />
      </div>
      <NewPassword
        password={password}
        again={again}
        onChange={(next, nextAgain) => {
          setPassword(next);
          setAgain(nextAgain);
        }}
      />
      <Stay on={stay} onChange={setStay} />
      <p className="text-xs leading-relaxed text-white/50">اختاروا كلمة غير مستعملة في مكان آخر. بعد الحفظ يظهر كود الاستعادة مرة واحدة: احفظوه، فهو الذي يُدخل أي جهاز جديد.</p>
      {error && (
        <p role="alert" className="text-sm leading-relaxed text-red-300">
          {error}
        </p>
      )}
      <Submit busy={busy}>حفظ والدخول</Submit>
    </form>
  );
}

/* ------------------------------------------------------------------ the tab "password" */

/** The date a year after the key was made: GitHub gives a key no longer life than that. */
export const keyEnds = (file: AdminFile | null): string => {
  if (!file?.key_at) return '';
  const end = new Date(`${file.key_at}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 365);
  return end.toISOString().slice(0, 10);
};

/** The recovery code, on the screen once: to copy, to keep as a file, and to say that it is kept. */
export function CodeShown({ code, onKept }: { code: string; onKept: () => void }) {
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');

  const download = () => {
    const text = [
      'GT-THEMES — كود استعادة لوحة التحكم',
      '',
      code,
      '',
      `لوحة التحكم: ${window.location.origin}${window.location.pathname}`,
      'على جهاز جديد: كلمة المرور ومعها هذا الكود، مرة واحدة.',
      'عند نسيان كلمة المرور: شاشة الدخول ← نسيتم كلمة المرور؟ ← بكود الاستعادة ← اكتبوا الكود واختاروا كلمة جديدة.',
      'من يملك هذا الكود يستطيع دخول اللوحة: احفظوه في مكان لا يصل إليه غيركم.',
    ].join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }));
    link.download = 'GT-THEMES-recovery-code.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  };

  return (
    <div className="space-y-4">
      <p dir="ltr" className="select-all rounded-xl border border-brand-400/40 bg-brand-500/10 px-4 py-4 text-center font-mono text-lg font-bold leading-loose tracking-wider text-white">
        {/* a line never ends inside a group */}
        {code.split('-').map((group, at, all) => (
          <span key={at} className="inline-block">
            {at < all.length - 1 ? `${group}-` : group}
          </span>
        ))}
      </p>
      <p className="text-sm leading-relaxed text-amber-200">
        يظهر هذه المرة فقط. احفظوه خارج هذا الجهاز: على الجوال، أو مع كلمات المرور، أو مطبوعاً. يلزم لفتح اللوحة على جهاز جديد وعند نسيان كلمة المرور، ومن يملكه يستطيع دخول اللوحة.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary px-4 py-2"
          onClick={() =>
            navigator.clipboard.writeText(code).then(
              () => setCopied(true),
              () => setNote('تعذّر النسخ: حدّدوا الكود وانسخوه، أو نزّلوه كملف.')
            )
          }
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'نُسخ' : 'نسخ'}
        </button>
        <button type="button" className="btn btn-ghost px-4 py-2" onClick={download}>
          <Download className="h-4 w-4" />
          تنزيله كملف
        </button>
        <button type="button" className="btn btn-ghost px-4 py-2" onClick={onKept}>
          حفظته
        </button>
      </div>
      {note && <p className="text-sm leading-relaxed text-red-300">{note}</p>}
    </div>
  );
}

export const KeysPage = () => (
  <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noreferrer" className="text-brand-300 underline underline-offset-4">
    صفحة المفاتيح في GitHub
  </a>
);

/**
 * From the old lock (password only) to the new one. A new key from GitHub is part of it: every older copy of the
 * lock stays in the public repository's history, and only a new key makes those copies worth nothing.
 */
export function Upgrade({ repo, onKey }: { repo: string; onKey: (token: string, password: string, stay: boolean) => Promise<void> }) {
  return (
    <div className="mt-6 space-y-5">
      <div className="rounded-2xl border border-amber-300/25 bg-amber-300/10 p-6 text-sm leading-loose text-amber-100">
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <ShieldCheck className="h-5 w-5 shrink-0 text-amber-200" />
          تأمين اللوحة: خطوة واحدة تأخذ ثلاث دقائق
        </h2>
        <p className="mt-3">بعدها لا تكفي كلمة المرور وحدها: يلزم معها جهاز من أجهزتكم أو كود الاستعادة. من عرف كلمة المرور أو خمّنها لا يستطيع تغيير شيء في الموقع.</p>
        <p>وبعد الحفظ تظهر خطوة أخيرة: حذف المفتاح القديم من GitHub، فيتوقف تماماً.</p>
      </div>
      <KeyForm repo={repo} title="مفتاح جديد وكلمة مرور" note="اتبعوا الخطوات الثلاث، ثم اختاروا كلمة المرور. محتوى الموقع كله يبقى كما هو." onDone={onKey} />
    </div>
  );
}

export function PasswordTab({
  repo,
  file,
  onPassword,
  onCode,
  onKey,
}: {
  repo: string;
  file: AdminFile | null;
  onPassword: (password: string) => Promise<void>;
  /** Makes a recovery code, saves its lock, and returns the code to be shown once. */
  onCode: () => Promise<string>;
  onKey: (token: string, password: string, stay: boolean) => Promise<void>;
}) {
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState<'' | 'password' | 'code'>('');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [codeNote, setCodeNote] = useState('');
  const [renew, setRenew] = useState(false);
  const ends = keyEnds(file);

  const makeCode = async () => {
    if (file?.recovery && !window.confirm('إنشاء كود جديد يلغي الكود القديم. نكمل؟')) return;
    setBusy('code');
    setCodeNote('');
    try {
      setCode(await onCode());
    } catch (reason) {
      setCodeNote(explain(reason));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
      <form
        className="card space-y-4 p-6"
        onSubmit={async (event) => {
          event.preventDefault();
          const bad = wrong(password, again);
          if (bad) return setNote(bad);
          setBusy('password');
          setNote('');
          try {
            await onPassword(password);
            setPassword('');
            setAgain('');
            setNote('تم تغيير كلمة المرور. الأجهزة الأخرى ستطلب الكلمة الجديدة.');
          } catch (reason) {
            setNote(explain(reason));
          } finally {
            setBusy('');
          }
        }}
      >
        <h2 className="font-bold text-white">تغيير كلمة المرور</h2>
        <p className="text-sm leading-relaxed text-white/55">الكلمة القديمة غير مطلوبة: الدخول الحالي يكفي.</p>
        <AccountName />
        <NewPassword
          password={password}
          again={again}
          onChange={(next, nextAgain) => {
            setPassword(next);
            setAgain(nextAgain);
          }}
        />
        {note && (
          <p role="status" className="text-sm leading-relaxed text-white/75">
            {note}
          </p>
        )}
        <Submit busy={busy === 'password'}>تغيير الكلمة</Submit>
      </form>

      <div className="card space-y-4 p-6">
        <h2 className="flex items-center gap-2 font-bold text-white">
          <LifeBuoy className="h-4 w-4 text-brand-300" />
          كود الاستعادة
        </h2>
        <p className="text-sm leading-relaxed text-white/55">
          يُدخل أي جهاز جديد مع كلمة المرور، ويفتح اللوحة عند نسيانها.{' '}
          {file?.recovery ? (file.recovery_at ? `الكود الحالي أُنشئ يوم ${day(file.recovery_at)}.` : 'يوجد كود محفوظ.') : 'لا يوجد كود حتى الآن.'}
        </p>
        {code ? (
          <CodeShown code={code} onKept={() => setCode('')} />
        ) : (
          <button type="button" className={`btn ${file?.recovery ? 'btn-ghost' : 'btn-primary'}`} disabled={busy === 'code'} onClick={() => void makeCode()}>
            {busy === 'code' ? <Loader2 className="h-4 w-4 animate-spin" /> : file?.recovery ? <RefreshCw className="h-4 w-4" /> : <LifeBuoy className="h-4 w-4" />}
            {file?.recovery ? 'إنشاء كود جديد' : 'إنشاء كود الاستعادة'}
          </button>
        )}
        {codeNote && <p className="text-sm leading-relaxed text-red-300">{codeNote}</p>}
      </div>

      <div className="card space-y-4 p-6 lg:col-span-2">
        <h2 className="flex items-center gap-2 font-bold text-white">
          <KeyRound className="h-4 w-4 text-brand-300" />
          مفتاح GitHub
        </h2>
        <p className="text-sm leading-relaxed text-white/55">
          المفتاح الذي تحفظ به اللوحة تعديلاتها، ومدته سنة على الأكثر.{' '}
          {ends && file?.key_at ? `أُضيف يوم ${day(file.key_at)}، فيلزم تجديده قبل ${day(ends)}.` : ''} المقالات المجدولة تنزل في مواعيدها حتى لو انتهى.
        </p>
        {/* every older copy of admin.json stays in the repository's history: only a new key closes them */}
        <p className="text-sm leading-relaxed text-white/55">
          إذا وصلت كلمة المرور أو كود الاستعادة إلى شخص آخر فتغييرهما وحده لا يكفي: جدّدوا المفتاح هنا، ثم احذفوا القديم من{' '}
          <KeysPage />
          .
        </p>
        {!renew && (
          <button type="button" className="btn btn-ghost" onClick={() => setRenew(true)}>
            <RefreshCw className="h-4 w-4" />
            تجديد المفتاح
          </button>
        )}
      </div>
      {renew && (
        <div className="lg:col-span-2">
          <KeyForm
            repo={repo}
            title="تجديد مفتاح GitHub"
            note="بعد الحفظ يعمل المفتاح الجديد بكلمة المرور المكتوبة هنا (الحالية نفسها أو كلمة جديدة)، ويظهر كود استعادة جديد. الأجهزة الأخرى تطلب هذا الكود مرة واحدة."
            onDone={async (token, next, stay) => {
              await onKey(token, next, stay);
              setRenew(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
