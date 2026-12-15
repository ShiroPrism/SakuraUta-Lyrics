#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');
const OUTPUT_PATH = path.join(REPO_ROOT, 'site', 'data', 'catalog.json');
const STATS_OUTPUT_PATH = path.join(REPO_ROOT, 'site', 'data', 'stats.json');

const LANG_META = {
  ja: { sourceZh: '日语', targetZh: '日文', shortZh: '日', en: 'Japanese', shortEn: 'JA', sourcePriority: 0, targetPriority: 2 },
  en: { sourceZh: '英语', targetZh: '英文', shortZh: '英', en: 'English', shortEn: 'EN', sourcePriority: 1, targetPriority: 1 },
  ko: { sourceZh: '韩语', targetZh: '韩文', shortZh: '韩', en: 'Korean', shortEn: 'KO', sourcePriority: 2, targetPriority: 3 },
  zh: { sourceZh: '中文', targetZh: '中文', shortZh: '中', en: 'Chinese', shortEn: 'ZH', sourcePriority: 3, targetPriority: 4 },
  'zh-CN': { sourceZh: '简体中文', targetZh: '简体中文', shortZh: '简中', en: 'Simplified Chinese', shortEn: 'zh-CN', sourcePriority: 4, targetPriority: 0 },
  de: { sourceZh: '德语', targetZh: '德文', shortZh: '德文', en: 'German', shortEn: 'DE', sourcePriority: 10, targetPriority: 10 },
  es: { sourceZh: '西班牙语', targetZh: '西班牙语', shortZh: '西班牙语', en: 'Spanish', shortEn: 'ES', sourcePriority: 11, targetPriority: 11 },
  fr: { sourceZh: '法语', targetZh: '法文', shortZh: '法文', en: 'French', shortEn: 'FR', sourcePriority: 12, targetPriority: 12 },
  id: { sourceZh: '印尼语', targetZh: '印尼语', shortZh: '印尼语', en: 'Indonesian', shortEn: 'ID', sourcePriority: 13, targetPriority: 13 },
  it: { sourceZh: '意大利语', targetZh: '意大利语', shortZh: '意大利语', en: 'Italian', shortEn: 'IT', sourcePriority: 14, targetPriority: 14 },
  pt: { sourceZh: '葡萄牙语', targetZh: '葡萄牙语', shortZh: '葡萄牙语', en: 'Portuguese', shortEn: 'PT', sourcePriority: 15, targetPriority: 15 },
  ru: { sourceZh: '俄语', targetZh: '俄文', shortZh: '俄文', en: 'Russian', shortEn: 'RU', sourcePriority: 16, targetPriority: 16 },
  th: { sourceZh: '泰语', targetZh: '泰语', shortZh: '泰语', en: 'Thai', shortEn: 'TH', sourcePriority: 17, targetPriority: 17 },
  uk: { sourceZh: '乌克兰语', targetZh: '乌克兰语', shortZh: '乌克兰语', en: 'Ukrainian', shortEn: 'UK', sourcePriority: 18, targetPriority: 18 },
  vi: { sourceZh: '越南语', targetZh: '越南语', shortZh: '越南语', en: 'Vietnamese', shortEn: 'VI', sourcePriority: 19, targetPriority: 19 }
};

function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function getLangMeta(code) {
  return LANG_META[code] || {
    sourceZh: code,
    targetZh: code,
    shortZh: code,
    en: code,
    shortEn: code.toUpperCase(),
    sourcePriority: 99,
    targetPriority: 99
  };
}

function parsePair(pair) {
  const idx = pair.indexOf('-to-');
  if (idx <= 0) {
    return null;
  }
  return {
    source: pair.slice(0, idx),
    target: pair.slice(idx + 4)
  };
}

function splitArtistTitle(stem) {
  const idx = stem.indexOf(' - ');
  if (idx > 0) {
    return { artist: stem.slice(0, idx), title: stem.slice(idx + 3) };
  }
  return { artist: '', title: stem };
}

function comparePairs(a, b) {
  const pa = parsePair(a);
  const pb = parsePair(b);
  if (!pa || !pb) return cmp(a, b);
  const sa = getLangMeta(pa.source);
  const sb = getLangMeta(pb.source);
  if (sa.sourcePriority !== sb.sourcePriority) {
    return sa.sourcePriority - sb.sourcePriority;
  }
  const ta = getLangMeta(pa.target);
  const tb = getLangMeta(pb.target);
  if (ta.targetPriority !== tb.targetPriority) {
    return ta.targetPriority - tb.targetPriority;
  }
  return cmp(a, b);
}

function buildPairLabels(source, target) {
  const srcMeta = getLangMeta(source);
  const tgtMeta = getLangMeta(target);
  const tgtShortZh = target === 'zh-CN' ? '简中' : tgtMeta.targetZh;
  return {
    labelZh: `${srcMeta.shortZh} → ${tgtShortZh}`,
    labelEn: `${srcMeta.shortEn} → ${tgtMeta.shortEn}`
  };
}

async function main() {
  if (!existsSync(CATALOG_DIR)) {
    throw new Error(`Missing catalog directory: ${CATALOG_DIR}`);
  }

  const pairNames = (await readdir(CATALOG_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && parsePair(entry.name) !== null)
    .map((entry) => entry.name)
    .sort(comparePairs);

  const songMap = new Map();
  const pairStats = [];
  const sourceStatsMap = new Map();
  const targetStatsMap = new Map();
  let totalSuta = 0;
  let totalLrc = 0;

  for (const pair of pairNames) {
    const parsedPair = parsePair(pair);
    if (!parsedPair) continue;
    const { source, target } = parsedPair;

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

    if (!sourceStatsMap.has(source)) {
      sourceStatsMap.set(source, { songs: new Set(), pairs: 0 });
    }
    if (!targetStatsMap.has(target)) {
      targetStatsMap.set(target, { songs: new Set(), pairs: 0 });
    }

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
      sources.sort(cmp);

      const blocks = Array.isArray(parsed.grammar?.blocks) ? parsed.grammar.blocks.length : 0;
      const lines = Array.isArray(parsed.lrc) ? parsed.lrc.length : 0;

      let song = songMap.get(stem);
      if (!song) {
        const { artist, title } = splitArtistTitle(stem);
        song = {
          id: stem,
          artist,
          title,
          sourceLangs: [],
          sources: [],
          variants: {}
        };
        songMap.set(stem, song);
      }

      if (!song.sourceLangs.includes(source)) {
        song.sourceLangs.push(source);
        song.sourceLangs.sort((a, b) => getLangMeta(a).sourcePriority - getLangMeta(b).sourcePriority || cmp(a, b));
      }

      for (const src of sources) {
        if (!song.sources.includes(src)) {
          song.sources.push(src);
        }
      }
      song.sources.sort(cmp);

      song.variants[pair] = {
        source,
        target,
        blocks,
        lines,
        sutaBytes: sutaStat.size,
        lrcBytes: lrcStat.size,
        sources
      };

      sourceStatsMap.get(source).songs.add(stem);
      targetStatsMap.get(target).songs.add(stem);

      pairSutaCount += 1;
      pairLrcCount += 1;
    }

    if (pairSutaCount > 0) {
      sourceStatsMap.get(source).pairs += 1;
      targetStatsMap.get(target).pairs += 1;
    }

    totalSuta += pairSutaCount;
    totalLrc += pairLrcCount;
    const { labelZh, labelEn } = buildPairLabels(source, target);
    pairStats.push({
      id: pair,
      source,
      target,
      labelZh,
      labelEn,
      count: pairSutaCount
    });
  }

  const sourceLangs = [...sourceStatsMap.entries()]
    .map(([code, info]) => {
      const meta = getLangMeta(code);
      return {
        code,
        labelZh: meta.sourceZh,
        labelEn: meta.en,
        songs: info.songs.size,
        pairs: info.pairs
      };
    })
    .sort((a, b) => getLangMeta(a.code).sourcePriority - getLangMeta(b.code).sourcePriority || cmp(a.code, b.code));

  const targetLangs = [...targetStatsMap.entries()]
    .map(([code, info]) => {
      const meta = getLangMeta(code);
      return {
        code,
        labelZh: meta.targetZh,
        labelEn: meta.en,
        songs: info.songs.size,
        pairs: info.pairs
      };
    })
    .sort((a, b) => getLangMeta(a.code).targetPriority - getLangMeta(b.code).targetPriority || cmp(a.code, b.code));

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
      // ignore invalid previous json
    }
  }

  const starterPackSongs = existingStarterPacks[0]?.count ?? 25;
  const generatedAt = new Date().toISOString();

  const statsManifest = {
    version: 1,
    generatedAt,
    uniqueSongs: songs.length,
    languagePairCount: pairStats.length,
    sourceLangCount: sourceLangs.length,
    totalSuta,
    totalLrc,
    starterPackSongs,
    sourceLangs,
    languagePairs: pairStats
  };

  const catalog = {
    version: 2,
    generatedAt,
    stats: {
      uniqueSongs: songs.length,
      languagePairCount: pairStats.length,
      sourceLangCount: sourceLangs.length,
      totalSuta,
      totalLrc,
      starterPackSongs,
      sourceLangs,
      targetLangs,
      languagePairs: pairStats
    },
    starterPacks: existingStarterPacks,
    fullPacks: existingFullPacks,
    songs
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await Promise.all([
    writeFile(OUTPUT_PATH, `${JSON.stringify(catalog)}\n`, 'utf8'),
    writeFile(STATS_OUTPUT_PATH, `${JSON.stringify(statsManifest, null, 2)}\n`, 'utf8')
  ]);

  const [outStat, manifestStat] = await Promise.all([stat(OUTPUT_PATH), stat(STATS_OUTPUT_PATH)]);
  console.log(
    `✓ Built ${OUTPUT_PATH} (${songs.length} unique songs, ${pairStats.length} pairs, ${totalSuta} .suta, ${totalLrc} .lrc, ${(outStat.size / 1024).toFixed(1)} KB)`
  );
  console.log(`✓ Built ${STATS_OUTPUT_PATH} (${(manifestStat.size / 1024).toFixed(2)} KB)`);
}

await main().catch((err) => {
  console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
