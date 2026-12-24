/** @type {import('next').NextConfig} */
// A fully static site (GitHub Pages): no server, every page is a file.
// NEXT_PUBLIC_BASE_PATH is the folder the site lives in ("/gt-themes" on a project site,
// empty on a domain of its own); the deploy workflow sets it from the repository's name.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

// The moment of this build, one for all its workers: a video scheduled on YouTube shows only when its time had come
// (lib/tutorials.ts), and the visitor's browser must count from the same moment as the pages.
process.env.BUILT_AT = process.env.BUILT_AT || String(Date.now());

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: { BUILT_AT: process.env.BUILT_AT },
  outputFileTracingRoot: __dirname,
};

module.exports = nextConfig;
