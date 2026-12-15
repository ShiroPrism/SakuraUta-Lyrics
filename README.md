English | [简体中文](README.zh-CN.md)

# SakuraUta Lyrics

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE)

Curated cross-language `.suta` Lyric Study Bundles (bilingual LRC + Schema v4 paragraph grammar analysis + external audio sources) and standalone bilingual `.lrc` lyrics for [SakuraUta](https://github.com/ShiroPrism/SakuraUta).

---

## Search & Download

- **Static Search Site (GitHub Pages)**: [https://github.shiroprism.com/SakuraUta-Lyrics/](https://github.shiroprism.com/SakuraUta-Lyrics/)
  - Built with **Vite + Vue 3 + TypeScript + Tailwind CSS v4** (`web/`), featuring a 2D **Source Language × Target Language** filter matrix and quick presets.
  - Search by song title or artist (supports Hiragana / Katakana normalization, click-to-filter artist), filter by external audio source, and share filtered views via URL query params.
  - Switch between all available translations directly inside the preview drawer, download single `.suta` / `.lrc` files, or batch-pack selected tracks into a client-side ZIP.
  - Open the **Pack Download Center** for 25-track Starter Packs and one-click Full Language Archives (`.suta` / `.lrc`).
- **Starter Packs (25 curated songs)**:
  - [`SakuraUta-Starter-Pack-zh-CN-25.zip`](site/packs/SakuraUta-Starter-Pack-zh-CN-25.zip) (Japanese → Simplified Chinese, with NetEase Cloud Music + YouTube sources)
  - [`SakuraUta-Starter-Pack-en-25.zip`](site/packs/SakuraUta-Starter-Pack-en-25.zip) (Japanese → English, with NetEase Cloud Music + YouTube sources)

### Quick Usage

1. Download the `.suta` bundles you want (recommended, as SakuraUta reads their grammar analysis and external audio declarations) or `.lrc` files from the [search site](https://github.shiroprism.com/SakuraUta-Lyrics/), or extract a Starter Pack / Full Catalog ZIP from the Pack Download Center.
2. Open **SakuraUta → Settings → Library**, add the folder containing these files as a **Lyrics Folder**, and click **Save & Index**.
3. Even without local audio files, external NetEase Cloud Music / YouTube source declarations inside `.suta` stream and cache audio automatically for immediate listening and study.

---

## Catalog Layout

All bundles are organized under `<source>-to-<target>` language-pair directories (`1,594` unique songs, `4` source languages `ja`/`en`/`ko`/`zh`, `21` language pairs, `3,453` `.suta` bundles, and `3,453` `.lrc` files):

```text
catalog/
  ja-to-zh-CN/     # Japanese → Simplified Chinese (1,416 tracks)
  ja-to-en/        # Japanese → English (1,416 tracks)
  ja-to-ko/        # Japanese → Korean (221 tracks)
  ja-to-de/ ...    # 10 additional Japanese target showcases (de/es/fr/id/it/pt/ru/th/uk/vi, 2 tracks each)
  en-to-zh-CN/     # English → Simplified Chinese (154 tracks)
  en-to-ja/        # English → Japanese (154 tracks)
  ko-to-zh-CN/     # Korean → Simplified Chinese (12 tracks)
  ko-to-en/        # Korean → English (12 tracks)
  ko-to-ja/        # Korean → Japanese (12 tracks)
  zh-to-en/        # Chinese → English (12 tracks)
  zh-to-ja/        # Chinese → Japanese (12 tracks)
  zh-to-ko/        # Chinese → Korean (12 tracks)
```

---

## Local Scripts & Frontend Development

Catalog validation and build scripts rely solely on built-in Node.js (v20+ / v24+) modules with zero `npm install` dependencies for catalog PRs:

```bash
node scripts/validate-catalog.mjs       # Validate all .suta Schema v4 bundles & 1:1 .lrc pairing
node scripts/build-catalog.mjs          # Build site/data/catalog.json and lightweight site/data/stats.json
node scripts/build-starter-packs.mjs    # Build 25-song starter packs & full archives (pairs with ≥ 10 tracks)
node scripts/dev-server.mjs             # Preview built search site locally (http://127.0.0.1:4173)
```

Search frontend development (`web/`):

```bash
npm --prefix web install
npm --prefix web run dev                # Start Vite HMR dev server
npm --prefix web run typecheck          # Run TypeScript check (vue-tsc)
npm --prefix web run build              # Build production static assets to web/dist/
```

Sync incremental updates from a local source folder (read-only copy; source folder is never modified):

```bash
node scripts/import-from-source.mjs --source "F:\Music\suta-lrc"
```

---

## Contributing

- **Pull Requests Welcome**: Generate `.suta` and `.lrc` pairs using SakuraUta's translation & grammar-profiling skills ([ShiroPrism/make-skills](https://github.com/ShiroPrism/make-skills)) and place them under `catalog/<src>-to-<target>/{suta,lrc}/`. Pull requests are automatically validated by GitHub Actions (`node scripts/validate-catalog.mjs`).

## License & Disclaimer

- **Data License**: The bilingual translations, grammar breakdowns, and structured annotations in this repository (Copyright © 2026 ShiroPrism) are licensed under the **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](LICENSE)** license. They are provided strictly for personal language learning, exchange, and non-commercial research; unauthorized commercial redistribution or resale is prohibited.
- **Original Lyrics Copyright & Takedown Disclaimer**: All original lyric texts included in the dataset remain the sole copyright of their respective lyricists, composers, publishers, and rights management organizations, and this repository hosts no audio files. This project provides aligned annotations solely for foreign language study and research; if any rights holder objects or identifies a copyright issue, please open a [GitHub Issue](https://github.com/ShiroPrism/SakuraUta-Lyrics/issues) or contact the repository maintainer by email, and the corresponding entry will be removed promptly upon verification.
- **Related Repositories**: The [SakuraUta](https://github.com/ShiroPrism/SakuraUta) desktop client is licensed under **GNU GPL v3.0 (`GPL-3.0-only`)**, and the accompanying Agent Skill workflows and `.suta` Schema specifications ([ShiroPrism/make-skills](https://github.com/ShiroPrism/make-skills)) are licensed under the **MIT License**.
