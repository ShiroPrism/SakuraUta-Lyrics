<script setup lang="ts">
import { computed } from 'vue';
import { Download, Trash2 } from 'lucide-vue-next';
import type { UiLang } from '../types/catalog';
import { getMsg } from '../utils/i18n';

const props = defineProps<{
  selectedCount: number;
  packing: boolean;
  statusText: string;
  uiLang: UiLang;
}>();

const emit = defineEmits<{
  clear: [];
  downloadBatch: [kind: 'lrc' | 'suta'];
}>();

const m = computed(() => getMsg(props.uiLang));
</script>

<template>
  <div
    v-if="props.selectedCount > 0"
    class="fixed right-0 bottom-4 left-0 z-40 mx-auto max-w-4xl px-4"
  >
    <div
      class="sr-surface-rose flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-5"
      style="box-shadow: var(--sr-shadow-float)"
    >
      <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
        <span class="tabular text-base font-extrabold text-(--sr-rose-600)">
          {{ props.selectedCount.toLocaleString('en-US') }}
        </span>
        <span class="font-bold text-(--sr-ink-strong)">{{ m.selectedSuffix }}</span>
        <span class="text-(--sr-subtle)">· {{ props.statusText || m.batchHint }}</span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="sr-btn-outline inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
          :disabled="props.packing"
          @click="emit('clear')"
        >
          <Trash2 :size="13" />
          <span>{{ m.clearSelection }}</span>
        </button>

        <button
          type="button"
          class="sr-btn-outline inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
          :disabled="props.packing"
          @click="emit('downloadBatch', 'lrc')"
        >
          <Download :size="13" />
          <span>{{ m.batchLrc }}</span>
        </button>

        <button
          type="button"
          class="sr-btn-brand inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
          :disabled="props.packing"
          @click="emit('downloadBatch', 'suta')"
        >
          <Download :size="13" />
          <span>{{ m.batchSuta }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
