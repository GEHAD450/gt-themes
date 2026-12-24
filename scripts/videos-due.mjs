// Is there a video that went public on YouTube and is not on the live site yet? The adverts, the company's film
// (lib/promos.ts) and the tutorials (lib/tutorials.ts) carry their YouTube time in `uploaded`, and a build shows only the
// ones whose time has come: .github/workflows/videos.yml runs this and rebuilds the site when the answer is yes.
//   node scripts/videos-due.mjs [the live sitemap, saved in a file]
//   due=true   a video of the last two days is missing from the live sitemap, which lists every video the site plays
import fs from 'node:fs';

const SITEMAP = 'https://gt-themes.com/sitemap.xml';
const now = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
const videos = ['lib/promos.ts', 'lib/tutorials.ts'].flatMap((file) =>
  [...fs.readFileSync(file, 'utf8').matchAll(/youtube: '([\w-]{11})',\s*uploaded: '([^']+)'/g)].map((found) => ({ id: found[1], at: Date.parse(found[2]) })),
);
if (videos.length === 0) throw new Error('No videos found in lib/: did the files change their shape?');
const fresh = videos.filter((video) => video.at <= now && video.at > now - 48 * 3600e3);

let live = '';
if (fresh.length > 0) {
  if (process.argv[2]) live = fs.readFileSync(process.argv[2], 'utf8');
  else {
    const answer = await fetch(SITEMAP, { signal: AbortSignal.timeout(30000) });
    if (!answer.ok) throw new Error(`The live sitemap answered ${answer.status}`);
    live = await answer.text();
  }
  if (!live.includes('<urlset')) throw new Error('This is not a sitemap');
}
const missing = fresh.filter((video) => !live.includes(`/embed/${video.id}`)).map((video) => video.id);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `due=${missing.length > 0}\n`);
console.log(`${videos.length} videos, ${fresh.length} went public in the last two days, missing from the site: ${missing.join(' ') || 'none'}`);
