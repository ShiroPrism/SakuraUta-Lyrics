<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { Package } from 'lucide-vue-next';
import BatchDownloadBar from './components/BatchDownloadBar.vue';
import DownloadCenterModal from './components/DownloadCenterModal.vue';
import FilterWorkspace from './components/FilterWorkspace.vue';
import PreviewDrawer from './components/PreviewDrawer.vue';
import SongList from './components/SongList.vue';
import TopNavbar from './components/TopNavbar.vue';
import { readFiltersFromUrl, writeFiltersToUrl } from './composables/useUrlSync';
import type {
  AudioSourceFilter,
  CatalogData,
  LanguagePairStat,
  SongItem,
  SortOrder,
  SutaBundle,
  ThemeMode,
  UiLang
} from './types/catalog';
import { getMsg } from './utils/i18n';
import {
  buildAssetUrl,
  computeCrossCounts,
  filterAndSortSongs,
  resolveActivePair
} from './utils/search';
import { downloadFilesAsZip } from './utils/zip';

const PAGE_SIZE = 60;

function detectInitialLang(): UiLang {
  if (typeof window === 'undefined') return 'zh';
  const saved = window.localStorage.getItem('sakurauta-lyrics-ui-lang');
  if (saved === 'zh' || saved === 'en') return saved;
  return navigator.language.startsWith('zh') ? 'zh' : 'en';
}

function detectInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('sakurauta-lyrics-theme');
  return saved === 'dark' ? 'dark' : 'light';
}

const uiLang = ref<UiLang>(detectInitialLang());
const theme = ref<ThemeMode>(detectInitialTheme());
const catalog = ref<CatalogData | null>(null);
const loadError = ref('');

const initialFilters = readFiltersFromUrl();
const query = ref(initialFilters.query);
const sourceLang = ref(initialFilters.sourceLang);
const targetLang = ref(initialFilters.targetLang);
const audioSource = ref<AudioSourceFilter>(initialFilters.audioSource);
const sortBy = ref<SortOrder>(initialFilters.sortBy);
const limit = ref(PAGE_SIZE);

const selectedIds = reactive(new Set<string>());
const rowPairOverrides = reactive(new Map<string, string>());
const bundleCache = reactive(new Map<string, SutaBundle>());

const packsModalOpen = ref(false);
const previewOpen = ref(false);
const previewSong = ref<SongItem | null>(null);
const previewPair = ref('');

const packing = ref(false);
const batchStatus = ref('');

const filterWorkspaceRef = ref<InstanceType<typeof FilterWorkspace> | null>(null);
const m = computed(() => getMsg(uiLang.value));

watch(
  [uiLang, theme],
  ([lang, mode]) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
      document.documentElement.setAttribute('data-theme', mode);
      document.documentElement.style.colorScheme = mode;
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('sakurauta-lyrics-ui-lang', lang);
      window.localStorage.setItem('sakurauta-lyrics-theme', mode);
    }
  },
  { immediate: true }
);

watch([query, sourceLang, targetLang, audioSource, sortBy], ([q, src, dst, audio, sort]) => {
  limit.value = PAGE_SIZE;
  writeFiltersToUrl({ query: q, sourceLang: src, targetLang: dst, audioSource: audio, sortBy: sort });
});

const pairMetaMap = computed<Record<string, LanguagePairStat>>(() => {
  const map: Record<string, LanguagePairStat> = {};
  for (const p of catalog.value?.stats.languagePairs ?? []) {
    map[p.id] = p;
  }
  return map;
});

const filteredSongs = computed<SongItem[]>(() => {
  if (!catalog.value) return [];
  return filterAndSortSongs(catalog.value.songs, {
    query: query.value,
    sourceLang: sourceLang.value,
    targetLang: targetLang.value,
    audioSource: audioSource.value,
    sortBy: sortBy.value,
    uiLang: uiLang.value,
    rowPairOverrides
  });
});

const visibleSongs = computed(() => filteredSongs.value.slice(0, limit.value));

const crossCounts = computed(() => {
  if (!catalog.value) {
    return { sourceCounts: {}, sourceAllCount: 0, targetCounts: {}, targetAllCount: 0 };
  }
  return computeCrossCounts(
    catalog.value,
    query.value,
    sourceLang.value,
    targetLang.value,
    audioSource.value
  );
});

function activePairForSong(song: SongItem): string {
  return resolveActivePair(
    song,
    sourceLang.value,
    targetLang.value,
    rowPairOverrides.get(song.id),
    uiLang.value
  );
}

function toggleSelectSong(songId: string) {
  if (selectedIds.has(songId)) {
    selectedIds.delete(songId);
  } else {
    selectedIds.add(songId);
  }
}

function selectPairForSong(songId: string, pair: string) {
  rowPairOverrides.set(songId, pair);
}

function selectLoadedSongs() {
  for (const song of visibleSongs.value) {
    selectedIds.add(song.id);
  }
}

function filterByArtist(artist: string) {
  query.value = artist;
  filterWorkspaceRef.value?.syncDraft(artist);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetAllFilters() {
  query.value = '';
  sourceLang.value = 'all';
  targetLang.value = 'all';
  audioSource.value = 'all';
  sortBy.value = 'artist';
  filterWorkspaceRef.value?.syncDraft('');
}

function openPreview(song: SongItem, pair: string) {
  previewSong.value = song;
  previewPair.value = pair;
  previewOpen.value = true;
}

function switchPreviewPair(pair: string) {
  if (previewSong.value) {
    rowPairOverrides.set(previewSong.value.id, pair);
  }
  previewPair.value = pair;
}

async function handleBatchDownload(kind: 'lrc' | 'suta') {
  if (!catalog.value || selectedIds.size === 0 || packing.value) return;

  const selectedSongs = catalog.value.songs.filter((s) => selectedIds.has(s.id));
  if (selectedSongs.length === 0) return;

  packing.value = true;
  batchStatus.value = m.value.packingProgress(0, selectedSongs.length);

  try {
    const ext = kind === 'suta' ? '.suta' : '.lrc';
    const tasks = selectedSongs.map((song) => {
      const pair = activePairForSong(song);
      return {
        url: buildAssetUrl(pair, kind, song.id),
        archivePath: `${pair}/${song.id}${ext}`
      };
    });

    await downloadFilesAsZip(
      tasks,
      `SakuraUta-Lyrics-${kind}-${selectedSongs.length}.zip`,
      (done, total) => {
        batchStatus.value = m.value.packingProgress(done, total);
      }
    );
    batchStatus.value = '';
  } catch {
    batchStatus.value = m.value.packFailed;
  } finally {
    packing.value = false;
  }
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (previewOpen.value) {
      previewOpen.value = false;
      return;
    }
    if (packsModalOpen.value) {
      packsModalOpen.value = false;
      return;
    }
  }

  if (
    e.key === '/' &&
    !previewOpen.value &&
    !packsModalOpen.value &&
    document.activeElement?.tagName !== 'INPUT' &&
    document.activeElement?.tagName !== 'TEXTAREA' &&
    document.activeElement?.tagName !== 'SELECT'
  ) {
    e.preventDefault();
    filterWorkspaceRef.value?.focusSearch();
  }
}

onMounted(async () => {
  window.addEventListener('keydown', onGlobalKeydown);
  try {
    const res = await fetch('./data/catalog.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    catalog.value = (await res.json()) as CatalogData;
  } catch {
    loadError.value = m.value.loadError;
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
});
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <TopNavbar
      :ui-lang="uiLang"
      :theme="theme"
      :stats="catalog?.stats ?? null"
      @toggle-lang="uiLang = uiLang === 'zh' ? 'en' : 'zh'"
      @toggle-theme="theme = theme === 'dark' ? 'light' : 'dark'"
    />

    <main class="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 pt-5 pb-24 sm:px-6">
      <!-- Compact Hero Banner -->
      <section class="sr-surface-rose rounded-2xl px-5 py-4 sm:px-6 sm:py-5">
        <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div class="max-w-3xl space-y-1.5">
            <span
              class="inline-flex items-center rounded-full bg-(--sr-rose-50) px-2.5 py-0.5 text-[11px] font-bold text-(--sr-rose-700)"
            >
              {{ m.heroBadge }}
            </span>
            <h1 class="text-lg font-extrabold tracking-tight text-(--sr-ink-strong) sm:text-xl">
              {{ m.heroTitle }}
            </h1>
            <p class="text-xs leading-relaxed text-(--sr-muted) sm:text-[13px]">
              {{
                m.heroDesc(
                  catalog?.stats.sourceLangCount ?? 4,
                  catalog?.stats.languagePairCount ?? 21
                )
              }}
            </p>
          </div>

          <div class="flex shrink-0 flex-col items-start gap-1.5 lg:items-end">
            <button
              type="button"
              class="sr-btn-brand inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
              @click="packsModalOpen = true"
            >
              <Package :size="15" />
              <span>{{ m.openDownloadCenter }}</span>
            </button>
            <span class="text-[11px] text-(--sr-subtle)">{{ m.quickStartHint }}</span>
          </div>
        </div>
      </section>

      <!-- Loading / Error -->
      <div
        v-if="!catalog && !loadError"
        class="sr-surface rounded-2xl px-6 py-12 text-center text-xs font-semibold text-(--sr-subtle)"
      >
        {{ m.loading }}
      </div>
      <div
        v-else-if="loadError"
        class="sr-surface rounded-2xl px-6 py-12 text-center text-xs font-semibold text-(--sr-rose-600)"
      >
        {{ loadError }}
      </div>

      <!-- Filter + Song List -->
      <template v-else-if="catalog">
        <FilterWorkspace
          ref="filterWorkspaceRef"
          :ui-lang="uiLang"
          :catalog="catalog"
          :query="query"
          :source-lang="sourceLang"
          :target-lang="targetLang"
          :audio-source="audioSource"
          :sort-by="sortBy"
          :source-counts="crossCounts.sourceCounts"
          :source-all-count="crossCounts.sourceAllCount"
          :target-counts="crossCounts.targetCounts"
          :target-all-count="crossCounts.targetAllCount"
          :shown-count="visibleSongs.length"
          :total-matched-count="filteredSongs.length"
          @update:query="(val) => (query = val)"
          @update:source-lang="(val) => (sourceLang = val)"
          @update:target-lang="(val) => (targetLang = val)"
          @update:audio-source="(val) => (audioSource = val)"
          @update:sort-by="(val) => (sortBy = val)"
          @select-loaded="selectLoadedSongs"
          @reset-all="resetAllFilters"
        />

        <SongList
          :songs="visibleSongs"
          :total-matched="filteredSongs.length"
          :ui-lang="uiLang"
          :selected-ids="selectedIds"
          :active-pair-for-song="activePairForSong"
          :pair-meta-map="pairMetaMap"
          @toggle-select="toggleSelectSong"
          @select-pair="selectPairForSong"
          @preview="openPreview"
          @filter-artist="filterByArtist"
          @load-more="limit += PAGE_SIZE"
          @reset-all="resetAllFilters"
        />
      </template>
    </main>

    <footer class="border-t border-(--sr-border) bg-(--sr-surface) py-5">
      <div class="mx-auto max-w-6xl px-4 text-center text-xs leading-relaxed text-(--sr-subtle) sm:px-6">
        {{ m.footerLicense }}
      </div>
    </footer>

    <BatchDownloadBar
      :selected-count="selectedIds.size"
      :packing="packing"
      :status-text="batchStatus"
      :ui-lang="uiLang"
      @clear="selectedIds.clear()"
      @download-batch="handleBatchDownload"
    />

    <DownloadCenterModal
      :open="packsModalOpen"
      :ui-lang="uiLang"
      :catalog="catalog"
      @close="packsModalOpen = false"
    />

    <PreviewDrawer
      :open="previewOpen"
      :song="previewSong"
      :pair="previewPair"
      :ui-lang="uiLang"
      :pair-meta-map="pairMetaMap"
      :bundle-cache="bundleCache"
      @close="previewOpen = false"
      @switch-pair="switchPreviewPair"
    />
  </div>
</template>
