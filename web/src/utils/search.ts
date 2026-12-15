import type {
  AudioSourceFilter,
  CatalogData,
  SongItem,
  SongVariant,
  SortOrder,
  UiLang
} from '../types/catalog';

export function normalizeText(value: string): string {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

export function buildAssetUrl(pair: string, kind: 'suta' | 'lrc', songId: string): string {
  const ext = kind === 'suta' ? '.suta' : '.lrc';
  return `./catalog/${encodeURIComponent(pair)}/${kind}/${encodeURIComponent(`${songId}${ext}`)}`;
}

export function variantMatchesLang(
  variant: SongVariant,
  sourceLang: string,
  targetLang: string
): boolean {
  if (sourceLang !== 'all' && variant.source !== sourceLang) return false;
  if (targetLang !== 'all' && variant.target !== targetLang) return false;
  return true;
}

export function variantMatchesAudio(
  variant: SongVariant,
  audioSource: AudioSourceFilter
): boolean {
  if (audioSource === 'all') return true;
  if (audioSource === 'netease') return variant.sources.includes('netease');
  if (audioSource === 'youtube') return variant.sources.includes('youtube');
  return variant.sources.includes('netease') && variant.sources.includes('youtube');
}

export function songMatchesQuery(song: SongItem, terms: string[]): boolean {
  if (terms.length === 0) return true;
  const haystack = normalizeText(`${song.artist} ${song.title}`);
  return terms.every((term) => haystack.includes(term));
}

export function songMatchesFilters(
  song: SongItem,
  terms: string[],
  sourceLang: string,
  targetLang: string,
  audioSource: AudioSourceFilter
): boolean {
  if (!songMatchesQuery(song, terms)) return false;
  return Object.values(song.variants).some(
    (v) => variantMatchesLang(v, sourceLang, targetLang) && variantMatchesAudio(v, audioSource)
  );
}

export function resolveActivePair(
  song: SongItem,
  sourceLang: string,
  targetLang: string,
  overridePair: string | undefined,
  uiLang: UiLang
): string {
  const entries = Object.entries(song.variants);
  if (entries.length === 0) return '';

  const matching = entries
    .filter(([, v]) => variantMatchesLang(v, sourceLang, targetLang))
    .map(([pair]) => pair);

  const pool = matching.length > 0 ? matching : entries.map(([pair]) => pair);

  if (overridePair && pool.includes(overridePair)) {
    return overridePair;
  }

  const preferredTarget = uiLang === 'zh' ? 'zh-CN' : 'en';
  const targetMatch = pool.find((pair) => song.variants[pair]?.target === preferredTarget);
  if (targetMatch) return targetMatch;

  return pool[0] ?? '';
}

export function filterAndSortSongs(
  songs: SongItem[],
  options: {
    query: string;
    sourceLang: string;
    targetLang: string;
    audioSource: AudioSourceFilter;
    sortBy: SortOrder;
    uiLang: UiLang;
    rowPairOverrides: Map<string, string>;
  }
): SongItem[] {
  const q = normalizeText(options.query.trim());
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];

  const filtered = songs.filter((song) =>
    songMatchesFilters(song, terms, options.sourceLang, options.targetLang, options.audioSource)
  );

  filtered.sort((a, b) => {
    if (options.sortBy === 'title') {
      return a.title.localeCompare(b.title) || a.artist.localeCompare(b.artist);
    }
    if (options.sortBy === 'blocks') {
      const pa = resolveActivePair(
        a,
        options.sourceLang,
        options.targetLang,
        options.rowPairOverrides.get(a.id),
        options.uiLang
      );
      const pb = resolveActivePair(
        b,
        options.sourceLang,
        options.targetLang,
        options.rowPairOverrides.get(b.id),
        options.uiLang
      );
      return (
        (b.variants[pb]?.blocks || 0) - (a.variants[pa]?.blocks || 0) || a.id.localeCompare(b.id)
      );
    }
    if (options.sortBy === 'variants') {
      return (
        Object.keys(b.variants).length - Object.keys(a.variants).length ||
        a.artist.localeCompare(b.artist) ||
        a.title.localeCompare(b.title)
      );
    }
    return a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title);
  });

  return filtered;
}

export function computeCrossCounts(
  catalog: CatalogData,
  query: string,
  sourceLang: string,
  targetLang: string,
  audioSource: AudioSourceFilter
): {
  sourceCounts: Record<string, number>;
  sourceAllCount: number;
  targetCounts: Record<string, number>;
  targetAllCount: number;
} {
  const q = normalizeText(query.trim());
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];

  const sourceCounts: Record<string, number> = {};
  for (const s of catalog.stats.sourceLangs) {
    sourceCounts[s.code] = 0;
  }
  const targetCounts: Record<string, number> = {};
  for (const t of catalog.stats.targetLangs) {
    targetCounts[t.code] = 0;
  }

  let sourceAllCount = 0;
  let targetAllCount = 0;

  for (const song of catalog.songs) {
    if (!songMatchesQuery(song, terms)) continue;

    const variants = Object.values(song.variants);

    // Source counts hold targetLang & audioSource fixed
    const matchingForSource = variants.filter(
      (v) => variantMatchesLang(v, 'all', targetLang) && variantMatchesAudio(v, audioSource)
    );
    if (matchingForSource.length > 0) {
      sourceAllCount += 1;
      const seenSrc = new Set<string>();
      for (const v of matchingForSource) {
        if (!seenSrc.has(v.source)) {
          seenSrc.add(v.source);
          sourceCounts[v.source] = (sourceCounts[v.source] || 0) + 1;
        }
      }
    }

    // Target counts hold sourceLang & audioSource fixed
    const matchingForTarget = variants.filter(
      (v) => variantMatchesLang(v, sourceLang, 'all') && variantMatchesAudio(v, audioSource)
    );
    if (matchingForTarget.length > 0) {
      targetAllCount += 1;
      const seenTgt = new Set<string>();
      for (const v of matchingForTarget) {
        if (!seenTgt.has(v.target)) {
          seenTgt.add(v.target);
          targetCounts[v.target] = (targetCounts[v.target] || 0) + 1;
        }
      }
    }
  }

  return { sourceCounts, sourceAllCount, targetCounts, targetAllCount };
}
