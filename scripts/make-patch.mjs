#!/usr/bin/env node
// Turns the last commit into patches/NNNN-title.patch and logs it in docs/02-handoff/PATCHES.md.
// Usage: node scripts/make-patch.mjs [commit]   (default: HEAD)

import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rev = process.argv[2] ?? 'HEAD';
const git = (cmd) => execSync(`git ${cmd}`, { cwd: root, encoding: 'utf8' }).trim();

const log = join(root, 'docs', '02-handoff', 'PATCHES.md');
const logText = existsSync(log) ? readFileSync(log, 'utf8') : '';
const used = [...logText.matchAll(/^\|\s*(\d{4})\s*\|/gm)].map((m) => Number(m[1]));
const next = String((used.length ? Math.max(...used) : 0) + 1).padStart(4, '0');

const subject = git(`log -1 --format=%s ${rev}`);
const date = git(`log -1 --format=%cs ${rev}`);
const slug = subject.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 4).join('-') || 'change';
const file = `${next}-${slug}.patch`;

const outDir = join(root, 'patches');
mkdirSync(outDir, { recursive: true });
const patch = execSync(`git format-patch -1 ${rev} --stdout --no-signature`, { cwd: root, encoding: 'utf8' });
writeFileSync(join(outDir, file), patch);

appendFileSync(log, `| ${next} | ${file} | ${subject} | ${date} |\n`);
console.log(`patches/${file}`);
console.log('PATCHES.md updated: include it in your next commit.');
