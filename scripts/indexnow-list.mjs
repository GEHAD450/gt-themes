// Which addresses to tell Bing about (IndexNow) after this build: the pages that are new in the sitemap or whose date
// changed (a new article from the clock, an edited one), the theme pages whose data changed in this push, and then the
// home page, the blog and /llms.txt, which list them. Unchanged pages are not sent again (IndexNow asks for changes only).
//   node scripts/indexnow-list.mjs <old sitemap.xml (the live one, may be empty)> <new sitemap.xml> [changed files…]
// Prints a space-separated list on stdout (empty when nothing changed).
import fs from 'node:fs';

const SITE = 'https://gt-themes.com';
const read = (file) => {
  const xml = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const map = new Map();
  for (const block of xml.split('<url>').slice(1)) {
    const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1];
    if (loc) map.set(loc.trim(), ((block.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || '').trim());
  }
  return map;
};

const [oldFile, newFile, ...changed] = process.argv.slice(2);
const before = read(oldFile), after = read(newFile);
const out = new Set();
// an empty old list means the live sitemap could not be read: do not send the whole site, only what the push names
if (before.size > 0) for (const [loc, date] of after) if (!before.has(loc) || before.get(loc) !== date) out.add(loc);
for (const file of changed) {
  const theme = file.match(/^content\/themes\/([a-z0-9-]+)\.json$/);
  if (theme && after.has(`${SITE}/theme/${theme[1]}/`)) out.add(`${SITE}/theme/${theme[1]}/`);
  const post = file.match(/^content\/blog\/([a-z0-9-]+)\.json$/);
  if (post && after.has(`${SITE}/blog/${post[1]}/`)) out.add(`${SITE}/blog/${post[1]}/`);
}
if (out.size > 0) {
  out.add(`${SITE}/`);
  if ([...out].some((u) => u.includes('/blog/'))) out.add(`${SITE}/blog/`);
  out.add(`${SITE}/llms.txt`);
}
process.stdout.write([...out].join(' '));
