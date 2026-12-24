/**
 * After the build: the control panel's page gets an allow-list for the browser (a Content-Security-Policy).
 * GitHub Pages sends no headers of its own, so it goes into the page as a <meta>, ahead of anything that loads.
 *
 *   scripts   the site's own files, and the inline ones of this very build (each by its SHA-256)
 *   talking   GitHub only, where the panel reads and saves
 *   pictures  the site's own, the repository's, and the ones just chosen on the device
 *
 * The panel holds the owner's key to the repository: a script from elsewhere, or a package gone bad, then has no way
 * to run here or to send that key out. The public pages hold no secret and keep Google Analytics and YouTube as they are.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'out/admin/index.html';
const FIRST = '<meta charSet="utf-8"/>';

const html = readFileSync(FILE, 'utf8');
const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]+?)<\/script>/g)].map((found) => found[1]);
const hashes = [...new Set(inline)].map((code) => `'sha256-${createHash('sha256').update(code, 'utf8').digest('base64')}'`);

const policy = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://raw.githubusercontent.com",
  "connect-src 'self' https://api.github.com https://raw.githubusercontent.com",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

if (html.split(FIRST).length !== 2 || !hashes.length) {
  // a page built in another shape: say so in the workflow's log, but never hold back the articles over it
  console.log(`::warning::${FILE} is not built as expected: the control panel goes out without its allow-list`);
} else {
  writeFileSync(FILE, html.replace(FIRST, `${FIRST}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`));
  console.log(`Control panel: allow-list added (${hashes.length} inline scripts of this build)`);
}
