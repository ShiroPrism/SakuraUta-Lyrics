const I18N = {
  zh: {
    brandSub: '.suta 学习包与双语歌词曲库',
    navApp: 'SakuraUta 主程序',
    heroTitle: '开箱即用的双语歌词与段落语法学习包',
    heroDesc:
      '搜索并下载适配 SakuraUta 的 .suta 歌词学习包（内含双语时间轴、Schema v4 段落语法解析与网易云 / YouTube 外链音源），也提供纯双语 .lrc 文件。下载后放入「设置 → 媒体库 → 歌词文件夹」即可听歌学习。',
    starterLabel: '新手 25 首精选开箱体验包（含双平台外链）：',
    fullPackLabel: '一键下载全部歌曲压缩包（按语种整库打包）：',
    fullPackUnit: '首',
    fullPackSutaBtn: (mb) => `下载全部 .suta (${mb} MB)`,
    fullPackLrcBtn: (mb) => `下载全部 .lrc (${mb} MB)`,
    searchPlaceholder: '搜索歌名或歌手（按 / 聚焦，支持平/片假名混搜）…',
    sourceAll: '全部音源',
    sourceNetease: '含网易云外链',
    sourceYoutube: '含 YouTube 外链',
    sourceBoth: '双平台均可用',
    sortArtist: '按歌手 A–Z',
    sortTitle: '按歌名 A–Z',
    sortBlocks: '按语法段数',
    selectPage: '全选当前已加载',
    emptyText: '没有找到匹配的歌曲，试试更换关键词或切换语言筛选。',
    loadMore: '加载更多',
    selectedSuffix: '首已选',
    clearSelection: '清空',
    batchLrc: '打包下载 .lrc (ZIP)',
    batchSuta: '打包下载 .suta (ZIP)',
    tabGrammar: '语法与段落解析',
    tabLrc: '双语 LRC 歌词',
    downloadLrc: '下载 .lrc',
    downloadSuta: '下载 .suta',
    preview: '预览',
    allLangs: '全部',
    otherLangs: '其他语种…',
    netease: '网易云',
    youtube: 'YouTube',
    blocksUnit: '段解析',
    linesUnit: '行',
    matchedCount: (shown, total) => `共 ${total.toLocaleString()} 首匹配（当前显示 ${shown.toLocaleString()} 首）`,
    statsPill: (s) => `${s.uniqueSongs.toLocaleString()} 曲 · ${s.totalSuta.toLocaleString()} 份词包`,
    loading: '加载中…',
    noGrammarBlocks: '暂无可展示的语法解析段落。',
    packLabel: (p) =>
      `${p.id === 'ja-to-zh-CN' ? '简中版 25 首体验包' : '英文版 25 首体验包'} (${(p.bytes / 1024).toFixed(0)} KB)`,
    packingProgress: (done, total) => `正在打包 ${done} / ${total}…`,
    packFailed: '打包失败，请稍后重试。',
    footerLicense:
      '脚本与网页代码以 MIT License 开源；歌词正文版权归原词曲作者及版权方所有，仅用于语言学习与个人交流，不托管音频文件。如有版权方要求下架，请提交 GitHub Issue 处理。'
  },
  en: {
    brandSub: '.suta Study Bundles & Bilingual LRC Catalog',
    navApp: 'SakuraUta App',
    heroTitle: 'Ready-to-Use Bilingual Lyrics & Grammar Study Bundles',
    heroDesc:
      'Search and download .suta Lyric Study Bundles (bilingual timed lyrics, Schema v4 paragraph grammar analysis, and NetEase / YouTube audio sources) or standalone bilingual .lrc files for SakuraUta.',
    starterLabel: '25-Song Curated Starter Packs (NetEase + YouTube):',
    fullPackLabel: 'Download Complete Catalog Archives (ZIP):',
    fullPackUnit: 'tracks',
    fullPackSutaBtn: (mb) => `Download All .suta (${mb} MB)`,
    fullPackLrcBtn: (mb) => `Download All .lrc (${mb} MB)`,
    searchPlaceholder: 'Search song title or artist (press / to focus, kana-insensitive)…',
    sourceAll: 'All Sources',
    sourceNetease: 'Has NetEase',
    sourceYoutube: 'Has YouTube',
    sourceBoth: 'NetEase + YouTube',
    sortArtist: 'Sort: Artist A–Z',
    sortTitle: 'Sort: Title A–Z',
    sortBlocks: 'Sort: Grammar Blocks',
    selectPage: 'Select Loaded',
    emptyText: 'No matching tracks found. Try another keyword or language filter.',
    loadMore: 'Load More',
    selectedSuffix: 'selected',
    clearSelection: 'Clear',
    batchLrc: 'Download .lrc (ZIP)',
    batchSuta: 'Download .suta (ZIP)',
    tabGrammar: 'Grammar Analysis',
    tabLrc: 'Bilingual LRC',
    downloadLrc: 'Download .lrc',
    downloadSuta: 'Download .suta',
    preview: 'Preview',
    allLangs: 'All',
    otherLangs: 'Other Languages…',
    netease: 'NetEase',
    youtube: 'YouTube',
    blocksUnit: 'blocks',
    linesUnit: 'lines',
    matchedCount: (shown, total) => `${total.toLocaleString()} matched (showing ${shown.toLocaleString()})`,
    statsPill: (s) => `${s.uniqueSongs.toLocaleString()} tracks · ${s.totalSuta.toLocaleString()} bundles`,
    loading: 'Loading…',
    noGrammarBlocks: 'No grammar blocks available.',
    packLabel: (p) =>
      `${p.id === 'ja-to-zh-CN' ? 'zh-CN 25-Track Starter' : 'English 25-Track Starter'} (${(p.bytes / 1024).toFixed(0)} KB)`,
    packingProgress: (done, total) => `Packing ${done} / ${total}…`,
    packFailed: 'Batch ZIP failed. Please retry.',
    footerLicense:
      'Scripts & site code are MIT-licensed. Lyrics remain the copyright of their respective owners and are shared solely for language study without hosting audio files. Copyright holders may open a GitHub Issue for prompt removal.'
  }
};

const PRIMARY_PAIRS = new Set(['ja-to-zh-CN', 'ja-to-en', 'ja-to-ko']);
const PAGE_SIZE = 60;

const state = {
  lang: localStorage.getItem('sakurauta-lyrics-ui-lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en'),
  theme: localStorage.getItem('sakurauta-lyrics-theme') || 'light',
  catalog: null,
  fullPackId: '',
  query: '',
  langFilter: 'all',
  sourceFilter: 'all',
  sortBy: 'artist',
  limit: PAGE_SIZE,
  filtered: [],
  selectedIds: new Set(),
  rowPairOverrides: new Map(),
  previewCache: new Map(),
  previewState: { song: null, pair: null, tab: 'grammar', bundle: null }
};

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.zh[key];
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function buildAssetUrl(pair, kind, songId) {
  const ext = kind === 'suta' ? '.suta' : '.lrc';
  return `./catalog/${encodeURIComponent(pair)}/${kind}/${encodeURIComponent(`${songId}${ext}`)}`;
}

function getActivePairForSong(song) {
  if (state.langFilter !== 'all' && song.variants[state.langFilter]) {
    return state.langFilter;
  }
  const override = state.rowPairOverrides.get(song.id);
  if (override && song.variants[override]) {
    return override;
  }
  const preferred = state.lang === 'zh' ? 'ja-to-zh-CN' : 'ja-to-en';
  if (song.variants[preferred]) {
    return preferred;
  }
  return Object.keys(song.variants)[0];
}

function formatPairBadge(pair) {
  const meta = state.catalog?.stats?.languagePairs?.find((p) => p.id === pair);
  if (meta) {
    return state.lang === 'zh' ? meta.labelZh : meta.labelEn;
  }
  return pair;
}

function applyThemeAndLang() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('theme-toggle').textContent = state.theme === 'dark' ? '☾' : '☀';
  document.getElementById('lang-toggle').textContent = state.lang === 'zh' ? 'EN' : '中文';

  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (typeof val === 'string') {
      el.textContent = val;
    }
  }
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = t(key);
    if (typeof val === 'string') {
      el.setAttribute('placeholder', val);
    }
  }

  if (state.catalog) {
    document.getElementById('global-stats-pill').textContent = t('statsPill')(state.catalog.stats);
    renderStarterPacks();
    renderFullPacks();
    renderLangPills();
    renderSongs();
    updateBatchBar();
  }
}

function renderStarterPacks() {
  const wrap = document.getElementById('starter-pack-buttons');
  wrap.innerHTML = '';
  for (const pack of state.catalog?.starterPacks || []) {
    const a = document.createElement('a');
    a.className = 'btn btn-brand btn-sm';
    a.href = pack.href;
    a.setAttribute('download', pack.fileName);
    a.textContent = t('packLabel')(pack);
    wrap.appendChild(a);
  }
}

function renderFullPacks() {
  const packs = state.catalog?.fullPacks || [];
  const section = document.getElementById('full-packs');
  if (packs.length === 0) {
    section.hidden = true;
    return;
  }
  section.hidden = false;
  const select = document.getElementById('full-pack-select');
  const preferredDefault = state.lang === 'zh' ? 'ja-to-zh-CN' : 'ja-to-en';
  if (!state.fullPackId || !packs.some((p) => p.id === state.fullPackId)) {
    state.fullPackId = packs.some((p) => p.id === preferredDefault) ? preferredDefault : packs[0].id;
  }

  select.innerHTML = '';
  for (const pack of packs) {
    const opt = document.createElement('option');
    opt.value = pack.id;
    const label = state.lang === 'zh' ? pack.labelZh : pack.labelEn;
    opt.textContent = `${label} (${pack.count.toLocaleString()} ${t('fullPackUnit')})`;
    opt.selected = pack.id === state.fullPackId;
    select.appendChild(opt);
  }

  const active = packs.find((p) => p.id === state.fullPackId) || packs[0];
  const dlLrc = document.getElementById('full-pack-dl-lrc');
  const dlSuta = document.getElementById('full-pack-dl-suta');
  dlLrc.href = active.lrc.href;
  dlLrc.setAttribute('download', active.lrc.fileName);
  dlLrc.textContent = t('fullPackLrcBtn')((active.lrc.bytes / 1048576).toFixed(2));
  dlSuta.href = active.suta.href;
  dlSuta.setAttribute('download', active.suta.fileName);
  dlSuta.textContent = t('fullPackSutaBtn')((active.suta.bytes / 1048576).toFixed(2));
}

function renderLangPills() {
  const wrap = document.getElementById('lang-pills');
  wrap.innerHTML = '';

  const pairs = state.catalog?.stats?.languagePairs || [];
  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = `pill-btn${state.langFilter === 'all' ? ' active' : ''}`;
  allBtn.textContent = `${t('allLangs')} (${state.catalog.stats.uniqueSongs.toLocaleString()})`;
  allBtn.addEventListener('click', () => {
    state.langFilter = 'all';
    state.limit = PAGE_SIZE;
    applyFilters();
  });
  wrap.appendChild(allBtn);

  const others = [];
  for (const pair of pairs) {
    if (!PRIMARY_PAIRS.has(pair.id)) {
      others.push(pair);
      continue;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-btn${state.langFilter === pair.id ? ' active' : ''}`;
    btn.textContent = `${state.lang === 'zh' ? pair.labelZh : pair.labelEn} (${pair.count.toLocaleString()})`;
    btn.addEventListener('click', () => {
      state.langFilter = pair.id;
      state.limit = PAGE_SIZE;
      applyFilters();
    });
    wrap.appendChild(btn);
  }

  if (others.length > 0) {
    const select = document.createElement('select');
    select.className = 'lang-more-select';
    select.setAttribute('aria-label', t('otherLangs'));

    const defOpt = document.createElement('option');
    defOpt.value = '';
    defOpt.textContent = `${t('otherLangs')} (${others.length})`;
    select.appendChild(defOpt);

    for (const pair of others) {
      const opt = document.createElement('option');
      opt.value = pair.id;
      opt.textContent = `${state.lang === 'zh' ? pair.labelZh : pair.labelEn} (${pair.count})`;
      if (state.langFilter === pair.id) {
        opt.selected = true;
      }
      select.appendChild(opt);
    }

    select.addEventListener('change', () => {
      state.langFilter = select.value || 'all';
      state.limit = PAGE_SIZE;
      applyFilters();
    });
    wrap.appendChild(select);
  }
}

function applyFilters() {
  if (!state.catalog) return;
  const q = normalizeText(state.query.trim());
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];

  const filtered = state.catalog.songs.filter((song) => {
    if (state.langFilter !== 'all' && !song.variants[state.langFilter]) {
      return false;
    }
    const activeSources = state.langFilter !== 'all' ? song.variants[state.langFilter].sources : song.sources;
    if (state.sourceFilter === 'netease' && !activeSources.includes('netease')) return false;
    if (state.sourceFilter === 'youtube' && !activeSources.includes('youtube')) return false;
    if (
      state.sourceFilter === 'both' &&
      (!activeSources.includes('netease') || !activeSources.includes('youtube'))
    ) {
      return false;
    }
    if (terms.length > 0) {
      const haystack = normalizeText(`${song.artist} ${song.title}`);
      for (const term of terms) {
        if (!haystack.includes(term)) return false;
      }
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (state.sortBy === 'title') {
      return a.title.localeCompare(b.title) || a.artist.localeCompare(b.artist);
    }
    if (state.sortBy === 'blocks') {
      const pa = getActivePairForSong(a);
      const pb = getActivePairForSong(b);
      return (b.variants[pb]?.blocks || 0) - (a.variants[pa]?.blocks || 0) || a.id.localeCompare(b.id);
    }
    return a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title);
  });

  state.filtered = filtered;
  renderLangPills();
  renderSongs();
}

function renderSongs() {
  const listEl = document.getElementById('song-list');
  const emptyEl = document.getElementById('empty-state');
  const loadMoreWrap = document.getElementById('load-more-wrap');
  const visible = state.filtered.slice(0, state.limit);

  document.getElementById('result-count').textContent = t('matchedCount')(visible.length, state.filtered.length);
  listEl.innerHTML = '';

  if (visible.length === 0) {
    emptyEl.hidden = false;
    loadMoreWrap.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  loadMoreWrap.hidden = visible.length >= state.filtered.length;

  const frag = document.createDocumentFragment();
  for (const song of visible) {
    const activePair = getActivePairForSong(song);
    const variant = song.variants[activePair];

    const row = document.createElement('div');
    row.className = 'song-row';
    row.setAttribute('role', 'listitem');

    const main = document.createElement('div');
    main.className = 'song-main';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'song-check';
    checkbox.checked = state.selectedIds.has(song.id);
    checkbox.setAttribute('aria-label', song.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        state.selectedIds.add(song.id);
      } else {
        state.selectedIds.delete(song.id);
      }
      updateBatchBar();
    });

    const info = document.createElement('div');
    info.className = 'song-info';

    const titleLine = document.createElement('div');
    titleLine.className = 'song-title-line';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'song-title';
    titleSpan.textContent = song.title;
    titleLine.appendChild(titleSpan);
    if (song.artist) {
      const artistSpan = document.createElement('span');
      artistSpan.className = 'song-artist';
      artistSpan.textContent = `— ${song.artist}`;
      titleLine.appendChild(artistSpan);
    }

    const metaLine = document.createElement('div');
    metaLine.className = 'song-meta-line';

    for (const pair of Object.keys(song.variants)) {
      const vChip = document.createElement('button');
      vChip.type = 'button';
      vChip.className = `variant-chip${pair === activePair ? ' active' : ''}`;
      vChip.textContent = formatPairBadge(pair);
      vChip.addEventListener('click', () => {
        state.rowPairOverrides.set(song.id, pair);
        if (state.langFilter !== 'all' && state.langFilter !== pair) {
          state.langFilter = 'all';
          applyFilters();
        } else {
          renderSongs();
        }
      });
      metaLine.appendChild(vChip);
    }

    if (variant.sources.includes('netease')) {
      const b = document.createElement('span');
      b.className = 'source-badge netease';
      b.textContent = t('netease');
      metaLine.appendChild(b);
    }
    if (variant.sources.includes('youtube')) {
      const b = document.createElement('span');
      b.className = 'source-badge youtube';
      b.textContent = t('youtube');
      metaLine.appendChild(b);
    }

    const metric = document.createElement('span');
    metric.className = 'metric-text';
    metric.textContent = `${variant.blocks} ${t('blocksUnit')} · ${variant.lines} ${t('linesUnit')} · ${(variant.sutaBytes / 1024).toFixed(1)} KB`;
    metaLine.appendChild(metric);

    info.appendChild(titleLine);
    info.appendChild(metaLine);
    main.appendChild(checkbox);
    main.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'song-actions';

    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'btn btn-ghost btn-sm';
    previewBtn.textContent = t('preview');
    previewBtn.addEventListener('click', () => void openPreview(song, activePair));

    const dlLrc = document.createElement('a');
    dlLrc.className = 'btn btn-outline btn-sm';
    dlLrc.href = buildAssetUrl(activePair, 'lrc', song.id);
    dlLrc.setAttribute('download', `${song.id}.lrc`);
    dlLrc.textContent = '.lrc';

    const dlSuta = document.createElement('a');
    dlSuta.className = 'btn btn-brand btn-sm';
    dlSuta.href = buildAssetUrl(activePair, 'suta', song.id);
    dlSuta.setAttribute('download', `${song.id}.suta`);
    dlSuta.textContent = '.suta';

    actions.appendChild(previewBtn);
    actions.appendChild(dlLrc);
    actions.appendChild(dlSuta);

    row.appendChild(main);
    row.appendChild(actions);
    frag.appendChild(row);
  }
  listEl.appendChild(frag);
}

function updateBatchBar() {
  const bar = document.getElementById('batch-bar');
  const count = state.selectedIds.size;
  document.getElementById('batch-count').textContent = String(count);
  bar.hidden = count === 0;
}

async function openPreview(song, pair) {
  const modal = document.getElementById('preview-modal');
  modal.hidden = false;
  state.previewState = { song, pair, tab: 'grammar', bundle: null };

  document.getElementById('preview-title').textContent = song.title;
  document.getElementById('preview-subtitle').textContent = `${song.artist || ''} · ${formatPairBadge(pair)}`;
  document.getElementById('preview-dl-suta').href = buildAssetUrl(pair, 'suta', song.id);
  document.getElementById('preview-dl-suta').setAttribute('download', `${song.id}.suta`);
  document.getElementById('preview-dl-lrc').href = buildAssetUrl(pair, 'lrc', song.id);
  document.getElementById('preview-dl-lrc').setAttribute('download', `${song.id}.lrc`);
  document.getElementById('preview-sources').innerHTML = '';
  document.getElementById('preview-body').textContent = t('loading');
  updatePreviewTabs();

  const cacheKey = `${pair}/${song.id}`;
  let bundle = state.previewCache.get(cacheKey);
  if (!bundle) {
    const res = await fetch(buildAssetUrl(pair, 'suta', song.id));
    bundle = await res.json();
    state.previewCache.set(cacheKey, bundle);
  }
  if (state.previewState.song?.id !== song.id || state.previewState.pair !== pair) return;
  state.previewState.bundle = bundle;
  renderPreviewSources(bundle);
  renderPreviewBody();
}

function renderPreviewSources(bundle) {
  const wrap = document.getElementById('preview-sources');
  wrap.innerHTML = '';
  const netease = bundle.audioSources?.netease || [];
  const youtube = bundle.audioSources?.youtube || [];
  for (const url of netease) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = `${t('netease')}: ${url}`;
    wrap.appendChild(a);
  }
  for (const url of youtube) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = `${t('youtube')}: ${url}`;
    wrap.appendChild(a);
  }
}

function updatePreviewTabs() {
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === state.previewState.tab);
  }
}

function renderPreviewBody() {
  const body = document.getElementById('preview-body');
  const bundle = state.previewState.bundle;
  if (!bundle) return;

  if (state.previewState.tab === 'lrc') {
    const pre = document.createElement('pre');
    pre.className = 'lrc-pre';
    pre.textContent = (bundle.lrc || []).join('\n');
    body.innerHTML = '';
    body.appendChild(pre);
    return;
  }

  const grammar = bundle.grammar || {};
  const blocks = grammar.blocks || [];
  if (blocks.length === 0) {
    body.textContent = t('noGrammarBlocks');
    return;
  }

  const muByOcc = new Map();
  for (const mu of grammar.meaningUnits || []) {
    for (const occ of mu.occurrences || []) {
      muByOcc.set(occ.occurrenceId, mu.text);
    }
  }

  const phrasesByBlock = new Map();
  for (const ph of grammar.phrases || []) {
    for (const occ of ph.occurrences || []) {
      if (!phrasesByBlock.has(occ.blockId)) {
        phrasesByBlock.set(occ.blockId, []);
      }
      phrasesByBlock.get(occ.blockId).push(ph);
    }
  }

  const frag = document.createDocumentFragment();
  blocks.forEach((block, index) => {
    const card = document.createElement('div');
    card.className = 'grammar-block';

    const head = document.createElement('div');
    head.className = 'grammar-block-head';
    head.textContent = `#${index + 1} (${block.blockId || ''})`;
    card.appendChild(head);

    const meanings = (block.meaning?.parts || [])
      .map((p) => muByOcc.get(p.meaningUnitOccurrenceId))
      .filter(Boolean);
    if (meanings.length > 0) {
      const p = document.createElement('p');
      p.className = 'grammar-meaning';
      p.textContent = meanings.join(' ');
      card.appendChild(p);
    }

    const blockPhrases = phrasesByBlock.get(block.blockId) || [];
    if (blockPhrases.length > 0) {
      const list = document.createElement('div');
      list.className = 'phrase-list';
      for (const ph of blockPhrases) {
        const item = document.createElement('div');
        item.className = 'phrase-item';

        const surf = document.createElement('span');
        surf.className = 'phrase-surface';
        surf.textContent = ph.surface || '';
        item.appendChild(surf);

        if (ph.gloss) {
          const gloss = document.createElement('span');
          gloss.className = 'phrase-gloss';
          gloss.textContent = ph.gloss;
          item.appendChild(gloss);
        }

        if (ph.explanation) {
          const exp = document.createElement('p');
          exp.className = 'phrase-exp';
          exp.textContent = ph.explanation;
          item.appendChild(exp);
        }

        list.appendChild(item);
      }
      card.appendChild(list);
    }

    frag.appendChild(card);
  });

  body.innerHTML = '';
  body.appendChild(frag);
}

// Lightweight pure-JS CRC32 + Store ZIP builder (UTF-8 bit 11) for batch downloads
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildClientZip(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 11;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    centralParts.push(central);
    offset += local.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, end], { type: 'application/zip' });
}

async function downloadBatch(kind) {
  const selectedSongs = state.catalog.songs.filter((s) => state.selectedIds.has(s.id));
  if (selectedSongs.length === 0) return;

  const statusEl = document.getElementById('batch-status');
  const btnSuta = document.getElementById('batch-download-suta');
  const btnLrc = document.getElementById('batch-download-lrc');
  btnSuta.disabled = true;
  btnLrc.disabled = true;

  try {
    const ext = kind === 'suta' ? '.suta' : '.lrc';
    const entries = [];
    let done = 0;
    const queue = [...selectedSongs];

    const worker = async () => {
      while (queue.length > 0) {
        const song = queue.shift();
        const pair = getActivePairForSong(song);
        const res = await fetch(buildAssetUrl(pair, kind, song.id));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = new Uint8Array(await res.arrayBuffer());
        entries.push({ name: `${pair}/${song.id}${ext}`, data });
        done += 1;
        statusEl.textContent = t('packingProgress')(done, selectedSongs.length);
      }
    };

    await Promise.all(Array.from({ length: Math.min(6, selectedSongs.length) }, () => worker()));

    const blob = buildClientZip(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SakuraUta-Lyrics-${kind}-${selectedSongs.length}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    statusEl.textContent = '';
  } catch {
    statusEl.textContent = t('packFailed');
  } finally {
    btnSuta.disabled = false;
    btnLrc.disabled = false;
  }
}

function wireEvents() {
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  let searchTimer = null;
  let isComposing = false;

  const commitSearch = () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = searchInput.value;
      state.limit = PAGE_SIZE;
      applyFilters();
    }, 100);
  };

  searchInput.addEventListener('compositionstart', () => {
    isComposing = true;
    clearTimeout(searchTimer);
  });

  searchInput.addEventListener('compositionend', () => {
    isComposing = false;
    searchClear.hidden = searchInput.value.length === 0;
    commitSearch();
  });

  searchInput.addEventListener('input', (e) => {
    searchClear.hidden = searchInput.value.length === 0;
    if (isComposing || e.isComposing) {
      return;
    }
    commitSearch();
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.hidden = true;
    state.query = '';
    state.limit = PAGE_SIZE;
    applyFilters();
    searchInput.focus();
  });

  document.getElementById('full-pack-select').addEventListener('change', (e) => {
    state.fullPackId = e.target.value;
    renderFullPacks();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput && document.getElementById('preview-modal').hidden) {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'Escape' && !document.getElementById('preview-modal').hidden) {
      document.getElementById('preview-modal').hidden = true;
    }
  });

  document.getElementById('source-filter').addEventListener('change', (e) => {
    state.sourceFilter = e.target.value;
    state.limit = PAGE_SIZE;
    applyFilters();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    applyFilters();
  });

  document.getElementById('load-more-btn').addEventListener('click', () => {
    state.limit += PAGE_SIZE;
    renderSongs();
  });

  document.getElementById('select-visible-btn').addEventListener('click', () => {
    for (const song of state.filtered.slice(0, state.limit)) {
      state.selectedIds.add(song.id);
    }
    renderSongs();
    updateBatchBar();
  });

  document.getElementById('batch-clear-btn').addEventListener('click', () => {
    state.selectedIds.clear();
    renderSongs();
    updateBatchBar();
  });

  document.getElementById('batch-download-suta').addEventListener('click', () => void downloadBatch('suta'));
  document.getElementById('batch-download-lrc').addEventListener('click', () => void downloadBatch('lrc'));

  document.getElementById('lang-toggle').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('sakurauta-lyrics-ui-lang', state.lang);
    applyThemeAndLang();
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('sakurauta-lyrics-theme', state.theme);
    applyThemeAndLang();
  });

  document.getElementById('preview-close').addEventListener('click', () => {
    document.getElementById('preview-modal').hidden = true;
  });

  document.getElementById('preview-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.hidden = true;
    }
  });

  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      state.previewState.tab = btn.getAttribute('data-tab');
      updatePreviewTabs();
      renderPreviewBody();
    });
  }
}

async function init() {
  wireEvents();
  applyThemeAndLang();
  const res = await fetch('./data/catalog.json');
  state.catalog = await res.json();
  applyThemeAndLang();
  applyFilters();
}

void init();
