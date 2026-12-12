// Tells .github/workflows/clock.yml how long the next scheduled article is away.
//   due=true        an article's time has come: the clock starts the publisher
//   wait=wait-60    the environment whose timer holds the next round (its number is the minutes)
//   (no wait)       nothing is scheduled any more: the clock stops until the library changes
// An article that is still waiting two hours after its time is left to a person: the clock goes on with the next one.
import fs from 'node:fs';
import zlib from 'node:zlib';

const ROOMS = [1440, 480, 160, 60, 20, 5, 1]; // minutes; the repository has one environment for each, named wait-<minutes>
const INDEX = process.env.INDEX || 'content/library/index.json.gz';
const now = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
const library = fs.existsSync(INDEX) ? JSON.parse(zlib.gunzipSync(fs.readFileSync(INDEX)).toString('utf8')) : { entries: [] };
const times = library.entries
  .filter((entry) => entry.status === 'scheduled' && entry.at)
  .map((entry) => Date.parse(entry.at))
  .filter((at) => at > now - 2 * 3600e3)
  .sort((a, b) => a - b);

const due = times.length > 0 && times[0] <= now;
const left = times.length ? (times[0] - now) / 60e3 : 0;
// after the publisher starts, five minutes pass before the next look: it has moved the article by then
const room = due ? 5 : times.length ? ROOMS.find((minutes) => minutes <= left) || 1 : 0;

const out = { due, wait: room ? `wait-${room}` : '', minutes: room, looked: Math.floor(now / 1000) };
if (process.env.GITHUB_OUTPUT) for (const [name, value] of Object.entries(out)) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
console.log(due ? 'An article is due.' : times.length ? `The next article is ${Math.round(left)} minutes away.` : 'Nothing is scheduled.', out);
