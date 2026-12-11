#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');
const OUTPUT_PATH = path.join(REPO_ROOT, 'site', 'data', 'catalog.json');

const PAIR_LABELS = {
  'ja-to-zh-CN': { zh: '日 → 简中', en: 'JA → zh-CN' },
  'ja-to-en': { zh: '日 → 英文', en: 'JA → EN' },
  'ja-to-ko': { zh: '日 → 韩文', en: 'JA → KO' },
  'ja-to-de': { zh: '日 → 德文', en: 'JA → DE' },
  'ja-to-es': { zh: '日 → 西班牙语', en: 'JA → ES' },
  'ja-to-fr': { zh: '日 → 法文', en: 'JA → FR' },
  'ja-to-id': { zh: '日 → 印尼语', en: 'JA → ID' },
  'ja-to-it': { zh: '日 → 意大利语', en: 'JA → IT' },
  'ja-to-pt': { zh: '日 → 葡萄牙语', en: 'JA → PT' },
  'ja-to-ru': { zh: '日 → 俄文', en: 'JA → RU' },
  'ja-to-th': { zh: '日 → 泰语', en: 'JA → TH' },
  'ja-to-uk': { zh: '日 → 乌克兰语', en: 'JA → UK' },
  'ja-to-vi': { zh: '日 → 越南语', en: 'JA → VI' }
};

function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function splitArtistTitle(stem) {
  const idx = stem.indexOf(' - ');
  if (idx > 0) {
    return { artist: stem.slice(0, idx), title: stem.slice(idx + 3) };
  }
  return { artist: '', title: stem };
}

function pairPriority(pair) {
  if (pair === 'ja-to-zh-CN') return 0;
  if (pair === 'ja-to-en') return 1;
  if (pair === 'ja-to-ko') return 2;
  return 10;
}

async function main() {
  if (!existsSync(CATALOG_DIR)) {
    throw new Error(`Missing catalog directory: ${CATALOG_DIR}`);
  }

  const pairNames = (await readdir(CATALOG_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => pairPriority(a) - pairPriority(b) || cmp(a, b));

  const songMap = new Map();
  const pairStats = [];
  let totalSuta = 0;
  let totalLrc = 0;

  for (const pair of pairNames) {
    const sutaDir = path.join(CATALOG_DIR, pair, 'suta');
    const lrcDir = path.join(CATALOG_DIR, pair, 'lrc');
    if (!existsSync(sutaDir) || !existsSync(lrcDir)) {
      continue;
    }

    const sutaFiles = (await readdir(sutaDir, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && entry.name.endsWith('.suta'))
      .map((entry) => entry.name)
      .sort(cmp);

    let pairSutaCount = 0;
    let pairLrcCount = 0;

    for (const fileName of sutaFiles) {
      const stem = fileName.slice(0, -5);
      const sutaPath = path.join(sutaDir, fileName);
      const lrcPath = path.join(lrcDir, `${stem}.lrc`);

      const [sutaStat, lrcStat, raw] = await Promise.all([
        stat(sutaPath),
        stat(lrcPath),
        readFile(sutaPath, 'utf8')
      ]);
      const parsed = JSON.parse(raw);

      const sources = [];
      if (Array.isArray(parsed.audioSources?.netease) && parsed.audioSources.netease.length > 0) {
        sources.push('netease');
      }
      if (Array.isArray(parsed.audioSources?.youtube) && parsed.audioSources.youtube.length > 0) {
        sources.push('youtube');
      }

      const blocks = Array.isArray(parsed.grammar?.blocks) ? parsed.grammar.blocks.length : 0;
      const lines = Array.isArray(parsed.lrc) ? parsed.lrc.length : 0;

      let song = songMap.get(stem);
      if (!song) {
        const { artist, title } = splitArtistTitle(stem);
        song = {
          id: stem,
          artist,
          title,
          sources: [],
          variants: {}
        };
        songMap.set(stem, song);
      }

      for (const src of sources) {
        if (!song.sources.includes(src)) {
          song.sources.push(src);
        }
      }
      song.sources.sort(cmp);

      song.variants[pair] = {
        blocks,
        lines,
        sutaBytes: sutaStat.size,
        lrcBytes: lrcStat.size,
        sources
      };

      pairSutaCount += 1;
      pairLrcCount += 1;
    }

    totalSuta += pairSutaCount;
    totalLrc += pairLrcCount;
    const label = PAIR_LABELS[pair] || { zh: pair, en: pair };
    pairStats.push({
      id: pair,
      labelZh: label.zh,
      labelEn: label.en,
      count: pairSutaCount
    });
  }

  const songs = [...songMap.values()].sort(
    (a, b) => cmp(a.artist, b.artist) || cmp(a.title, b.title) || cmp(a.id, b.id)
  );

  let existingStarterPacks = [];
  let existingFullPacks = [];
  if (existsSync(OUTPUT_PATH)) {
    try {
      const prev = JSON.parse(await readFile(OUTPUT_PATH, 'utf8'));
      if (Array.isArray(prev.starterPacks)) {
        existingStarterPacks = prev.starterPacks;
      }
      if (Array.isArray(prev.fullPacks)) {
        existingFullPacks = prev.fullPacks;
      }
    } catch {
      // ignore
    }
  }

  const catalog = {
    version: 1,
    stats: {
      uniqueSongs: songs.length,
      totalSuta,
      totalLrc,
      languagePairs: pairStats
    },
    starterPacks: existingStarterPacks,
    fullPacks: existingFullPacks,
    songs
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(catalog)}\n`, 'utf8');
  const outStat = await stat(OUTPUT_PATH);
  console.log(
    `✓ Built ${OUTPUT_PATH} (${songs.length} unique songs, ${totalSuta} .suta, ${totalLrc} .lrc, ${(outStat.size / 1024).toFixed(1)} KB)`
  );
}

await main().catch((err) => {
  console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
