<script setup lang="ts">
import { Sun, Moon, ExternalLink, Languages } from 'lucide-vue-next';
import { APP_REPO_URL, LANDING_PAGE_URL, LYRICS_REPO_URL } from '../config/links';
import type { CatalogStats, ThemeMode, UiLang } from '../types/catalog';
import { getMsg } from '../utils/i18n';

const faviconUrl = `${import.meta.env.BASE_URL}favicon.svg`;
const hasDistinctLandingUrl = LANDING_PAGE_URL !== APP_REPO_URL;

const props = defineProps<{
  uiLang: UiLang;
  theme: ThemeMode;
  stats: CatalogStats | null;
}>();

const emit = defineEmits<{
  toggleLang: [];
  toggleTheme: [];
}>();
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-(--sr-border) backdrop-blur-md"
    style="background: var(--sr-header-bg)"
  >
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap sm:px-6">
      <a href="./" class="flex min-w-0 items-center gap-3 text-(--sr-ink-strong) no-underline">
        <img :src="faviconUrl" alt="SakuraUta" width="30" height="30" class="h-7.5 w-7.5 shrink-0" />
        <div class="flex min-w-0 flex-col leading-tight">
          <span class="truncate text-base font-extrabold tracking-tight">SakuraUta Lyrics</span>
          <span class="truncate text-xs font-medium text-(--sr-subtle)">{{ getMsg(props.uiLang).brandSub }}</span>
        </div>
      </a>

      <div class="flex shrink-0 items-center gap-2 whitespace-nowrap">
        <span
          v-if="props.stats"
          class="tabular hidden items-center rounded-full border border-(--sr-border-rose) bg-(--sr-rose-50) px-3 py-1 text-xs font-bold text-(--sr-rose-700) md:inline-flex"
        >
          {{
            getMsg(props.uiLang).statsSummary(
              props.stats.uniqueSongs,
              props.stats.languagePairCount,
              props.stats.totalSuta
            )
          }}
        </span>

        <a
          v-if="hasDistinctLandingUrl"
          :href="LANDING_PAGE_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="sr-btn-outline hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold no-underline sm:inline-flex"
        >
          <span>{{ getMsg(props.uiLang).navLanding }}</span>
          <ExternalLink :size="12" />
        </a>

        <a
          :href="APP_REPO_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="sr-btn-outline hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold no-underline sm:inline-flex"
        >
          <span>SakuraUta</span>
          <ExternalLink :size="12" />
        </a>

        <a
          :href="LYRICS_REPO_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="sr-btn-outline inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold no-underline"
        >
          <span>GitHub</span>
        </a>

        <button
          type="button"
          class="sr-btn-outline inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold"
          :aria-label="props.uiLang === 'zh' ? 'Switch to English' : '切换为中文'"
          @click="emit('toggleLang')"
        >
          <Languages :size="13" />
          <span>{{ props.uiLang === 'zh' ? 'EN' : '中文' }}</span>
        </button>

        <button
          type="button"
          class="sr-btn-outline inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5"
          :aria-label="props.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="emit('toggleTheme')"
        >
          <Moon v-if="props.theme === 'dark'" :size="15" />
          <Sun v-else :size="15" />
        </button>
      </div>
    </div>
  </header>
</template>
