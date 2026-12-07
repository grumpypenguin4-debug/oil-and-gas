#!/usr/bin/env node
// Applies new numbered patches from patches/ in order, then runs the quick tests.
// A patch counts as already applied when its number is in docs/02-handoff/PATCHES.md
// or a commit with the same subject exists.
// Usage: node scripts/apply-patches.mjs

import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (cmd) => execSync(`git ${cmd}`, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const stop = (msg) => { console.log('\n✗ ' + msg); process.exit(1); };

// 0. clean working tree (patches/ is ignored, so it does not count)
if (git('status --porcelain')) {
  stop('You have unsaved local changes. Run "git status" to see them.\n  If you did not make them on purpose: git stash\n  Then run this script again.');
}

// 1. latest version
try { git('pull --rebase origin main'); console.log('✓ pulled latest main'); }
catch (e) { stop('Could not pull from GitHub:\n  ' + String(e.stderr || e.message).split('\n')[0]); }

// 2. find new patches
const dir = join(root, 'patches');
if (!existsSync(dir)) stop('No patches/ folder. Put the downloaded .patch files there first.');

const log = join(root, 'docs', '02-handoff', 'PATCHES.md');
const logged = new Set(
  existsSync(log) ? [...readFileSync(log, 'utf8').matchAll(/^\|\s*(\d{4})\s*\|/gm)].map((m) => m[1]) : [],
);
const subjects = new Set(git('log -n 500 --format=%s').split('\n'));

const all = readdirSync(dir).filter((f) => /^\d{4}-.+\.patch$/.test(f)).sort();
const pending = all.filter((f) => {
  if (logged.has(f.slice(0, 4))) return false;
  const m = readFileSync(join(dir, f), 'utf8').match(/^Subject: (?:\[PATCH[^\]]*\] )?(.+)$/m);
  return !(m && subjects.has(m[1].trim()));
});

if (!pending.length) {
  console.log(`\nNothing new to apply (${all.length} patch file(s) found, all already applied).`);
  process.exit(0);
}

// 3. check numbering has no gaps
const last = Math.max(0, ...[...logged].map(Number));
pending.forEach((f, i) => {
  const n = Number(f.slice(0, 4));
  if (n !== last + i + 1) {
    stop(`Expected patch number ${String(last + i + 1).padStart(4, '0')} but found ${f}.\n  A patch is missing or misnamed. Check the order in the chat.`);
  }
});

// 4. apply in order
const before = git('rev-parse HEAD');
for (const f of pending) {
  process.stdout.write(`applying ${f} ... `);
  const r = spawnSync('git', ['am', '-3', '--keep-cr', join(dir, f)], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) {
    spawnSync('git', ['am', '--abort'], { cwd: root });
    console.log('FAILED');
    console.log(r.stdout + r.stderr);
    stop(`${f} could not be applied. Nothing was changed by it.\n  1) node scripts/pack-context.mjs\n  2) Send the new context.txt and the error above to the chat, and ask for a fixed ${f.slice(0, 4)}.`);
  }
  console.log('ok');
}

// 5. install packages when a patch changed them (or none are installed yet)
const changed = git(`diff --name-only ${before} HEAD`).split('\n');
const depsChanged = changed.some((f) => f === 'package.json' || f === 'package-lock.json');
if (depsChanged || !existsSync(join(root, 'node_modules'))) {
  console.log('\ninstalling packages (npm ci) ...');
  const i = spawnSync('npm', ['ci'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (i.status !== 0) {
    stop('npm ci failed. Copy the lines above and send them to the chat.');
  }
}

// 6. quick tests
console.log('\nrunning tests ...');
const t = spawnSync('node', [join('scripts', 'test-all.mjs'), '--quick'], { cwd: root, stdio: 'inherit' });
if (t.status !== 0) {
  stop('Tests failed. Copy the lines above FAIL and send them to the chat.\n  Do not push until this is fixed.');
}

console.log(`\n✓ ${pending.length} patch(es) applied and tests passed.`);
console.log('Next: try the site (see the steps in the chat reply), then run:  git push');
