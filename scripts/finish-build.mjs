#!/usr/bin/env node
// Runs after `npm run build` (npm "postbuild"). Completes the static output for the host:
//  - 404.html: without it Cloudflare Pages answers unknown URLs with the home page
//  - sitemap.xml and the Sitemap line in robots.txt, once "url" is set in src/content/site.json

import { appendFileSync, copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'oil-and-gas', 'browser');
const siteUrl = JSON.parse(readFileSync(join(root, 'src', 'content', 'site.json'), 'utf8')).url.replace(/\/+$/, '');

const pages = readdirSync(out, { recursive: true })
  .filter((f) => f === 'index.html' || f.endsWith(`${sep}index.html`))
  .map((f) => ({ path: relative(out, dirname(join(out, f))).split(sep).join('/'), html: readFileSync(join(out, f), 'utf8') }));

copyFileSync(join(out, '404', 'index.html'), join(out, '404.html'));

if (siteUrl) {
  if (!/^https:\/\/[^/]+$/.test(siteUrl)) {
    console.error(`src/content/site.json: "url" must look like https://example.com (got "${siteUrl}")`);
    process.exit(1);
  }
  const urls = pages
    .filter((p) => !/<meta name="robots" content="noindex/.test(p.html))
    .map((p) => `${siteUrl}/${p.path ? `${p.path}/` : ''}`)
    .sort();
  writeFileSync(
    join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  appendFileSync(join(out, 'robots.txt'), `\nSitemap: ${siteUrl}/sitemap.xml\n`);
  console.log(`sitemap.xml: ${urls.length} pages`);
} else {
  console.log('sitemap.xml skipped: "url" is empty in src/content/site.json');
}
