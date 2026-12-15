export type UiLang = 'zh' | 'en';
export type ThemeMode = 'light' | 'dark';
export type AudioSourceFilter = 'all' | 'netease' | 'youtube' | 'both';
export type SortOrder = 'artist' | 'title' | 'blocks' | 'variants';

export interface LangGroupStat {
  code: string;
  labelZh: string;
  labelEn: string;
  songs: number;
  pairs: number;
}

export interface LanguagePairStat {
  id: string;
  source: string;
  target: string;
  labelZh: string;
  labelEn: string;
  count: number;
}

export interface CatalogStats {
  uniqueSongs: number;
  languagePairCount: number;
  sourceLangCount: number;
  totalSuta: number;
  totalLrc: number;
  starterPackSongs: number;
  sourceLangs: LangGroupStat[];
  targetLangs: LangGroupStat[];
  languagePairs: LanguagePairStat[];
}

export interface StarterPack {
  id: string;
  fileName: string;
  href: string;
  count: number;
  bytes: number;
}

export interface ArchiveFileInfo {
  fileName: string;
  href: string;
  bytes: number;
}

export interface FullPack {
  id: string;
  source: string;
  target: string;
  labelZh: string;
  labelEn: string;
  count: number;
  suta: ArchiveFileInfo;
  lrc: ArchiveFileInfo;
}

export interface SongVariant {
  source: string;
  target: string;
  blocks: number;
  lines: number;
  sutaBytes: number;
  lrcBytes: number;
  sources: Array<'netease' | 'youtube'>;
}

export interface SongItem {
  id: string;
  artist: string;
  title: string;
  sourceLangs: string[];
  sources: Array<'netease' | 'youtube'>;
  variants: Record<string, SongVariant>;
}

export interface CatalogData {
  version: number;
  generatedAt: string;
  stats: CatalogStats;
  starterPacks: StarterPack[];
  fullPacks: FullPack[];
  songs: SongItem[];
}

export interface GrammarMeaningPart {
  meaningUnitOccurrenceId?: string;
}

export interface GrammarBlock {
  blockId?: string;
  lineIds?: string[];
  meaning?: {
    parts?: GrammarMeaningPart[];
  };
}

export interface GrammarMeaningUnit {
  text?: string;
  occurrences?: Array<{ occurrenceId?: string }>;
}

export interface GrammarPhrase {
  surface?: string;
  gloss?: string;
  explanation?: string;
  occurrences?: Array<{ blockId?: string }>;
}

export interface SutaBundle {
  schema?: string;
  formatVersion?: number;
  audioSources?: {
    netease?: string[];
    youtube?: string[];
  };
  lrc?: string[];
  grammar?: {
    schemaVersion?: number;
    blocks?: GrammarBlock[];
    meaningUnits?: GrammarMeaningUnit[];
    phrases?: GrammarPhrase[];
  };
}

export interface ParsedLrcGroup {
  time: string;
  lines: string[];
}
