#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TextDecoder } from 'node:util';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');

const MAX_SUTA_BYTES = 6 * 1024 * 1024;
const MAX_LRC_BYTES = 4 * 1024 * 1024;
const PAIR_NAME_RE = /^[a-z]{2,3}-to-[a-zA-Z0-9-]+$/;
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true });

function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

async function readBoundedUtf8(filePath, maxBytes) {
  const st = await lstat(filePath);
  if (st.isSymbolicLink()) {
    throw new Error('Symbolic links are not allowed');
  }
  if (!st.isFile()) {
    throw new Error('Not a regular file');
  }
  if (st.size === 0) {
    throw new Error('File is empty');
  }
  if (st.size > maxBytes) {
    throw new Error(`File exceeds max size (${st.size} > ${maxBytes} bytes)`);
  }
  const buf = await readFile(filePath);
  return UTF8_DECODER.decode(buf);
}

async function validatePair(pairName) {
  const pairDir = path.join(CATALOG_DIR, pairName);
  const subEntries = (await readdir(pairDir, { withFileTypes: true })).sort((a, b) => cmp(a.name, b.name));
  const errors = [];

  for (const sub of subEntries) {
    if (!sub.isDirectory() || (sub.name !== 'suta' && sub.name !== 'lrc')) {
      errors.push(`${pairName}/${sub.name}: unexpected entry (only suta/ and lrc/ allowed)`);
    }
  }

  const sutaDir = path.join(pairDir, 'suta');
  const lrcDir = path.join(pairDir, 'lrc');
  if (!existsSync(sutaDir) || !existsSync(lrcDir)) {
    errors.push(`${pairName}: must contain both suta/ and lrc/ subdirectories`);
    return { pairName, sutaCount: 0, lrcCount: 0, errors };
  }

  const sutaEntries = (await readdir(sutaDir, { withFileTypes: true })).sort((a, b) => cmp(a.name, b.name));
  const lrcEntries = (await readdir(lrcDir, { withFileTypes: true })).sort((a, b) => cmp(a.name, b.name));

  const sutaStems = new Set();
  const lrcStems = new Set();

  for (const entry of sutaEntries) {
    if (!entry.isFile() || !entry.name.endsWith('.suta')) {
      errors.push(`${pairName}/suta/${entry.name}: invalid entry or extension`);
      continue;
    }
    const stem = entry.name.slice(0, -5);
    sutaStems.add(stem);
    const fullPath = path.join(sutaDir, entry.name);
    try {
      const text = await readBoundedUtf8(fullPath, MAX_SUTA_BYTES);
      const parsed = JSON.parse(text);
      if (parsed?.schema !== 'sakurauta.lyric-study-bundle') {
        errors.push(`${pairName}/suta/${entry.name}: invalid schema (${parsed?.schema})`);
      }
      if (parsed?.formatVersion !== 1) {
        errors.push(`${pairName}/suta/${entry.name}: invalid formatVersion (${parsed?.formatVersion})`);
      }
      if (!Array.isArray(parsed?.lrc) || parsed.lrc.length === 0) {
        errors.push(`${pairName}/suta/${entry.name}: missing or empty lrc array`);
      }
      if (parsed?.grammar?.schemaVersion !== 4) {
        errors.push(`${pairName}/suta/${entry.name}: expected grammar.schemaVersion === 4`);
      }
      if (!Array.isArray(parsed?.grammar?.blocks) || parsed.grammar.blocks.length === 0) {
        errors.push(`${pairName}/suta/${entry.name}: missing or empty grammar.blocks`);
      }
    } catch (err) {
      errors.push(`${pairName}/suta/${entry.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  for (const entry of lrcEntries) {
    if (!entry.isFile() || !entry.name.endsWith('.lrc')) {
      errors.push(`${pairName}/lrc/${entry.name}: invalid entry or extension`);
      continue;
    }
    const stem = entry.name.slice(0, -4);
    lrcStems.add(stem);
    const fullPath = path.join(lrcDir, entry.name);
    try {
      await readBoundedUtf8(fullPath, MAX_LRC_BYTES);
    } catch (err) {
      errors.push(`${pairName}/lrc/${entry.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  for (const stem of sutaStems) {
    if (!lrcStems.has(stem)) {
      errors.push(`${pairName}: missing matching .lrc for ${stem}.suta`);
    }
  }
  for (const stem of lrcStems) {
    if (!sutaStems.has(stem)) {
      errors.push(`${pairName}: missing matching .suta for ${stem}.lrc`);
    }
  }

  return { pairName, sutaCount: sutaStems.size, lrcCount: lrcStems.size, errors };
}

async function main() {
  if (!existsSync(CATALOG_DIR)) {
    throw new Error(`Missing catalog directory: ${CATALOG_DIR}`);
  }

  const entries = (await readdir(CATALOG_DIR, { withFileTypes: true })).sort((a, b) => cmp(a.name, b.name));
  const pairDirs = [];
  const allErrors = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || !PAIR_NAME_RE.test(entry.name)) {
      allErrors.push(`catalog/${entry.name}: invalid top-level entry (expected <src>-to-<target> directory)`);
      continue;
    }
    pairDirs.push(entry.name);
  }

  let totalSuta = 0;
  let totalLrc = 0;

  for (const pairName of pairDirs) {
    const res = await validatePair(pairName);
    totalSuta += res.sutaCount;
    totalLrc += res.lrcCount;
    allErrors.push(...res.errors);
    const status = res.errors.length === 0 ? '✓' : '✗';
    console.log(`${status} ${pairName.padEnd(12)} | suta=${String(res.sutaCount).padStart(4)} | lrc=${String(res.lrcCount).padStart(4)} | errors=${res.errors.length}`);
  }

  console.log(`\nTotal: ${pairDirs.length} language pairs, ${totalSuta} .suta, ${totalLrc} .lrc, ${allErrors.length} errors`);
  if (allErrors.length > 0) {
    console.error('\nValidation errors:');
    for (const err of allErrors.slice(0, 50)) {
      console.error(`  - ${err}`);
    }
    if (allErrors.length > 50) {
      console.error(`  ... and ${allErrors.length - 50} more`);
    }
    process.exitCode = 1;
  }
}

await main().catch((err) => {
  console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
