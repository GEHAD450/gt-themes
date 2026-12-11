// Moves the library's articles whose time has come into the blog.
//
// Run every half hour by .github/workflows/publish-scheduled.yml: for each article the control
// panel scheduled (status "scheduled", `at` in the past) it writes content/blog/<slug>.json with
// the day it went out, removes the waiting copy from content/library/posts/, and marks it
// "published" in the library. It says "changed=true" to the workflow when it published any.
import fs from 'node:fs';
import zlib from 'node:zlib';

const INDEX = 'content/library/index.json.gz';
const NAME = /^[a-z0-9][a-z0-9-]{2,60}$/;

const tell = (name, value) => {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
};
/** The day it was in Riyadh at that moment: YYYY-MM-DD. */
const riyadhDay = (when) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(when);

if (!fs.existsSync(INDEX)) {
  console.log('No library yet.');
  tell('changed', 'false');
  process.exit(0);
}

const library = JSON.parse(zlib.gunzipSync(fs.readFileSync(INDEX)).toString('utf8'));
const now = Date.now();
const done = [];

for (const entry of library.entries) {
  if (entry.status !== 'scheduled' || !entry.at || Date.parse(entry.at) > now) continue;
  if (!NAME.test(entry.slug)) {
    console.warn(`Skipped "${entry.slug}": not a valid name.`);
    continue;
  }
  const source = `content/library/posts/${entry.slug}.json.gz`;
  const target = `content/blog/${entry.slug}.json`;
  if (fs.existsSync(target)) {
    console.warn(`Skipped ${entry.slug}: ${target} is already there.`);
    continue;
  }
  if (!fs.existsSync(source)) {
    console.warn(`Skipped ${entry.slug}: ${source} is missing.`);
    continue;
  }
  const post = JSON.parse(zlib.gunzipSync(fs.readFileSync(source)).toString('utf8'));
  const day = riyadhDay(new Date(entry.at));
  fs.mkdirSync('content/blog', { recursive: true });
  fs.writeFileSync(target, JSON.stringify({ ...post, slug: entry.slug, date: day, published: true }, null, 2) + '\n');
  fs.rmSync(source);
  entry.status = 'published';
  entry.published = day;
  delete entry.at;
  done.push(entry.slug);
}

if (done.length) fs.writeFileSync(INDEX, zlib.gzipSync(JSON.stringify(library) + '\n', { level: 9 }));
tell('changed', done.length ? 'true' : 'false');
tell('slugs', done.join(' '));
console.log(done.length ? `Published: ${done.join(', ')}` : 'Nothing is due.');
