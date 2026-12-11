import type { LibraryKind } from './types';

/**
 * Where the articles library lives in the repository. Both files are gzip: the site never reads
 * them, and an article waiting for its day cannot be read (or found by a search engine) on GitHub.
 * `scripts/publish-due.mjs` moves an article from here to `content/blog/` when its time comes.
 */
export const LIBRARY_INDEX = 'content/library/index.json.gz';
export const libraryPost = (slug: string): string => `content/library/posts/${slug}.json.gz`;

export const KIND_NAMES: Record<LibraryKind, string> = {
  zid: 'زد',
  salla: 'سلة',
  both: 'سلة وزد',
  setup: 'تجهيز المتاجر',
  manage: 'إدارة وتسويق',
  service: 'خدمة العملاء',
  commerce: 'التجارة الإلكترونية',
  season: 'مواسم',
};

/** The day it is in Riyadh (YYYY-MM-DD): an article's date is the day its readers saw it appear. */
export const riyadhDay = (when: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(when);

export async function unzip(bytes: Uint8Array): Promise<string> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new TextDecoder().decode(await new Response(stream).arrayBuffer());
}

export async function zip(text: string): Promise<Uint8Array> {
  const stream = new Blob([new TextEncoder().encode(text) as BlobPart]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
