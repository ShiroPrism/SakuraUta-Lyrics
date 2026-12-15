<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';
import { Download, Package, Sparkles, X } from 'lucide-vue-next';
import type { CatalogData, FullPack, UiLang } from '../types/catalog';
import { formatBytes, getMsg } from '../utils/i18n';

const props = defineProps<{
  open: boolean;
  uiLang: UiLang;
  catalog: CatalogData | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

const m = computed(() => getMsg(props.uiLang));

interface FullPackGroup {
  sourceCode: string;
  title: string;
  packs: FullPack[];
}

const groupedFullPacks = computed<FullPackGroup[]>(() => {
  const packs = props.catalog?.fullPacks ?? [];
  if (packs.length === 0) return [];

  const sourceMap = new Map(
    (props.catalog?.stats.sourceLangs ?? []).map((s) => [s.code, s])
  );

  const bySource = new Map<string, FullPack[]>();
  const allPacks: FullPack[] = [];

  for (const pack of packs) {
    if (pack.id === 'all' || pack.source === 'all') {
      allPacks.push(pack);
      continue;
    }
    const list = bySource.get(pack.source) ?? [];
    list.push(pack);
    bySource.set(pack.source, list);
  }

  const groups: FullPackGroup[] = [];
  for (const [sourceCode, list] of bySource.entries()) {
    const meta = sourceMap.get(sourceCode);
    const title = meta
      ? props.uiLang === 'zh'
        ? `${meta.labelZh}原曲`
        : `${meta.labelEn} Originals`
      : sourceCode.toUpperCase();
    groups.push({ sourceCode, title, packs: list });
  }

  if (allPacks.length > 0) {
    groups.push({
      sourceCode: 'all',
      title: m.value.allLanguagesGroup,
      packs: allPacks
    });
  }

  return groups;
});

watch(
  () => props.open,
  (isOpen) => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      style="background: var(--sr-backdrop)"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pack-modal-title"
      @click.self="emit('close')"
    >
      <div
        class="sr-surface-rose flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
      >
        <div class="flex items-start justify-between gap-4 border-b border-(--sr-border) px-5 py-4 sm:px-6">
          <div>
            <h2 id="pack-modal-title" class="flex items-center gap-2 text-lg font-extrabold text-(--sr-ink-strong)">
              <Package :size="20" class="text-(--sr-rose-500)" />
              <span>{{ m.packModalTitle }}</span>
            </h2>
            <p class="mt-1 text-xs text-(--sr-subtle)">{{ m.packModalSub }}</p>
          </div>
          <button
            type="button"
            class="sr-btn-outline inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5"
            :aria-label="m.close"
            @click="emit('close')"
          >
            <X :size="18" />
          </button>
        </div>

        <div class="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          <!-- Starter Packs -->
          <section>
            <div class="flex items-center gap-2">
              <Sparkles :size="16" class="text-(--sr-rose-500)" />
              <h3 class="text-sm font-extrabold text-(--sr-ink-strong)">{{ m.starterSectionTitle }}</h3>
            </div>
            <p class="mt-1 text-xs leading-relaxed text-(--sr-muted)">{{ m.starterSectionDesc }}</p>

            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              <a
                v-for="pack in props.catalog?.starterPacks ?? []"
                :key="pack.id"
                :href="pack.href"
                :download="pack.fileName"
                class="group flex items-center justify-between gap-3 rounded-xl border border-(--sr-border-rose) bg-(--sr-rose-50) px-4 py-3 text-(--sr-ink-strong) no-underline transition-colors hover:border-(--sr-rose-400)"
              >
                <div class="min-w-0">
                  <div class="truncate text-sm font-bold text-(--sr-rose-700)">
                    {{ pack.id === 'ja-to-zh-CN' ? m.starterZhName : m.starterEnName }}
                  </div>
                  <div class="tabular mt-0.5 text-xs text-(--sr-muted)">
                    {{ pack.count }} {{ m.tracksUnit }} · {{ formatBytes(pack.bytes) }}
                  </div>
                </div>
                <span class="sr-btn-brand inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold">
                  <Download :size="13" />
                  <span>ZIP</span>
                </span>
              </a>
            </div>
          </section>

          <!-- Full Packs grouped by Source Language -->
          <section v-if="groupedFullPacks.length > 0">
            <h3 class="text-sm font-extrabold text-(--sr-ink-strong)">{{ m.fullSectionTitle }}</h3>
            <p class="mt-1 text-xs leading-relaxed text-(--sr-muted)">{{ m.fullSectionDesc }}</p>

            <div class="mt-3 space-y-4">
              <div v-for="group in groupedFullPacks" :key="group.sourceCode" class="space-y-2">
                <div class="text-xs font-bold uppercase tracking-wider text-(--sr-subtle)">
                  {{ group.title }}
                </div>
                <div class="grid gap-2.5 sm:grid-cols-2">
                  <div
                    v-for="pack in group.packs"
                    :key="pack.id"
                    class="flex flex-col justify-between gap-2.5 rounded-xl border border-(--sr-border) bg-(--sr-surface-muted) p-3.5"
                  >
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="text-sm font-bold text-(--sr-ink-strong)">
                        {{ props.uiLang === 'zh' ? pack.labelZh : pack.labelEn }}
                      </span>
                      <span class="tabular text-xs font-semibold text-(--sr-subtle)">
                        {{ pack.count.toLocaleString('en-US') }}
                        {{ pack.id === 'all' ? m.bundlesUnit : m.tracksUnit }}
                      </span>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <a
                        :href="pack.lrc.href"
                        :download="pack.lrc.fileName"
                        class="sr-btn-outline inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold no-underline"
                      >
                        <Download :size="12" />
                        <span>{{ m.downloadAllLrc }} ({{ formatBytes(pack.lrc.bytes) }})</span>
                      </a>
                      <a
                        :href="pack.suta.href"
                        :download="pack.suta.fileName"
                        class="sr-btn-brand inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold no-underline"
                      >
                        <Download :size="12" />
                        <span>{{ m.downloadAllSuta }} ({{ formatBytes(pack.suta.bytes) }})</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Usage guide -->
          <section class="rounded-xl border border-(--sr-border) bg-(--sr-surface-soft) p-4">
            <h4 class="text-xs font-extrabold text-(--sr-ink-strong)">{{ m.howToUseTitle }}</h4>
            <ol class="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-(--sr-muted)">
              <li v-for="(step, idx) in m.howToUseSteps" :key="idx">{{ step }}</li>
            </ol>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>
