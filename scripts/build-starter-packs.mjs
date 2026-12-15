#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');
const CATALOG_JSON_PATH = path.join(REPO_ROOT, 'site', 'data', 'catalog.json');
const STATS_JSON_PATH = path.join(REPO_ROOT, 'site', 'data', 'stats.json');
const PACKS_DIR = path.join(REPO_ROOT, 'site', 'packs');

const PACK_COUNT = 25;
const MAX_PER_ARTIST = 2;
const FULL_PACK_MIN_TRACKS = 10;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Deterministic ZIP builder with Deflate compression and UTF-8 filename flag (bit 11). */
function buildZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  // Fixed DOS timestamp: 2026-12-11 00:00:00
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 11;
  const utf8Flag = 0x0800;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replaceAll('\\', '/'), 'utf8');
    const rawBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const crc = crc32(rawBuf);
    const compressed = zlib.deflateRawSync(rawBuf, { level: 6 });
    const useDeflate = compressed.length < rawBuf.length;
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? compressed : rawBuf;

    const localHeader = Buffer.alloc(30 + nameBuf.length);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(utf8Flag, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);
    nameBuf.copy(localHeader, 30);

    localParts.push(localHeader, payload);

    const centralHeader = Buffer.alloc(46 + nameBuf.length);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(utf8Flag, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    nameBuf.copy(centralHeader, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + payload.length;
  }

  const centralDirSize = centralParts.reduce((sum, b) => sum + b.length, 0);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(entries.length, 8);
  endRecord.writeUInt16LE(entries.length, 10);
  endRecord.writeUInt32LE(centralDirSize, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, endRecord]);
}

function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

const FEATURED_ARTISTS = [
  'ずっと真夜中でいいのに。',
  'ヨルシカ',
  'YOASOBI',
  'LiSA',
  'Aimer',
  '米津玄師',
  '25時、ナイトコードで。',
  'MORE MORE JUMP!',
  'Roselia',
  'MyGO!!!!!',
  '結束バンド',
  'トゲナシトゲアリ',
  '[Alexandros]',
  '13.3g',
  'しぐれうい',
  'MYTH & ROID',
  'Linked Horizon',
  'ワルキューレ',
  'ReoNa',
  '宇多田ヒカル',
  '緑黄色社会',
  'Official髭男dism',
  'Mrs. GREEN APPLE',
  'Vaundy',
  'Ado'
];

function artistRank(artist) {
  const idx = FEATURED_ARTISTS.indexOf(artist);
  return idx >= 0 ? idx : 1000;
}

function selectStarterSongs(songs) {
  const candidates = songs
    .filter((song) => {
      const zh = song.variants['ja-to-zh-CN'];
      const en = song.variants['ja-to-en'];
      return (
        zh &&
        en &&
        zh.sources.includes('netease') &&
        zh.sources.includes('youtube') &&
        en.sources.includes('netease') &&
        en.sources.includes('youtube') &&
        zh.blocks >= 5
      );
    })
    .sort((a, b) => {
      const rankDiff = artistRank(a.artist) - artistRank(b.artist);
      if (rankDiff !== 0) return rankDiff;
      const blockDiff = b.variants['ja-to-zh-CN'].blocks - a.variants['ja-to-zh-CN'].blocks;
      if (blockDiff !== 0) return blockDiff;
      return cmp(a.id, b.id);
    });

  const selected = [];
  const artistCounts = new Map();

  // Pass 1: at most 1 song per artist for maximum diversity
  for (const song of candidates) {
    if (selected.length >= PACK_COUNT) break;
    if ((artistCounts.get(song.artist) || 0) >= 1) continue;
    selected.push(song);
    artistCounts.set(song.artist, 1);
  }

  // Pass 2: fill remaining up to MAX_PER_ARTIST if needed
  for (const song of candidates) {
    if (selected.length >= PACK_COUNT) break;
    const count = artistCounts.get(song.artist) || 0;
    if (count >= MAX_PER_ARTIST || selected.includes(song)) continue;
    selected.push(song);
    artistCounts.set(song.artist, count + 1);
  }

  return selected.sort((a, b) => cmp(a.id, b.id));
}

async function createPack(langPair, fileName, selectedSongs) {
  const entries = [
    {
      name: 'README.txt',
      data: [
        `SakuraUta Starter Pack (${langPair}, ${selectedSongs.length} songs)`,
        '',
        'Usage:',
        '1. Extract this folder anywhere convenient (e.g. D:\\Music\\SakuraUta-Starter).',
        '2. Open SakuraUta -> Settings -> Library, add the extracted folder as a Lyrics Folder.',
        '3. Click "Save and Index". All tracks include NetEase & YouTube external audio sources.',
        '',
        'Included tracks:',
        ...selectedSongs.map((s, i) => `${String(i + 1).padStart(2, '0')}. ${s.id}.suta`)
      ].join('\n')
    }
  ];

  for (const song of selectedSongs) {
    const filePath = path.join(CATALOG_DIR, langPair, 'suta', `${song.id}.suta`);
    entries.push({
      name: `${song.id}.suta`,
      data: await readFile(filePath)
    });
  }

  const zipBuf = buildZip(entries);
  const outPath = path.join(PACKS_DIR, fileName);
  await writeFile(outPath, zipBuf);
  const st = await stat(outPath);
  return {
    id: langPair,
    fileName,
    href: `./packs/${fileName}`,
    count: selectedSongs.length,
    bytes: st.size
  };
}

async function createFullPairArchives(pairId, songsForPair) {
  const sorted = [...songsForPair].sort((a, b) => cmp(a.id, b.id));
  const readme = [
    `SakuraUta Full Lyrics Archive (${pairId}, ${sorted.length} tracks)`,
    '',
    'Add the extracted folder to SakuraUta -> Settings -> Library -> Lyrics Folder and click "Save and Index".'
  ].join('\n');

  const sutaEntries = [{ name: 'README.txt', data: readme }];
  const lrcEntries = [{ name: 'README.txt', data: readme }];

  for (const song of sorted) {
    sutaEntries.push({
      name: `${song.id}.suta`,
      data: await readFile(path.join(CATALOG_DIR, pairId, 'suta', `${song.id}.suta`))
    });
    lrcEntries.push({
      name: `${song.id}.lrc`,
      data: await readFile(path.join(CATALOG_DIR, pairId, 'lrc', `${song.id}.lrc`))
    });
  }

  const sutaFile = `SakuraUta-All-${pairId}-suta.zip`;
  const lrcFile = `SakuraUta-All-${pairId}-lrc.zip`;
  await writeFile(path.join(PACKS_DIR, sutaFile), buildZip(sutaEntries));
  await writeFile(path.join(PACKS_DIR, lrcFile), buildZip(lrcEntries));
  const [sutaStat, lrcStat] = await Promise.all([
    stat(path.join(PACKS_DIR, sutaFile)),
    stat(path.join(PACKS_DIR, lrcFile))
  ]);

  return {
    suta: { fileName: sutaFile, href: `./packs/${sutaFile}`, bytes: sutaStat.size },
    lrc: { fileName: lrcFile, href: `./packs/${lrcFile}`, bytes: lrcStat.size }
  };
}

async function createAllLanguagesArchives(catalog) {
  const readme = [
    `SakuraUta Complete Multi-Language Lyrics Archive (${catalog.stats.totalSuta} bundles across ${catalog.stats.languagePairs.length} language pairs)`,
    '',
    'Each language pair is placed in its own subfolder (<source>-to-<target>/).',
    'Select the language folder(s) you want in SakuraUta -> Settings -> Library -> Lyrics Folder.'
  ].join('\n');

  const sutaEntries = [{ name: 'README.txt', data: readme }];
  const lrcEntries = [{ name: 'README.txt', data: readme }];

  for (const pairMeta of catalog.stats.languagePairs) {
    const pairId = pairMeta.id;
    const songsInPair = catalog.songs
      .filter((song) => Boolean(song.variants[pairId]))
      .sort((a, b) => cmp(a.id, b.id));
    for (const song of songsInPair) {
      sutaEntries.push({
        name: `${pairId}/${song.id}.suta`,
        data: await readFile(path.join(CATALOG_DIR, pairId, 'suta', `${song.id}.suta`))
      });
      lrcEntries.push({
        name: `${pairId}/${song.id}.lrc`,
        data: await readFile(path.join(CATALOG_DIR, pairId, 'lrc', `${song.id}.lrc`))
      });
    }
  }

  const sutaFile = 'SakuraUta-All-Languages-suta.zip';
  const lrcFile = 'SakuraUta-All-Languages-lrc.zip';
  await writeFile(path.join(PACKS_DIR, sutaFile), buildZip(sutaEntries));
  await writeFile(path.join(PACKS_DIR, lrcFile), buildZip(lrcEntries));
  const [sutaStat, lrcStat] = await Promise.all([
    stat(path.join(PACKS_DIR, sutaFile)),
    stat(path.join(PACKS_DIR, lrcFile))
  ]);

  return {
    suta: { fileName: sutaFile, href: `./packs/${sutaFile}`, bytes: sutaStat.size },
    lrc: { fileName: lrcFile, href: `./packs/${lrcFile}`, bytes: lrcStat.size }
  };
}

async function main() {
  if (!existsSync(CATALOG_JSON_PATH)) {
    throw new Error('Run scripts/build-catalog.mjs before build-starter-packs.mjs');
  }
  const catalog = JSON.parse(await readFile(CATALOG_JSON_PATH, 'utf8'));
  const selected = selectStarterSongs(catalog.songs);
  if (selected.length < PACK_COUNT) {
    throw new Error(`Expected ${PACK_COUNT} starter songs, found only ${selected.length}`);
  }

  await mkdir(PACKS_DIR, { recursive: true });
  const zhPack = await createPack('ja-to-zh-CN', 'SakuraUta-Starter-Pack-zh-CN-25.zip', selected);
  const enPack = await createPack('ja-to-en', 'SakuraUta-Starter-Pack-en-25.zip', selected);

  const fullPacks = [];
  for (const pairMeta of catalog.stats.languagePairs) {
    if (pairMeta.count < FULL_PACK_MIN_TRACKS) continue;
    const songsForPair = catalog.songs.filter((song) => Boolean(song.variants[pairMeta.id]));
    if (songsForPair.length === 0) continue;
    const archives = await createFullPairArchives(pairMeta.id, songsForPair);
    fullPacks.push({
      id: pairMeta.id,
      source: pairMeta.source,
      target: pairMeta.target,
      labelZh: pairMeta.labelZh,
      labelEn: pairMeta.labelEn,
      count: songsForPair.length,
      ...archives
    });
    console.log(
      `✓ Built full ${pairMeta.id}: ${archives.suta.fileName} (${(archives.suta.bytes / 1048576).toFixed(2)} MB), ${archives.lrc.fileName} (${(archives.lrc.bytes / 1048576).toFixed(2)} MB)`
    );
  }

  const pairTotalCount = catalog.stats.languagePairs.length;
  const allArchives = await createAllLanguagesArchives(catalog);
  fullPacks.push({
    id: 'all',
    source: 'all',
    target: 'all',
    labelZh: `全部 ${pairTotalCount} 组语种合集`,
    labelEn: `All ${pairTotalCount} Language Pairs`,
    count: catalog.stats.totalSuta,
    ...allArchives
  });
  console.log(
    `✓ Built full all: ${allArchives.suta.fileName} (${(allArchives.suta.bytes / 1048576).toFixed(2)} MB), ${allArchives.lrc.fileName} (${(allArchives.lrc.bytes / 1048576).toFixed(2)} MB)`
  );

  catalog.starterPacks = [zhPack, enPack];
  catalog.fullPacks = fullPacks;
  catalog.stats.starterPackSongs = zhPack.count;
  await writeFile(CATALOG_JSON_PATH, `${JSON.stringify(catalog)}\n`, 'utf8');

  if (existsSync(STATS_JSON_PATH)) {
    const manifest = JSON.parse(await readFile(STATS_JSON_PATH, 'utf8'));
    manifest.starterPackSongs = zhPack.count;
    await writeFile(STATS_JSON_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  }

  console.log(`✓ Built ${zhPack.fileName} (${zhPack.count} tracks, ${(zhPack.bytes / 1024).toFixed(1)} KB)`);
  console.log(`✓ Built ${enPack.fileName} (${enPack.count} tracks, ${(enPack.bytes / 1024).toFixed(1)} KB)`);
}

await main().catch((err) => {
  console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
