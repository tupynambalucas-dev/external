#!/usr/bin/env node

/**
 * Deterministic External Reference Catalog Auditor & Lock Snapshot Generator
 * Repository: tupynambalucas-dev/external
 *
 * Usage:
 *   node ./scripts/audit-external.mjs --check
 *   node ./scripts/audit-external.mjs --write-lock
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function run(cmd, args, cwd = ROOT) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function parseTopLevelMapKeys(yamlText, sectionName) {
  const lines = yamlText.split(/\r?\n/);
  const keys = [];
  let inSection = false;
  for (const line of lines) {
    if (!inSection) {
      if (new RegExp(`^${sectionName}:\\s*$`).test(line)) {
        inSection = true;
      }
      continue;
    }
    if (/^[a-zA-Z0-9_-]+:\s*/.test(line)) {
      break;
    }
    const m = line.match(/^  ([a-zA-Z0-9_-]+):\s*$/);
    if (m) keys.push(m[1]);
  }
  return keys;
}

function parseCatalogEntries(yamlText) {
  const lines = yamlText.split(/\r?\n/);
  const entries = {};
  let inEntries = false;
  let current = null;
  for (const line of lines) {
    if (!inEntries) {
      if (/^entries:\s*$/.test(line)) inEntries = true;
      continue;
    }
    if (/^[a-zA-Z0-9_-]+:\s*/.test(line)) break;
    const entryMatch = line.match(/^  ([a-zA-Z0-9_-]+):\s*$/);
    if (entryMatch) {
      current = entryMatch[1];
      entries[current] = {};
      continue;
    }
    if (!current) continue;
    const fieldMatch = line.match(/^    ([a-zA-Z0-9_-]+):\s*(.+)$/);
    if (fieldMatch) {
      entries[current][fieldMatch[1]] = fieldMatch[2].trim().replace(/^["']|["']$/g, '');
    }
  }
  return entries;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const writeLock = args.has('--write-lock');

  const maniPath = path.join(ROOT, 'mani.yaml');
  const catalogPath = path.join(ROOT, 'catalog.yaml');
  const lockPath = path.join(ROOT, 'external.lock.json');

  const errors = [];

  if (!fs.existsSync(maniPath)) errors.push('Missing mani.yaml');
  if (!fs.existsSync(catalogPath)) errors.push('Missing catalog.yaml');

  if (errors.length > 0) {
    for (const e of errors) console.error(`[FAIL] ${e}`);
    process.exit(1);
  }

  const maniText = fs.readFileSync(maniPath, 'utf8');
  const catalogText = fs.readFileSync(catalogPath, 'utf8');

  if (!/^\s*sync_gitignore:\s*false\s*$/m.test(maniText)) {
    errors.push('mani.yaml must declare sync_gitignore: false');
  }

  try {
    run('mani', ['check']);
  } catch (err) {
    errors.push(`mani check failed: ${err.stderr || err.message}`);
  }

  if (fs.existsSync(path.join(ROOT, '.git'))) {
    try {
      const stage = run('git', ['ls-files', '--stage']);
      if (/^160000 /m.test(stage)) {
        errors.push('Forbidden 160000 gitlink detected in external repository.');
      }
    } catch {
      // Initial unborn repo before first commit
    }
  }

  const maniProjects = parseTopLevelMapKeys(maniText, 'projects');
  const catalogEntries = parseCatalogEntries(catalogText);
  const catalogKeys = Object.keys(catalogEntries);

  for (const p of maniProjects) {
    if (!catalogEntries[p]) {
      errors.push(`Project '${p}' in mani.yaml is missing from catalog.yaml`);
    }
  }
  for (const c of catalogKeys) {
    if (!maniProjects.includes(c)) {
      errors.push(`Entry '${c}' in catalog.yaml is missing from mani.yaml`);
    }
  }

  const lockEntries = {};
  let clonedCount = 0;

  for (const key of catalogKeys) {
    const entry = catalogEntries[key];
    for (const req of ['path', 'url', 'license', 'tracking', 'purpose']) {
      if (!entry[req]) {
        errors.push(`catalog.yaml entry '${key}' is missing required field '${req}'`);
      }
    }
    const repoDir = path.join(ROOT, entry.path);
    if (fs.existsSync(path.join(repoDir, '.git'))) {
      clonedCount += 1;
      let pushUrl = '';
      try {
        pushUrl = run('git', ['remote', 'get-url', '--push', 'origin'], repoDir);
      } catch {
        pushUrl = '';
      }
      if (pushUrl !== 'DISABLED') {
        errors.push(`Cloned mirror '${key}' (${entry.path}) does not enforce pushurl=DISABLED (got '${pushUrl}'). Run: mani run setup`);
      }

      if (writeLock) {
        const sha = run('git', ['rev-parse', 'HEAD'], repoDir);
        const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'], repoDir);
        const commitDate = run('git', ['log', '-1', '--format=%cs'], repoDir);
        const record = {
          path: entry.path,
          url: entry.url,
          license: entry.license,
          branch,
          commit: sha,
          commit_date: commitDate,
        };
        if (entry.worktree_path) {
          const wtDir = path.join(ROOT, entry.worktree_path);
          if (fs.existsSync(path.join(wtDir, '.git'))) {
            record.worktree = {
              path: entry.worktree_path,
              ref: entry.pinned_ref || path.basename(entry.worktree_path),
              commit: run('git', ['rev-parse', 'HEAD'], wtDir),
              commit_date: run('git', ['log', '-1', '--format=%cs'], wtDir),
            };
          }
        }
        lockEntries[key] = record;
      }
    }
  }

  if (errors.length > 0) {
    console.error(`[FAIL] External catalog audit failed (${errors.length} issue(s)):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  if (writeLock) {
    const lockObj = {
      schema_version: 1,
      generated_at: new Date().toISOString(),
      entries: lockEntries,
    };
    fs.writeFileSync(lockPath, JSON.stringify(lockObj, null, 2) + '\n', 'utf8');
    console.log(`[OK] Wrote ${path.basename(lockPath)} (${Object.keys(lockEntries).length} cloned mirror(s) recorded).`);
  }

  console.log(
    `[OK] External catalog audit passed (${maniProjects.length} projects in parity, ${clonedCount} cloned mirror(s) verified read-only, zero 160000 gitlinks).`
  );
}

main();
