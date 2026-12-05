#!/usr/bin/env node
// Pulls the latest main and bundles the project context into patches/context.txt,
// ready to attach to a new chat.
// Usage: node scripts/pack-context.mjs [path ...]
//   path: extra files or folders to include in full (e.g. src/app/pages/home)

import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (cmd) => execSync(`git ${cmd}`, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

// 1. latest version
try {
  git('pull --rebase origin main');
  console.log('✓ pulled latest main');
} catch (e) {
  console.log('! could not pull (uncommitted changes or offline). Continuing with local files.');
  console.log('  ' + String(e.stderr || e.message).split('\n')[0]);
}

// 2. always-included files
const CORE = [
  'docs/00-start/RULES.md',
  'docs/02-handoff/HANDOFF.md',
  'docs/02-handoff/PATCHES.md',
  'docs/05-decisions/DECISIONS.md',
  'docs/01-plan/PLAN.md',
  'package.json',
  '.gitignore',
];

const MAX_FILE = 60_000; // characters; larger files are listed but not inlined
const SKIP_EXT = /\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf|pdf|zip|lock)$/i;

function collect(p, out) {
  const full = join(root, p);
  if (!existsSync(full)) { console.log(`! not found: ${p}`); return; }
  if (statSync(full).isDirectory()) {
    for (const name of readdirSync(full)) {
      if (['node_modules', 'dist', '.angular', '.git'].includes(name)) continue;
      collect(join(p, name), out);
    }
  } else {
    out.add(relative(root, full).split('\\').join('/'));
  }
}

const files = new Set();
for (const p of CORE) if (existsSync(join(root, p))) files.add(p);
for (const p of process.argv.slice(2)) collect(p, files);

// 3. patch status: were the patches sent earlier applied and pushed?
function patchStatus() {
  const lines = [];
  const problems = [];
  const log = join(root, 'docs', '02-handoff', 'PATCHES.md');
  const logged = existsSync(log)
    ? [...readFileSync(log, 'utf8').matchAll(/^\|\s*(\d{4})\s*\|[^|]*\|\s*([^|]+?)\s*\|/gm)].map((m) => [m[1], m[2]])
    : [];
  const last = logged.length ? logged[logged.length - 1][0] : '0000';
  lines.push(`last applied patch (PATCHES.md): ${last}`);

  let subjects = new Set();
  try { subjects = new Set(git('log -n 500 --format=%s').split('\n')); } catch { /* no git */ }
  const missingCommits = logged.filter(([, s]) => !subjects.has(s)).map(([n]) => n);
  if (missingCommits.length) problems.push(`logged but no matching commit: ${missingCommits.join(', ')}`);

  const dir = join(root, 'patches');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => /^\d{4}-.+\.patch$/.test(f)).sort() : [];
  const appliedNums = new Set(logged.map(([n]) => n));
  const notApplied = files.filter((f) => !appliedNums.has(f.slice(0, 4)));
  if (notApplied.length) problems.push(`patch files in patches/ NOT applied: ${notApplied.join(', ')}`);

  try {
    git('fetch -q origin main');
    const ahead = Number(git('rev-list --count origin/main..HEAD'));
    const behind = Number(git('rev-list --count HEAD..origin/main'));
    if (ahead) problems.push(`${ahead} local commit(s) NOT pushed (run: git push)`);
    if (behind) problems.push(`${behind} commit(s) on GitHub not pulled yet`);
  } catch { lines.push('push state: unknown (offline)'); }

  try {
    // only forgotten patches matter here; local edits are not reported
  } catch { /* no git */ }

  lines.push(problems.length ? 'STATUS: REMINDER' : 'STATUS: OK');
  problems.forEach((p) => lines.push('- ' + p));
  return { text: lines.join('\n'), ok: !problems.length };
}
const status = patchStatus();
console.log('\n' + status.text + '\n');

// 4. write bundle
let tree = '';
try { tree = git('ls-files'); } catch { tree = '(not a git repository)'; }
let head = '';
try { head = git('log --oneline -10'); } catch { /* empty */ }

const parts = [
  '# PROJECT CONTEXT',
  `generated: ${new Date().toISOString()}`,
  '',
  '## PATCH STATUS',
  status.text,
  '',
  '## recent commits',
  head,
  '',
  '## file tree (tracked files)',
  tree,
  '',
];
for (const f of files) {
  if (SKIP_EXT.test(f)) { parts.push(`## FILE: ${f}\n(binary, not included)\n`); continue; }
  const text = readFileSync(join(root, f), 'utf8');
  if (text.length > MAX_FILE) { parts.push(`## FILE: ${f}\n(too large: ${text.length} chars, ask for a specific part)\n`); continue; }
  parts.push(`## FILE: ${f}\n\`\`\`\n${text}\n\`\`\`\n`);
}

mkdirSync(join(root, 'patches'), { recursive: true });
const out = join(root, 'patches', 'context.txt');
const bundle = parts.join('\n');
writeFileSync(out, bundle);
console.log(`✓ patches/context.txt (${files.size} files, ${Math.round(bundle.length / 1000)}k chars)`);
if (bundle.length > 200_000) console.log('! large file: include fewer folders to save chat limits.');
if (!status.ok) console.log('Reminder: node scripts/apply-patches.mjs  then  git push');
console.log('Next: right-click patches/context.txt > Download, then attach it to a new chat.');
