import type { ParsedLrcGroup } from '../types/catalog';

const TIME_LINE_RE = /^(\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\])\s*(.*)$/;
const LRC_TIME_PARSE_RE = /^\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]\s*(.*)$/;
const TITLE_LINE_MAX_TIME_MS = 2500;
const TITLE_LINE_SEPARATOR_RE = /^(.+?)(?:\s+-\s+|\s*[－–—]\s*)(.+)$/u;

const CREDIT_LINE_PATTERNS: readonly RegExp[] = [
  /^\s*(?:词|詞|作词|作詞|作曲|曲|编曲|編曲|編词|編詞|混音|录音|錄音|制作人|製作人|歌|唄|演唱|歌手)(?:\s*[/／、・&＆]\s*(?:词|詞|作词|作詞|作曲|曲|编曲|編曲|編词|編詞|混音|录音|錄音|制作人|製作人|歌|唄|演唱|歌手))*\s*[:：\u2236\ufe30]/,
  /^\s*(?:Lyrics?|Music|Arrangement|Arrange|Composed|Composer|Produced|Producer|Singer|Vocal|Vo\.?)(?:\s+(?:Arrangement|Arrange|Production|Director|Editing|Mix))?(?:\s*[/／&＆]\s*(?:Lyrics?|Music|Arrangement|Arrange|Composed|Composer|Produced|Producer|Singer|Vocal|Vo\.?|Guitar|Bass|Drums?|Piano|Strings?|Keyboard|Synth|Chorus|Rap))*\s*(?:by\s*)?[:：\u2236\ufe30]/i,
  /^\s*(?:Lyrics?|Music|Arrangement|Composed|Produced)\s+by\s+\S/i
];

export interface LrcLineEntry {
  lineId: string;
  timeMs: number;
  timeLabel: string;
  text: string;
  translations: string[];
}

function isCreditLine(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  return CREDIT_LINE_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function normalizeTitlePart(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function splitTitleLine(value: string): [string, string] | null {
  const match = value.trim().match(TITLE_LINE_SEPARATOR_RE);
  if (!match?.[1] || !match[2]) return null;
  const left = normalizeTitlePart(match[1]);
  const right = normalizeTitlePart(match[2]);
  return left && right ? [left, right] : null;
}

function buildTitleReferences(songId: string): string[] {
  const basename = songId.split(/[\\/]/).filter(Boolean).at(-1) ?? songId;
  const parts = splitTitleLine(basename) ?? [normalizeTitlePart(basename), ''];
  return parts.filter((part) => Array.from(part).length >= 2);
}

function isTitleArtistHeaderLine(timeMs: number, rawText: string, references: readonly string[]): boolean {
  if (timeMs > TITLE_LINE_MAX_TIME_MS || references.length === 0) return false;
  const parts = splitTitleLine(rawText);
  if (!parts) return false;
  return references.some((ref) => parts.some((part) => part.includes(ref)));
}

function formatTimeMs(timeMs: number): string {
  const totalSec = Math.max(0, Math.floor(timeMs / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Resolve Schema v4 `l_001`..`l_NNN` line IDs from `bundle.lrc` using the same
 * credit-line, title-header, and timestamp-grouping rules as `@okashi/lyric-parser` + `@okashi/core`.
 */
export function buildLrcLineMap(lrcLines: readonly string[], songId: string): Map<string, LrcLineEntry> {
  const parsedLines: Array<{ timeMs: number; rawText: string }> = [];

  for (const rawLine of lrcLines) {
    const match = LRC_TIME_PARSE_RE.exec(rawLine.trim());
    if (!match) continue;

    const min = Number.parseInt(match[1] ?? '0', 10);
    const sec = Number.parseInt(match[2] ?? '0', 10);
    const fracRaw = (match[3] ?? '0').padEnd(3, '0').slice(0, 3);
    const ms = Number.parseInt(fracRaw, 10);
    const timeMs = min * 60_000 + sec * 1000 + ms;
    const rawText = match[4] ?? '';

    if (!rawText.trim() || isCreditLine(rawText)) continue;
    parsedLines.push({ timeMs, rawText });
  }

  const titleRefs = buildTitleReferences(songId);
  const titleCandidates = parsedLines.map((line) =>
    isTitleArtistHeaderLine(line.timeMs, line.rawText, titleRefs)
  );
  const canExcludeTitleLines =
    titleCandidates.some(Boolean) &&
    parsedLines.some((line, idx) => !titleCandidates[idx] && line.rawText.trim().length > 0);

  const filtered = canExcludeTitleLines
    ? parsedLines.filter((_, idx) => !titleCandidates[idx])
    : parsedLines;

  const byTime = new Map<number, { timeMs: number; texts: string[] }>();
  const orderedTimes: number[] = [];

  for (const item of filtered) {
    let bucket = byTime.get(item.timeMs);
    if (!bucket) {
      bucket = { timeMs: item.timeMs, texts: [] };
      byTime.set(item.timeMs, bucket);
      orderedTimes.push(item.timeMs);
    }
    bucket.texts.push(item.rawText);
  }

  const lineMap = new Map<string, LrcLineEntry>();
  orderedTimes.forEach((timeMs, index) => {
    const bucket = byTime.get(timeMs);
    if (!bucket || bucket.texts.length === 0) return;
    const lineId = `l_${String(index + 1).padStart(3, '0')}`;
    lineMap.set(lineId, {
      lineId,
      timeMs,
      timeLabel: formatTimeMs(timeMs),
      text: bucket.texts[0] ?? '',
      translations: bucket.texts.slice(1)
    });
  });

  return lineMap;
}

export function parseLrcGroups(lines: string[]): ParsedLrcGroup[] {
  const groups: ParsedLrcGroup[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const match = TIME_LINE_RE.exec(trimmed);
    if (match) {
      const time = match[1] ?? '';
      const text = (match[2] ?? '').trim();
      const prev = groups[groups.length - 1];
      if (prev && prev.time === time) {
        if (text) prev.lines.push(text);
      } else {
        groups.push({ time, lines: text ? [text] : [] });
      }
    } else {
      groups.push({ time: '', lines: [trimmed] });
    }
  }

  return groups;
}
