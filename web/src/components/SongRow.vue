<script setup lang="ts">
import { computed } from 'vue';
import { Download, Eye } from 'lucide-vue-next';
import type { LanguagePairStat, SongItem, UiLang } from '../types/catalog';
import { formatBytes, getMsg } from '../utils/i18n';
import { buildAssetUrl } from '../utils/search';

const props = defineProps<{
  song: SongItem;
  activePair: string;
  selected: boolean;
  uiLang: UiLang;
  pairMetaMap: Record<string, LanguagePairStat>;
}>();

const emit = defineEmits<{
  toggleSelect: [songId: string];
  selectPair: [songId: string, pair: string];
  preview: [song: SongItem, pair: string];
  filterArtist: [artist: string];
}>();

const m = computed(() => getMsg(props.uiLang));

const variantEntries = computed(() => Object.entries(props.song.variants));

const activeVariant = computed(
  () => props.song.variants[props.activePair] ?? variantEntries.value[0]?.[1]
);

function formatPairLabel(pairId: string): string {
  const meta = props.pairMetaMap[pairId];
  if (!meta) return pairId;
  return props.uiLang === 'zh' ? meta.labelZh : meta.labelEn;
}
</script>

<template>
  <article
    role="listitem"
    class="sr-surface flex flex-col justify-between gap-3 rounded-xl px-4 py-3.5 transition-colors hover:border-(--sr-rose-400) sm:flex-row sm:items-center"
    :class="{ 'border-(--sr-rose-400) bg-(--sr-surface-soft)': props.selected }"
  >
    <div class="flex min-w-0 flex-1 items-start gap-3">
      <input
        type="checkbox"
        :checked="props.selected"
        :aria-label="props.song.id"
        class="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-rose-500"
        @change="emit('toggleSelect', props.song.id)"
      />

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h3 class="truncate text-[15px] font-bold text-(--sr-ink-strong)">
            {{ props.song.title }}
          </h3>
          <button
            v-if="props.song.artist"
            type="button"
            class="cursor-pointer truncate text-xs font-semibold text-(--sr-subtle) hover:text-(--sr-rose-600) hover:underline"
            :title="m.filterByArtistTitle(props.song.artist)"
            @click="emit('filterArtist', props.song.artist)"
          >
            {{ props.song.artist }}
          </button>
        </div>

        <div v-if="activeVariant" class="mt-2 flex flex-wrap items-center gap-1.5">
          <button
            v-for="[pairId] in variantEntries"
            :key="pairId"
            type="button"
            class="cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors"
            :class="
              pairId === props.activePair
                ? 'border-(--sr-rose-500) bg-(--sr-rose-500) text-white'
                : 'border-(--sr-border) bg-(--sr-surface-muted) text-(--sr-muted) hover:border-(--sr-rose-400) hover:text-(--sr-rose-600)'
            "
            @click="emit('selectPair', props.song.id, pairId)"
          >
            {{ formatPairLabel(pairId) }}
          </button>

          <span
            v-if="activeVariant.sources.includes('netease')"
            class="rounded-md bg-(--sr-rose-50) px-2 py-0.5 text-[11px] font-bold text-(--sr-rose-700)"
          >
            {{ m.netease }}
          </span>
          <span
            v-if="activeVariant.sources.includes('youtube')"
            class="rounded-md bg-(--sr-indigo-50) px-2 py-0.5 text-[11px] font-bold text-(--sr-indigo-700)"
          >
            {{ m.youtube }}
          </span>

          <span class="tabular ml-0.5 text-[11px] font-medium text-(--sr-subtle)">
            {{ activeVariant.blocks }} {{ m.blocksUnit }} · {{ activeVariant.lines }} {{ m.linesUnit }} ·
            {{ formatBytes(activeVariant.sutaBytes) }}
          </span>
        </div>
      </div>
    </div>

    <div class="flex shrink-0 items-center justify-end gap-2">
      <button
        type="button"
        class="sr-btn-outline inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
        @click="emit('preview', props.song, props.activePair)"
      >
        <Eye :size="13" />
        <span>{{ m.preview }}</span>
      </button>

      <a
        :href="buildAssetUrl(props.activePair, 'lrc', props.song.id)"
        :download="`${props.song.id}.lrc`"
        class="sr-btn-outline inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold no-underline"
      >
        <Download :size="12" />
        <span>.lrc</span>
      </a>

      <a
        :href="buildAssetUrl(props.activePair, 'suta', props.song.id)"
        :download="`${props.song.id}.suta`"
        class="sr-btn-brand inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold no-underline"
      >
        <Download :size="12" />
        <span>.suta</span>
      </a>
    </div>
  </article>
</template>
