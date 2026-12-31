#!/usr/bin/env node
// Runs after `npm run build` (npm "postbuild"). Completes the static output for the host:
//  - 404.html: without it Cloudflare Pages answers unknown URLs with the home page
//  - _headers: hashes of the inline scripts, so the security policy allows them and nothing else
//  - sitemap.xml and the Sitemap line in robots.txt, once "url" is set in src/content/site.json

import { createHash } from 'node:crypto';
import { appendFileSync, copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'oil-and-gas', 'browser');
const site = JSON.parse(readFileSync(join(root, 'src', 'content', 'site.json'), 'utf8'));
const siteUrl = site.url.replace(/\/+$/, '');

if (site.contactFormKey && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(site.contactFormKey)) {
  console.error('src/content/site.json: "contactFormKey" is not a Web3Forms access key (8-4-4-4-12 characters)');
  process.exit(1);
}

const pages = readdirSync(out, { recursive: true })
  .filter((f) => f === 'index.html' || f.endsWith(`${sep}index.html`))
  .map((f) => ({ path: relative(out, dirname(join(out, f))).split(sep).join('/'), html: readFileSync(join(out, f), 'utf8') }));

copyFileSync(join(out, '404', 'index.html'), join(out, '404.html'));

const hashes = new Set();
for (const html of [...pages.map((p) => p.html), readFileSync(join(out, 'index.csr.html'), 'utf8')]) {
  for (const [, attrs, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || /type="application\//.test(attrs)) continue; // external files and data blocks
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }
}
const headers = readFileSync(join(out, '_headers'), 'utf8').replace(/^(  .*)__SCRIPT_HASHES__/m, (_, before) => before + [...hashes].sort().join(' '));
const longest = Math.max(...headers.split('\n').map((l) => l.length));
if (longest > 2000) {
  console.error(`_headers: a line is ${longest} characters long, Cloudflare Pages ignores lines over 2000`);
  process.exit(1);
}
writeFileSync(join(out, '_headers'), headers);
console.log(`_headers: ${hashes.size} inline scripts allowed`);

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
