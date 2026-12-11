#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');

function parseArgs(argv) {
  let source = 'F:\\Music\\suta-lrc';
  let clean = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--source' && argv[i + 1]) {
      source = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--clean') {
      clean = true;
    }
  }
  return { source: path.resolve(source), clean };
}

function normalizeLanguagePairDir(name) {
  const match = /^([a-z]{2,3})2([a-zA-Z0-9-]+)$/.exec(name);
  if (!match) {
    return null;
  }
  return `${match[1]}-to-${match[2]}`;
}

async function copyMatchingFiles(srcDir, destDir, ext) {
  if (!existsSync(srcDir)) {
    return 0;
  }
  await mkdir(destDir, { recursive: true });
  const entries = (await readdir(srcDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(ext))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  for (const entry of entries) {
    await copyFile(path.join(srcDir, entry.name), path.join(destDir, entry.name));
  }
  return entries.length;
}

async function main() {
  const { source, clean } = parseArgs(process.argv.slice(2));
  if (!existsSync(source)) {
    throw new Error(`Source directory does not exist: ${source}`);
  }

  if (clean && existsSync(CATALOG_DIR)) {
    await rm(CATALOG_DIR, { recursive: true, force: true });
  }
  await mkdir(CATALOG_DIR, { recursive: true });

  const sourceDirs = (await readdir(source, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  let totalSuta = 0;
  let totalLrc = 0;

  for (const dirEntry of sourceDirs) {
    const normalized = normalizeLanguagePairDir(dirEntry.name);
    if (!normalized) {
      console.warn(`! Skipping unrecognized folder name: ${dirEntry.name}`);
      continue;
    }
    const srcPairDir = path.join(source, dirEntry.name);
    const srcSutaDir = existsSync(path.join(srcPairDir, 'suta')) ? path.join(srcPairDir, 'suta') : srcPairDir;
    const srcLrcDir = existsSync(path.join(srcPairDir, 'lrc')) ? path.join(srcPairDir, 'lrc') : srcPairDir;

    const destPairDir = path.join(CATALOG_DIR, normalized);
    const destSutaDir = path.join(destPairDir, 'suta');
    const destLrcDir = path.join(destPairDir, 'lrc');

    const sutaCount = await copyMatchingFiles(srcSutaDir, destSutaDir, '.suta');
    const lrcCount = await copyMatchingFiles(srcLrcDir, destLrcDir, '.lrc');

    totalSuta += sutaCount;
    totalLrc += lrcCount;
    console.log(`✓ ${dirEntry.name.padEnd(9)} -> ${normalized.padEnd(12)} | suta=${String(sutaCount).padStart(4)} | lrc=${String(lrcCount).padStart(4)}`);
  }

  console.log(`\nDone: imported ${totalSuta} .suta and ${totalLrc} .lrc files into ${CATALOG_DIR}`);
}

await main().catch((err) => {
  console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
