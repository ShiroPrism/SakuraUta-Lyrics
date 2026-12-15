<script setup lang="ts">
import { computed } from 'vue';
import { Music2, RotateCcw } from 'lucide-vue-next';
import type { LanguagePairStat, SongItem, UiLang } from '../types/catalog';
import { getMsg } from '../utils/i18n';
import SongRow from './SongRow.vue';

const props = defineProps<{
  songs: SongItem[];
  totalMatched: number;
  uiLang: UiLang;
  selectedIds: Set<string>;
  activePairForSong: (song: SongItem) => string;
  pairMetaMap: Record<string, LanguagePairStat>;
}>();

const emit = defineEmits<{
  toggleSelect: [songId: string];
  selectPair: [songId: string, pair: string];
  preview: [song: SongItem, pair: string];
  filterArtist: [artist: string];
  loadMore: [];
  resetAll: [];
}>();

const m = computed(() => getMsg(props.uiLang));
const remaining = computed(() => Math.max(0, props.totalMatched - props.songs.length));
</script>

<template>
  <section class="space-y-2.5">
    <div v-if="props.songs.length > 0" role="list" class="space-y-2.5">
      <SongRow
        v-for="song in props.songs"
        :key="song.id"
        :song="song"
        :active-pair="props.activePairForSong(song)"
        :selected="props.selectedIds.has(song.id)"
        :ui-lang="props.uiLang"
        :pair-meta-map="props.pairMetaMap"
        @toggle-select="(id) => emit('toggleSelect', id)"
        @select-pair="(id, pair) => emit('selectPair', id, pair)"
        @preview="(s, pair) => emit('preview', s, pair)"
        @filter-artist="(artist) => emit('filterArtist', artist)"
      />
    </div>

    <div
      v-else
      class="sr-surface flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center"
    >
      <div class="flex h-12 w-12 items-center justify-center rounded-full bg-(--sr-rose-50) text-(--sr-rose-500)">
        <Music2 :size="22" />
      </div>
      <h3 class="mt-3 text-base font-bold text-(--sr-ink-strong)">{{ m.emptyTitle }}</h3>
      <p class="mt-1 max-w-md text-xs text-(--sr-muted)">{{ m.emptyDesc }}</p>
      <button
        type="button"
        class="sr-btn-outline mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
        @click="emit('resetAll')"
      >
        <RotateCcw :size="13" />
        <span>{{ m.resetFilters }}</span>
      </button>
    </div>

    <div v-if="remaining > 0" class="flex justify-center pt-3">
      <button
        type="button"
        class="sr-btn-outline tabular cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold"
        @click="emit('loadMore')"
      >
        {{ m.loadMore(remaining) }}
      </button>
    </div>
  </section>
</template>
