/**
 * The welcome: the mark draws itself while the first page of a visit loads. It is a sheet over a page that is already
 * there, so search engines and readers without JavaScript never meet it; it leaves by itself after a second and a half
 * at most (app/site.css, «the welcome»), whatever happens to the scripts.
 */
const SCRIPT = `(function(){var s=document.getElementById('gt-splash');try{
if(/\\/admin(\\/|$)/.test(location.pathname)||sessionStorage.getItem('gt-splash')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
sessionStorage.setItem('gt-splash','1')}catch(e){return}
s.setAttribute('data-on','')})()`.replace(/\n/g, '');

export function Splash() {
  return (
    <>
      <div id="gt-splash" aria-hidden="true" suppressHydrationWarning>
        <svg viewBox="0 0 64 64">
          <rect width="64" height="64" rx="15" fill="#7c3aed" />
          <g fill="none" stroke="#fff" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} d="M30 20.5H21.5a8.5 8.5 0 0 0-8.5 8.5v6a8.5 8.5 0 0 0 8.5 8.5H23a8 8 0 0 0 8-8v-3.2h-7.5" />
            <path pathLength={1} d="M36.5 20.5H52M44.2 20.5v23" />
          </g>
        </svg>
        <i />
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
