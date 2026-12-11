// Fills the articles library from files written on a computer (not used by the site or the panel).
//
//   node scripts/library-pack.mjs --plan <calendar.json>   adds the plan's articles not listed yet, as "planned"
//   node scripts/library-pack.mjs --posts <folder>          packs each <slug>.json of the folder (a blog post,
//                                                            as content/blog/ has them) into the library as "ready"
//
// An article already scheduled or published is never touched: change it from the control panel.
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
if (!plan && !folder) {
  console.error('Give --plan <calendar.json> and/or --posts <folder>.');
  process.exit(1);
}

const library = fs.existsSync(INDEX) ? JSON.parse(zlib.gunzipSync(fs.readFileSync(INDEX)).toString('utf8')) : { entries: [] };
const bySlug = new Map(library.entries.map((entry) => [entry.slug, entry]));
const gz = (value) => zlib.gzipSync(JSON.stringify(value) + '\n', { level: 9 });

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
    if (entry.status === 'scheduled' || entry.status === 'published') {
      console.warn(`Skipped ${slug}: it is ${entry.status}.`);
      continue;
    }
    // the day is set when it goes out; until then it is not on the site
    const { date: _date, published: _published, ...rest } = post;
    fs.writeFileSync(path.join(POSTS, `${slug}.json.gz`), gz({ ...rest, date: '', published: false }));
    entry.title = post.title.ar;
    entry.status = 'ready';
    entry.words = post.body.ar.split(/\s+/).filter(Boolean).length;
    console.log(`Ready: ${slug} (${entry.words} words)`);
  }
}

fs.mkdirSync(path.dirname(INDEX), { recursive: true });
fs.writeFileSync(INDEX, gz(library));
