/**
 * Browsers that are not let in. The visitor counter (Google Analytics) keeps the moment of a browser's first visit in its own cookie, so one
 * browser can be told from all the others by that moment: no address, no account, and nobody else is touched. The privacy page says so.
 * Each entry: from, to (UTC), a few minutes around that first visit. To let a browser in again, take its entry out.
 */
const CLOSED: [from: string, to: string][] = [['2026-12-17T17:56:00Z', '2026-12-17T18:07:00Z'], ['2026-12-19T15:47:00Z', '2026-12-19T15:58:00Z'], ['2026-12-25T02:46:00Z', '2026-12-25T02:57:00Z'], ['2026-12-25T02:48:00Z', '2026-12-25T02:59:00Z'], ['2026-12-25T13:57:00Z', '2026-12-25T14:08:00Z'], ['2026-12-25T17:43:00Z', '2026-12-25T17:54:00Z'], ['2026-12-26T02:15:00Z', '2026-12-26T02:24:00Z'], ['2026-12-26T14:31:00Z', '2026-12-26T14:42:00Z'], ['2026-12-30T09:18:00Z', '2026-12-30T09:29:00Z'], ['2026-12-31T05:06:00Z', '2026-12-31T05:17:00Z'], ['2026-12-31T06:25:00Z', '2026-12-31T06:36:00Z']];

const ranges = CLOSED.map(([from, to]) => [Date.parse(from) / 1000, Date.parse(to) / 1000]);

/** Runs first on every page: a browser on the list gets the plain «not available» page (public/closed.html) instead. */
export const CLOSED_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )_ga=GA\\d+\\.\\d+\\.\\d+\\.(\\d{9,11})/),t=m?+m[1]:0;if(t&&${JSON.stringify(ranges)}.some(function(r){return t>=r[0]&&t<r[1]}))location.replace('/closed.html')}catch(e){}})()`;
