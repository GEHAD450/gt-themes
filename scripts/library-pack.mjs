// Fills the articles library from files written on a computer (not used by the site or the panel).
//
//   node scripts/library-pack.mjs --plan <calendar.json>   adds the plan's articles not listed yet, as "planned"
//   node scripts/library-pack.mjs --posts <folder>          packs each <slug>.json of the folder (a blog post,
//                                                            as content/blog/ has them) into the library as "ready"
//   ... --posts <folder> --at 19:00                          and schedules each newly packed article on its
//                                                            suggested day at that hour, Riyadh time, so it goes
//                                                            out by itself (publish-scheduled.yml)
//
// Pull first: the control panel and the half-hourly publisher change the library too.
// A published article is never touched. A scheduled one gets the new text but keeps its time (the owner
// may have moved it), and one the owner put back to "ready" stays ready.
// Links to /blog/<slug>/ are checked: the article they point to must be out before the one that links.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const INDEX = 'content/library/index.json.gz';
const POSTS = 'content/library/posts';
const NAME = /^[a-z0-9][a-z0-9-]{2,60}$/;
const KINDS = ['zid', 'salla', 'both', 'setup', 'manage', 'service', 'commerce', 'season'];

const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};
const plan = option('--plan');
const folder = option('--posts');
const hour = option('--at');
if (!plan && !folder) {
  console.error('Give --plan <calendar.json> and/or --posts <folder>.');
  process.exit(1);
}
if (hour !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)) {
  console.error('--at takes an hour as HH:MM, Riyadh time, e.g. --at 19:00.');
  process.exit(1);
}

const library = fs.existsSync(INDEX) ? JSON.parse(zlib.gunzipSync(fs.readFileSync(INDEX)).toString('utf8')) : { entries: [] };
const bySlug = new Map(library.entries.map((entry) => [entry.slug, entry]));
const gz = (value) => zlib.gzipSync(JSON.stringify(value) + '\n', { level: 9 });
/** A day at the chosen hour in Riyadh (UTC+3 all year). */
const riyadh = (day) => new Date(`${day}T${hour}:00+03:00`);

if (plan) {
  let added = 0;
  for (const item of JSON.parse(fs.readFileSync(plan, 'utf8'))) {
    if (bySlug.has(item.slug)) continue;
    if (!NAME.test(item.slug) || !KINDS.includes(item.kind) || !/^\d{4}-\d{2}-\d{2}$/.test(item.suggested)) throw new Error(`Bad plan item: ${JSON.stringify(item)}`);
    const entry = { slug: item.slug, title: item.title, phrase: item.phrase, kind: item.kind, suggested: item.suggested, ...(item.note ? { note: item.note } : {}), status: 'planned' };
    library.entries.push(entry);
    bySlug.set(entry.slug, entry);
    added++;
  }
  console.log(`Plan: ${added} articles added, ${library.entries.length} in the library.`);
}

const packed = [];
if (folder) {
  fs.mkdirSync(POSTS, { recursive: true });
  for (const name of fs.readdirSync(folder).filter((file) => file.endsWith('.json')).sort()) {
    const post = JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8'));
    const slug = post.slug;
    const entry = bySlug.get(slug);
    const problems = [];
    if (!NAME.test(slug ?? '') || `${slug}.json` !== name) problems.push('its slug must match its file name');
    if (!entry) problems.push('it is not in the plan');
    if (!post.title?.ar || !post.summary?.ar || !post.body?.ar) problems.push('it needs title.ar, summary.ar and body.ar');
    if (post.cover && !fs.existsSync(path.join('public', post.cover))) problems.push(`its cover ${post.cover} is not in public/`);
    for (const [, picture] of (post.body?.ar ?? '').matchAll(/!\[[^\]]*\]\((\/[^)\s]+)\)/g)) {
      if (!fs.existsSync(path.join('public', picture))) problems.push(`its picture ${picture} is not in public/`);
    }
    if (problems.length) {
      console.warn(`Skipped ${name}: ${problems.join('; ')}.`);
      continue;
    }
    if (entry.status === 'published') {
      console.warn(`Skipped ${slug}: it is published; change it from the control panel's blog tab.`);
      continue;
    }
    // the day is set when it goes out; until then it is not on the site
    const { date: _date, published: _published, ...rest } = post;
    fs.writeFileSync(path.join(POSTS, `${slug}.json.gz`), gz({ ...rest, date: '', published: false }));
    entry.title = post.title.ar;
    entry.words = post.body.ar.split(/\s+/).filter(Boolean).length;
    packed.push({ slug, body: post.body.ar });

    if (entry.status === 'scheduled') {
      console.log(`Updated: ${slug} (${entry.words} words), still going out ${entry.at}`);
      continue;
    }
    if (hour && entry.status === 'planned') {
      const when = riyadh(entry.suggested);
      if (when.getTime() > Date.now() + 60 * 60_000) {
        entry.status = 'scheduled';
        entry.at = when.toISOString();
        console.log(`Scheduled: ${slug} (${entry.words} words) for ${entry.suggested} ${hour} Riyadh time`);
        continue;
      }
      console.warn(`${slug}: ${entry.suggested} ${hour} has passed or is less than an hour away, so it stays ready: schedule it from the panel.`);
    } else if (hour && entry.status === 'ready') {
      console.log(`${slug} was put back to "ready" earlier, so it stays ready.`);
    }
    entry.status = 'ready';
    console.log(`Ready: ${slug} (${entry.words} words)`);
  }
}

// A link to an article that is not out yet would lead nowhere on the day the linking article goes out.
const outAt = (slug) => {
  if (fs.existsSync(path.join('content/blog', `${slug}.json`))) return -Infinity;
  const entry = bySlug.get(slug);
  if (entry?.status === 'published') return -Infinity;
  if (entry?.status === 'scheduled' && entry.at) return Date.parse(entry.at);
  return Infinity;
};
const linkProblems = [];
for (const { slug, body } of packed) {
  for (const [, target] of body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\/?[)#]/g)) {
    if (target === slug) continue;
    const mine = outAt(slug);
    if (outAt(target) >= (Number.isFinite(mine) ? mine : Infinity)) linkProblems.push(`${slug} links to /blog/${target}/, which is not out before it`);
  }
}

fs.mkdirSync(path.dirname(INDEX), { recursive: true });
fs.writeFileSync(INDEX, gz(library));

if (linkProblems.length) {
  console.error(`Link problems:\n  ${[...new Set(linkProblems)].join('\n  ')}`);
  process.exitCode = 2;
}
