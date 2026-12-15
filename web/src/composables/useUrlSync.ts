import type { AudioSourceFilter, SortOrder } from '../types/catalog';

export interface UrlFilterState {
  query: string;
  sourceLang: string;
  targetLang: string;
  audioSource: AudioSourceFilter;
  sortBy: SortOrder;
}

const VALID_AUDIO = new Set<AudioSourceFilter>(['all', 'netease', 'youtube', 'both']);
const VALID_SORT = new Set<SortOrder>(['artist', 'title', 'blocks', 'variants']);

export function readFiltersFromUrl(): UrlFilterState {
  if (typeof window === 'undefined') {
    return { query: '', sourceLang: 'all', targetLang: 'all', audioSource: 'all', sortBy: 'artist' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawAudio = (params.get('audio') || 'all') as AudioSourceFilter;
  const rawSort = (params.get('sort') || 'artist') as SortOrder;

  return {
    query: params.get('q') || '',
    sourceLang: params.get('src') || 'all',
    targetLang: params.get('dst') || 'all',
    audioSource: VALID_AUDIO.has(rawAudio) ? rawAudio : 'all',
    sortBy: VALID_SORT.has(rawSort) ? rawSort : 'artist'
  };
}

export function writeFiltersToUrl(state: UrlFilterState): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  if (state.query.trim()) params.set('q', state.query.trim());
  if (state.sourceLang !== 'all') params.set('src', state.sourceLang);
  if (state.targetLang !== 'all') params.set('dst', state.targetLang);
  if (state.audioSource !== 'all') params.set('audio', state.audioSource);
  if (state.sortBy !== 'artist') params.set('sort', state.sortBy);

  const search = params.toString();
  const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
}
