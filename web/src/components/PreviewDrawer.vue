<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { Check, Copy, Download, ExternalLink, X } from 'lucide-vue-next';
import type { LanguagePairStat, SongItem, SutaBundle, UiLang } from '../types/catalog';
import { getMsg } from '../utils/i18n';
import { buildLrcLineMap, parseLrcGroups } from '../utils/lrc';
import { buildAssetUrl } from '../utils/search';

const props = defineProps<{
  open: boolean;
  song: SongItem | null;
  pair: string;
  uiLang: UiLang;
  pairMetaMap: Record<string, LanguagePairStat>;
  bundleCache: Map<string, SutaBundle>;
}>();

const emit = defineEmits<{
  close: [];
  switchPair: [pair: string];
}>();

const m = computed(() => getMsg(props.uiLang));
const activeTab = ref<'grammar' | 'lrc'>('grammar');
const loading = ref(false);
const errorText = ref('');
const bundle = ref<SutaBundle | null>(null);
const copiedLrc = ref(false);

const availablePairs = computed(() => (props.song ? Object.keys(props.song.variants) : []));

function formatPairLabel(pairId: string): string {
  const meta = props.pairMetaMap[pairId];
  if (!meta) return pairId;
  return props.uiLang === 'zh' ? meta.labelZh : meta.labelEn;
}

async function loadBundle(song: SongItem, pair: string) {
  const cacheKey = `${pair}/${song.id}`;
  const cached = props.bundleCache.get(cacheKey);
  if (cached) {
    bundle.value = cached;
    loading.value = false;
    errorText.value = '';
    return;
  }

  loading.value = true;
  errorText.value = '';
  bundle.value = null;

  try {
    const res = await fetch(buildAssetUrl(pair, 'suta', song.id));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = (await res.json()) as SutaBundle;
    props.bundleCache.set(cacheKey, parsed);
    if (props.song?.id === song.id && props.pair === pair) {
      bundle.value = parsed;
    }
  } catch {
    if (props.song?.id === song.id && props.pair === pair) {
      errorText.value = m.value.loadError;
    }
  } finally {
    if (props.song?.id === song.id && props.pair === pair) {
      loading.value = false;
    }
  }
}

watch(
  () => [props.open, props.song?.id, props.pair] as const,
  ([isOpen]) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }
    if (isOpen && props.song && props.pair) {
      copiedLrc.value = false;
      void loadBundle(props.song, props.pair);
    }
  }
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});

interface RenderedBlock {
  blockId: string;
  startTimeLabel: string;
  originalLines: string[];
  meanings: string[];
  phrases: Array<{ surface: string; gloss: string; explanation: string }>;
}

const renderedBlocks = computed<RenderedBlock[]>(() => {
  const grammar = bundle.value?.grammar;
  if (!grammar?.blocks) return [];

  const lineMap = buildLrcLineMap(bundle.value?.lrc ?? [], props.song?.id ?? '');

  const muByOcc = new Map<string, string>();
  for (const mu of grammar.meaningUnits ?? []) {
    if (!mu.text) continue;
    for (const occ of mu.occurrences ?? []) {
      if (occ.occurrenceId) {
        muByOcc.set(occ.occurrenceId, mu.text);
      }
    }
  }

  const phrasesByBlock = new Map<string, Array<{ surface: string; gloss: string; explanation: string }>>();
  for (const ph of grammar.phrases ?? []) {
    for (const occ of ph.occurrences ?? []) {
      if (!occ.blockId) continue;
      const list = phrasesByBlock.get(occ.blockId) ?? [];
      list.push({
        surface: ph.surface ?? '',
        gloss: ph.gloss ?? '',
        explanation: ph.explanation ?? ''
      });
      phrasesByBlock.set(occ.blockId, list);
    }
  }

  return grammar.blocks.map((block, index) => {
    const blockId = block.blockId ?? `b${index + 1}`;
    const resolvedEntries = (block.lineIds ?? [])
      .map((lineId) => lineMap.get(lineId))
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    const originalLines = resolvedEntries.map((entry) => entry.text).filter(Boolean);
    const startTimeLabel = resolvedEntries[0]?.timeLabel ?? '';
    const meanings = (block.meaning?.parts ?? [])
      .map((part) => (part.meaningUnitOccurrenceId ? muByOcc.get(part.meaningUnitOccurrenceId) : undefined))
      .filter((text): text is string => Boolean(text));
    return {
      blockId,
      startTimeLabel,
      originalLines,
      meanings,
      phrases: phrasesByBlock.get(blockId) ?? []
    };
  });
});

const lrcGroups = computed(() => parseLrcGroups(bundle.value?.lrc ?? []));

const neteaseSources = computed(() => bundle.value?.audioSources?.netease ?? []);
const youtubeSources = computed(() => bundle.value?.audioSources?.youtube ?? []);

async function copyLrc() {
  const raw = (bundle.value?.lrc ?? []).join('\n');
  if (!raw) return;
  try {
    await navigator.clipboard.writeText(raw);
    copiedLrc.value = true;
    window.setTimeout(() => {
      copiedLrc.value = false;
    }, 1800);
  } catch {
    // ignore clipboard permission errors
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open && props.song"
      class="fixed inset-0 z-50 flex justify-end"
      style="background: var(--sr-backdrop)"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-drawer-title"
      @click.self="emit('close')"
    >
      <div
        class="flex h-full w-full max-w-2xl flex-col border-l border-(--sr-border) bg-(--sr-surface) shadow-2xl"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-3 border-b border-(--sr-border) px-5 py-4">
          <div class="min-w-0">
            <h2 id="preview-drawer-title" class="truncate text-lg font-extrabold text-(--sr-ink-strong)">
              {{ props.song.title }}
            </h2>
            <p class="mt-0.5 truncate text-xs font-medium text-(--sr-subtle)">
              {{ props.song.artist ? `${props.song.artist} · ` : '' }}{{ formatPairLabel(props.pair) }}
            </p>
          </div>
          <button
            type="button"
            class="sr-btn-outline inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg p-1.5"
            :aria-label="m.close"
            @click="emit('close')"
          >
            <X :size="18" />
          </button>
        </div>

        <!-- Variant switcher + external sources -->
        <div class="space-y-2.5 border-b border-(--sr-border) bg-(--sr-surface-soft) px-5 py-3">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="mr-1 text-xs font-bold text-(--sr-subtle)">{{ m.availableVariants }}</span>
            <button
              v-for="pairId in availablePairs"
              :key="pairId"
              type="button"
              class="cursor-pointer rounded-md border px-2.5 py-1 text-xs font-bold transition-colors"
              :class="
                pairId === props.pair
                  ? 'border-(--sr-rose-500) bg-(--sr-rose-500) text-white'
                  : 'border-(--sr-border) bg-(--sr-surface) text-(--sr-muted) hover:border-(--sr-rose-400) hover:text-(--sr-rose-600)'
              "
              @click="emit('switchPair', pairId)"
            >
              {{ formatPairLabel(pairId) }}
            </button>
          </div>

          <div
            v-if="neteaseSources.length > 0 || youtubeSources.length > 0"
            class="flex flex-wrap items-center gap-2 text-xs"
          >
            <span class="font-bold text-(--sr-subtle)">{{ m.audioLinksLabel }}</span>
            <a
              v-for="url in neteaseSources"
              :key="url"
              :href="url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 rounded-md bg-(--sr-rose-50) px-2 py-0.5 font-semibold text-(--sr-rose-700) no-underline hover:underline"
            >
              <span>{{ m.netease }}</span>
              <ExternalLink :size="11" />
            </a>
            <a
              v-for="url in youtubeSources"
              :key="url"
              :href="url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 rounded-md bg-(--sr-indigo-50) px-2 py-0.5 font-semibold text-(--sr-indigo-700) no-underline hover:underline"
            >
              <span>{{ m.youtube }}</span>
              <ExternalLink :size="11" />
            </a>
          </div>
        </div>

        <!-- Tabs -->
        <div class="flex items-center justify-between gap-2 border-b border-(--sr-border) px-5 pt-2">
          <div class="flex gap-4">
            <button
              type="button"
              class="cursor-pointer border-b-2 pb-2.5 text-xs font-bold transition-colors"
              :class="
                activeTab === 'grammar'
                  ? 'border-(--sr-rose-500) text-(--sr-rose-600)'
                  : 'border-transparent text-(--sr-subtle) hover:text-(--sr-ink-strong)'
              "
              @click="activeTab = 'grammar'"
            >
              {{ m.tabGrammar }}
            </button>
            <button
              type="button"
              class="cursor-pointer border-b-2 pb-2.5 text-xs font-bold transition-colors"
              :class="
                activeTab === 'lrc'
                  ? 'border-(--sr-rose-500) text-(--sr-rose-600)'
                  : 'border-transparent text-(--sr-subtle) hover:text-(--sr-ink-strong)'
              "
              @click="activeTab = 'lrc'"
            >
              {{ m.tabLrc }}
            </button>
          </div>

          <button
            v-if="activeTab === 'lrc' && lrcGroups.length > 0"
            type="button"
            class="sr-btn-outline mb-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold"
            @click="copyLrc"
          >
            <Check v-if="copiedLrc" :size="12" class="text-(--sr-emerald-700)" />
            <Copy v-else :size="12" />
            <span>{{ copiedLrc ? m.copiedLrc : m.copyLrc }}</span>
          </button>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto px-5 py-4">
          <div v-if="loading" class="py-10 text-center text-xs font-medium text-(--sr-subtle)">
            {{ m.loading }}
          </div>
          <div v-else-if="errorText" class="py-10 text-center text-xs font-semibold text-(--sr-rose-600)">
            {{ errorText }}
          </div>

          <!-- Grammar tab -->
          <div v-else-if="activeTab === 'grammar'" class="space-y-3">
            <div v-if="renderedBlocks.length === 0" class="py-10 text-center text-xs text-(--sr-subtle)">
              {{ m.noGrammarBlocks }}
            </div>
            <article
              v-for="(block, index) in renderedBlocks"
              :key="block.blockId"
              class="rounded-xl border border-(--sr-border) bg-(--sr-surface-muted) p-3.5"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="tabular text-[11px] font-bold text-(--sr-rose-600)">
                  #{{ index + 1 }} ({{ block.blockId }})
                </span>
                <span
                  v-if="block.startTimeLabel"
                  class="tabular text-[11px] font-medium text-(--sr-subtle)"
                  style="font-family: var(--sr-mono)"
                >
                  {{ block.startTimeLabel }}
                </span>
              </div>

              <div v-if="block.originalLines.length > 0" class="mt-2 space-y-1">
                <p
                  v-for="(origLine, oIdx) in block.originalLines"
                  :key="oIdx"
                  class="text-sm font-bold leading-relaxed text-(--sr-ink-strong)"
                >
                  {{ origLine }}
                </p>
              </div>

              <div
                v-if="block.meanings.length > 0"
                class="mt-2 rounded-lg border border-(--sr-border) bg-(--sr-surface) px-3 py-2 text-xs leading-relaxed text-(--sr-muted)"
              >
                <span class="mr-1.5 font-bold text-(--sr-rose-700)">{{ m.blockMeaningLabel }}:</span>
                <span>{{ block.meanings.join(' ') }}</span>
              </div>

              <div v-if="block.phrases.length > 0" class="mt-3 space-y-2 border-t border-(--sr-border) pt-2.5">
                <div
                  v-for="(ph, pIdx) in block.phrases"
                  :key="pIdx"
                  class="rounded-lg bg-(--sr-surface) px-3 py-2 text-xs"
                >
                  <div class="flex flex-wrap items-baseline gap-2">
                    <span class="font-bold text-(--sr-ink-strong)">{{ ph.surface }}</span>
                    <span
                      v-if="ph.gloss"
                      class="rounded bg-(--sr-rose-50) px-1.5 py-0.5 text-[11px] font-semibold text-(--sr-rose-700)"
                    >
                      {{ ph.gloss }}
                    </span>
                  </div>
                  <p v-if="ph.explanation" class="mt-1 leading-relaxed text-(--sr-muted)">
                    {{ ph.explanation }}
                  </p>
                </div>
              </div>
            </article>
          </div>

          <!-- Bilingual LRC tab -->
          <div v-else class="space-y-2">
            <div
              v-for="(group, gIdx) in lrcGroups"
              :key="gIdx"
              class="flex items-start gap-3 rounded-lg border border-(--sr-border) bg-(--sr-surface-muted) px-3 py-2"
            >
              <span
                v-if="group.time"
                class="tabular shrink-0 pt-0.5 text-[11px] font-semibold text-(--sr-rose-600)"
                style="font-family: var(--sr-mono)"
              >
                {{ group.time }}
              </span>
              <div class="min-w-0 flex-1 space-y-0.5">
                <p
                  v-for="(line, lIdx) in group.lines"
                  :key="lIdx"
                  class="break-words text-xs leading-relaxed"
                  :class="
                    lIdx === 0
                      ? 'font-semibold text-(--sr-ink-strong)'
                      : 'text-(--sr-muted)'
                  "
                >
                  {{ line }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Sticky Footer -->
        <div class="flex items-center justify-end gap-2.5 border-t border-(--sr-border) px-5 py-3">
          <a
            :href="buildAssetUrl(props.pair, 'lrc', props.song.id)"
            :download="`${props.song.id}.lrc`"
            class="sr-btn-outline inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold no-underline"
          >
            <Download :size="13" />
            <span>{{ m.downloadLrc }}</span>
          </a>
          <a
            :href="buildAssetUrl(props.pair, 'suta', props.song.id)"
            :download="`${props.song.id}.suta`"
            class="sr-btn-brand inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold no-underline"
          >
            <Download :size="13" />
            <span>{{ m.downloadSuta }}</span>
          </a>
        </div>
      </div>
    </div>
  </Teleport>
</template>
