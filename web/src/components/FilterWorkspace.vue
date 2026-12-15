<script setup lang="ts">
import { computed, ref } from 'vue';
import { ChevronDown, ChevronUp, RotateCcw, Search, X } from 'lucide-vue-next';
import type { AudioSourceFilter, CatalogData, SortOrder, UiLang } from '../types/catalog';
import { getMsg, PRIMARY_TARGET_CODES } from '../utils/i18n';

const props = defineProps<{
  uiLang: UiLang;
  catalog: CatalogData;
  query: string;
  sourceLang: string;
  targetLang: string;
  audioSource: AudioSourceFilter;
  sortBy: SortOrder;
  sourceCounts: Record<string, number>;
  sourceAllCount: number;
  targetCounts: Record<string, number>;
  targetAllCount: number;
  shownCount: number;
  totalMatchedCount: number;
}>();

const emit = defineEmits<{
  'update:query': [val: string];
  'update:sourceLang': [val: string];
  'update:targetLang': [val: string];
  'update:audioSource': [val: AudioSourceFilter];
  'update:sortBy': [val: SortOrder];
  selectLoaded: [];
  resetAll: [];
}>();

const searchInputRef = ref<HTMLInputElement | null>(null);
const showMoreTargets = ref(false);
const isComposing = ref(false);
const draftQuery = ref(props.query);

const m = computed(() => getMsg(props.uiLang));

const primaryTargets = computed(() =>
  props.catalog.stats.targetLangs.filter((t) => PRIMARY_TARGET_CODES.has(t.code))
);
const extraTargets = computed(() =>
  props.catalog.stats.targetLangs.filter((t) => !PRIMARY_TARGET_CODES.has(t.code))
);

const isExtraTargetActive = computed(() =>
  extraTargets.value.some((t) => t.code === props.targetLang)
);

const hasActiveFilter = computed(
  () =>
    props.query.trim() !== '' ||
    props.sourceLang !== 'all' ||
    props.targetLang !== 'all' ||
    props.audioSource !== 'all'
);

interface QuickPreset {
  id: string;
  label: string;
  src: string;
  dst: string;
}

const quickPresets = computed<QuickPreset[]>(() => {
  if (props.uiLang === 'zh') {
    return [
      { id: 'all', label: m.value.presetAll, src: 'all', dst: 'all' },
      { id: 'to-zh', label: m.value.presetToZh, src: 'all', dst: 'zh-CN' },
      { id: 'ja-zh', label: m.value.presetJaZh, src: 'ja', dst: 'zh-CN' },
      { id: 'en-zh', label: m.value.presetEnZh, src: 'en', dst: 'zh-CN' },
      { id: 'ko-zh', label: m.value.presetKoZh, src: 'ko', dst: 'zh-CN' },
      { id: 'ja-en', label: m.value.presetJaEn, src: 'ja', dst: 'en' },
      { id: 'zh-en', label: m.value.presetZhEn, src: 'zh', dst: 'en' }
    ];
  }
  return [
    { id: 'all', label: m.value.presetAll, src: 'all', dst: 'all' },
    { id: 'ja-en', label: m.value.presetJaEn, src: 'ja', dst: 'en' },
    { id: 'ja-zh', label: m.value.presetJaZh, src: 'ja', dst: 'zh-CN' },
    { id: 'en-zh', label: m.value.presetEnZh, src: 'en', dst: 'zh-CN' },
    { id: 'ko-zh', label: m.value.presetKoZh, src: 'ko', dst: 'zh-CN' },
    { id: 'zh-en', label: m.value.presetZhEn, src: 'zh', dst: 'en' }
  ];
});

function applyPreset(preset: QuickPreset) {
  emit('update:sourceLang', preset.src);
  emit('update:targetLang', preset.dst);
}

function isPresetActive(preset: QuickPreset): boolean {
  return props.sourceLang === preset.src && props.targetLang === preset.dst;
}

let debounceTimer: number | null = null;
function commitQuery(val: string) {
  if (debounceTimer !== null) window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    emit('update:query', val);
  }, 110);
}

function onInput(e: Event) {
  const value = (e.target as HTMLInputElement).value;
  draftQuery.value = value;
  if (isComposing.value) return;
  commitQuery(value);
}

function onCompositionStart() {
  isComposing.value = true;
  if (debounceTimer !== null) window.clearTimeout(debounceTimer);
}

function onCompositionEnd(e: Event) {
  isComposing.value = false;
  const value = (e.target as HTMLInputElement).value;
  draftQuery.value = value;
  commitQuery(value);
}

function clearSearch() {
  draftQuery.value = '';
  if (debounceTimer !== null) window.clearTimeout(debounceTimer);
  emit('update:query', '');
  searchInputRef.value?.focus();
}

function focusSearch() {
  searchInputRef.value?.focus();
}

function syncDraft(val: string) {
  draftQuery.value = val;
}

defineExpose({ focusSearch, syncDraft });
</script>

<template>
  <section class="sr-surface rounded-2xl p-4 sm:p-5" aria-label="Search and Filter">
    <!-- Top search + dropdown controls -->
    <div class="flex flex-col gap-3 md:flex-row">
      <div class="relative flex-1">
        <Search
          :size="17"
          class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-(--sr-subtle)"
        />
        <input
          ref="searchInputRef"
          :value="draftQuery"
          type="text"
          inputmode="search"
          autocomplete="off"
          spellcheck="false"
          :placeholder="m.searchPlaceholder"
          class="w-full rounded-xl border border-(--sr-border) bg-(--sr-surface-muted) py-2.5 pr-9 pl-10 text-sm text-(--sr-ink-strong) placeholder:text-(--sr-subtle) focus:border-(--sr-rose-400) focus:bg-(--sr-surface) focus:outline-none"
          @input="onInput"
          @compositionstart="onCompositionStart"
          @compositionend="onCompositionEnd"
        />
        <button
          v-if="draftQuery"
          type="button"
          class="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-(--sr-subtle) hover:text-(--sr-ink-strong)"
          aria-label="Clear search"
          @click="clearSearch"
        >
          <X :size="15" />
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <select
          :value="props.audioSource"
          aria-label="Audio source filter"
          class="rounded-xl border border-(--sr-border) bg-(--sr-surface) px-3 py-2.5 text-xs font-semibold text-(--sr-ink-strong) focus:border-(--sr-rose-400) focus:outline-none"
          @change="emit('update:audioSource', ($event.target as HTMLSelectElement).value as AudioSourceFilter)"
        >
          <option value="all">{{ m.sourceAll }}</option>
          <option value="netease">{{ m.sourceNetease }}</option>
          <option value="youtube">{{ m.sourceYoutube }}</option>
          <option value="both">{{ m.sourceBoth }}</option>
        </select>

        <select
          :value="props.sortBy"
          aria-label="Sort order"
          class="rounded-xl border border-(--sr-border) bg-(--sr-surface) px-3 py-2.5 text-xs font-semibold text-(--sr-ink-strong) focus:border-(--sr-rose-400) focus:outline-none"
          @change="emit('update:sortBy', ($event.target as HTMLSelectElement).value as SortOrder)"
        >
          <option value="artist">{{ m.sortArtist }}</option>
          <option value="title">{{ m.sortTitle }}</option>
          <option value="blocks">{{ m.sortBlocks }}</option>
          <option value="variants">{{ m.sortVariants }}</option>
        </select>
      </div>
    </div>

    <!-- Quick presets -->
    <div class="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-(--sr-border) pt-3">
      <span class="mr-1 text-xs font-bold text-(--sr-subtle)">{{ m.quickPresetLabel }}</span>
      <button
        v-for="preset in quickPresets"
        :key="preset.id"
        type="button"
        class="sr-pill cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold"
        :class="{ 'is-active': isPresetActive(preset) }"
        @click="applyPreset(preset)"
      >
        {{ preset.label }}
      </button>
    </div>

    <!-- 2D Language Matrix: Source x Target -->
    <div class="mt-3 space-y-2.5 rounded-xl bg-(--sr-surface-soft) p-3">
      <!-- Row 1: Source Language -->
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="w-20 shrink-0 text-xs font-extrabold text-(--sr-ink-strong)">
          {{ m.sourceLangLabel }}
        </span>
        <button
          type="button"
          class="sr-pill tabular cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
          :class="{ 'is-active': props.sourceLang === 'all' }"
          @click="emit('update:sourceLang', 'all')"
        >
          {{ m.allLabel }} ({{ props.sourceAllCount.toLocaleString('en-US') }})
        </button>
        <button
          v-for="src in props.catalog.stats.sourceLangs"
          :key="src.code"
          type="button"
          class="sr-pill tabular cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
          :class="{
            'is-active': props.sourceLang === src.code,
            'is-dimmed': (props.sourceCounts[src.code] ?? 0) === 0 && props.sourceLang !== src.code
          }"
          @click="emit('update:sourceLang', props.sourceLang === src.code ? 'all' : src.code)"
        >
          {{ props.uiLang === 'zh' ? src.labelZh : src.labelEn }}
          ({{ (props.sourceCounts[src.code] ?? 0).toLocaleString('en-US') }})
        </button>
      </div>

      <!-- Row 2: Target Language -->
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="w-20 shrink-0 text-xs font-extrabold text-(--sr-ink-strong)">
          {{ m.targetLangLabel }}
        </span>
        <button
          type="button"
          class="sr-pill tabular cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
          :class="{ 'is-active': props.targetLang === 'all' }"
          @click="emit('update:targetLang', 'all')"
        >
          {{ m.allLabel }} ({{ props.targetAllCount.toLocaleString('en-US') }})
        </button>
        <button
          v-for="tgt in primaryTargets"
          :key="tgt.code"
          type="button"
          class="sr-pill tabular cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
          :class="{
            'is-active': props.targetLang === tgt.code,
            'is-dimmed': (props.targetCounts[tgt.code] ?? 0) === 0 && props.targetLang !== tgt.code
          }"
          @click="emit('update:targetLang', props.targetLang === tgt.code ? 'all' : tgt.code)"
        >
          {{ props.uiLang === 'zh' ? tgt.labelZh : tgt.labelEn }}
          ({{ (props.targetCounts[tgt.code] ?? 0).toLocaleString('en-US') }})
        </button>

        <button
          v-if="extraTargets.length > 0"
          type="button"
          class="sr-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
          :class="{ 'is-active': isExtraTargetActive && !showMoreTargets }"
          @click="showMoreTargets = !showMoreTargets"
        >
          <span>
            {{
              showMoreTargets
                ? m.lessTargetsLabel
                : m.moreTargetsLabel(extraTargets.length)
            }}
          </span>
          <ChevronUp v-if="showMoreTargets" :size="13" />
          <ChevronDown v-else :size="13" />
        </button>
      </div>

      <!-- Expandable extra target languages -->
      <div
        v-if="showMoreTargets && extraTargets.length > 0"
        class="flex flex-wrap items-center gap-1.5 border-t border-dashed border-(--sr-border-rose) pt-2 pl-0 sm:pl-20"
      >
        <button
          v-for="tgt in extraTargets"
          :key="tgt.code"
          type="button"
          class="sr-pill tabular cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold"
          :class="{
            'is-active': props.targetLang === tgt.code,
            'is-dimmed': (props.targetCounts[tgt.code] ?? 0) === 0 && props.targetLang !== tgt.code
          }"
          @click="emit('update:targetLang', props.targetLang === tgt.code ? 'all' : tgt.code)"
        >
          {{ props.uiLang === 'zh' ? tgt.labelZh : tgt.labelEn }}
          ({{ (props.targetCounts[tgt.code] ?? 0).toLocaleString('en-US') }})
        </button>
      </div>
    </div>

    <!-- Bottom results status & actions -->
    <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="tabular font-semibold text-(--sr-muted)">
          {{ m.matchedCount(props.shownCount, props.totalMatchedCount) }}
        </span>
        <button
          v-if="hasActiveFilter"
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-(--sr-rose-600) hover:bg-(--sr-rose-50)"
          @click="
            draftQuery = '';
            emit('resetAll');
          "
        >
          <RotateCcw :size="12" />
          <span>{{ m.resetFilters }}</span>
        </button>
      </div>

      <button
        type="button"
        class="sr-btn-outline cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold"
        :disabled="props.shownCount === 0"
        @click="emit('selectLoaded')"
      >
        {{ m.selectLoaded }}
      </button>
    </div>
  </section>
</template>
