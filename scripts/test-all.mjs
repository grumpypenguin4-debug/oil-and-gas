#!/usr/bin/env node
// Runs every check the project needs, in order, and prints a summary.
// Usage: node scripts/test-all.mjs [--quick]
//   --quick  skip build and e2e
// Steps whose npm script or config is missing are skipped, not failed.

import { spawnSync, execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const quick = process.argv.includes('--quick');
const isWin = process.platform === 'win32';

const pkgPath = join(root, 'package.json');
const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : null;
const hasScript = (name) => Boolean(pkg?.scripts?.[name]);

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', '.angular', 'coverage', 'patches', 'test-results', 'playwright-report']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (IGNORED_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function trackedFiles() {
  try {
    return execSync('git ls-files', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean).map((f) => join(root, f)).filter(existsSync);
  } catch {
    return walk(root);
  }
}

// ---- built-in checks -------------------------------------------------------

// The only .md allowed outside docs/: a root pointer to the rules file.
const ROOT_MD_ALLOWED = new Set(['CLAUDE.md']);

function checkDocs() {
  const errors = [];
  const files = walk(root);
  const docsDir = join(root, 'docs') + sep;

  for (const f of files) {
    if (f.toLowerCase().endsWith('.md') && !f.startsWith(docsDir) && !ROOT_MD_ALLOWED.has(relative(root, f))) {
      errors.push(`.md outside docs/: ${relative(root, f)}`);
    }
  }

  const linkRe = /\]\(([^)\s#]+)(#[^)]*)?\)/g;
  for (const f of files.filter((x) => x.startsWith(docsDir) && x.endsWith('.md'))) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(linkRe)) {
      const target = m[1];
      if (/^[a-z]+:/i.test(target)) continue; // external link
      if (!existsSync(resolve(dirname(f), target))) {
        errors.push(`broken link in ${relative(root, f)} -> ${target}`);
      }
    }
  }
  return errors;
}

// Patterns are assembled from parts so this file does not contain them literally.
const W = (...p) => p.join('');
const FILE_PATTERNS = [
  new RegExp(W('cla', 'ude') + '(?!\\.md)', 'i'), // the root pointer file name is allowed
  new RegExp(W('anth', 'ropic'), 'i'),
  new RegExp(W('chat', 'gpt'), 'i'),
  new RegExp(W('open', 'ai'), 'i'),
  new RegExp(W('cop', 'ilot'), 'i'),
  new RegExp(W('co-author', 'ed-by'), 'i'),
  new RegExp(W('generated ', '(with|by)'), 'i'),
];
const COMMIT_PATTERNS = [...FILE_PATTERNS, new RegExp(W('\\bA', 'I\\b'))];
// Third-party files kept verbatim, and the two beginner guides that must name the chat tool.
const EXEMPT = [
  join('docs', 'skills') + sep,
  'package-lock.json',
  join('docs', 'README.md'),
  join('docs', '00-start', 'START-PROMPT.md'),
];

function checkWording() {
  const errors = [];
  for (const f of trackedFiles()) {
    const rel = relative(root, f);
    if (EXEMPT.some((e) => rel.startsWith(e) || rel === e)) continue;
    let text;
    try { text = readFileSync(f, 'utf8'); } catch { continue; }
    if (text.includes('\u0000')) continue; // binary
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      if (FILE_PATTERNS.some((re) => re.test(line))) errors.push(`${rel}:${i + 1}`);
    });
  }
  try {
    const log = execSync('git log -n 50 --format=%H%x09%B%x1e', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    for (const entry of log.split('\x1e')) {
      const [hash, body = ''] = entry.trim().split('\t');
      if (hash && COMMIT_PATTERNS.some((re) => re.test(body))) errors.push(`commit ${hash.slice(0, 8)}`);
    }
  } catch { /* not a git repo yet */ }
  return errors;
}

// ---- step list -------------------------------------------------------------

const steps = [
  { name: 'docs structure', quick: true, run: checkDocs },
  { name: 'forbidden wording', quick: true, run: checkWording },
  { name: 'lint', quick: true, script: 'lint' },
  {
    name: 'types', quick: true,
    cmd: existsSync(join(root, 'tsconfig.app.json')) ? ['npx', 'tsc', '--noEmit', '-p', 'tsconfig.app.json'] : null,
  },
  { name: 'unit tests', quick: true, script: 'test', args: ['--', '--watch=false'] },
  { name: 'build', quick: false, script: 'build' },
  { name: 'e2e', quick: false, script: 'e2e' },
];

function runCmd(cmd, args) {
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit', shell: isWin });
  return r.status === 0;
}

const results = [];
for (const step of steps) {
  if (quick && !step.quick) { results.push([step.name, 'SKIP', '--quick']); continue; }
  process.stdout.write(`\n=== ${step.name} ===\n`);
  const t0 = Date.now();

  if (step.run) {
    const errors = step.run();
    errors.forEach((e) => console.log('  x ' + e));
    results.push([step.name, errors.length ? 'FAIL' : 'PASS', `${errors.length} issue(s)`]);
    continue;
  }
  if (step.script) {
    if (!hasScript(step.script)) { results.push([step.name, 'SKIP', `no npm script "${step.script}"`]); continue; }
    const ok = runCmd('npm', ['run', step.script, ...(step.args ?? [])]);
    results.push([step.name, ok ? 'PASS' : 'FAIL', `${((Date.now() - t0) / 1000).toFixed(1)}s`]);
    continue;
  }
  if (!step.cmd) { results.push([step.name, 'SKIP', 'not configured']); continue; }
  const ok = runCmd(step.cmd[0], step.cmd.slice(1));
  results.push([step.name, ok ? 'PASS' : 'FAIL', `${((Date.now() - t0) / 1000).toFixed(1)}s`]);
}

console.log('\n=== summary ===');
for (const [name, status, note] of results) {
  console.log(`${status.padEnd(5)} ${name.padEnd(18)} ${note}`);
}
const failed = results.some(([, s]) => s === 'FAIL');
console.log(failed ? '\nFAILED' : '\nALL GOOD');
process.exit(failed ? 1 : 0);
