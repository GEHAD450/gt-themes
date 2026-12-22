// Tells Bing (ChatGPT search reads Bing), Yandex and the other IndexNow engines about changed pages of gt-themes.com.
//   node scripts/indexnow-send.mjs <url> [url …]
// The key is public by design: it is the file public/<KEY>.txt that proves the site sends this. Free, no account.
// Never fails the deploy: a refusal is printed and the run goes on.
const KEY = '61701aab8ec2d4877ee6d54f8e6dc94f', HOST = 'gt-themes.com';
const urls = process.argv.slice(2).filter((u) => u.startsWith(`https://${HOST}/`));
if (urls.length === 0) {
  console.log('IndexNow: nothing changed, nothing sent');
  process.exit(0);
}
const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls });
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body });
    console.log(`IndexNow ${r.status} ${r.statusText} · ${urls.length} addresses:\n  ${urls.join('\n  ')}`);
    if (r.status < 300) process.exit(0);
    if (r.status < 500 && r.status !== 429) process.exit(0);
  } catch (e) {
    console.log('IndexNow attempt', attempt, 'failed:', e.message);
  }
  await new Promise((r) => setTimeout(r, 20000));
}
console.log('IndexNow: not accepted after 3 attempts (the pages are still in the sitemap; Bing reads it by itself)');
