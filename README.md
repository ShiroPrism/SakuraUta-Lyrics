English | [简体中文](README.zh-CN.md)

# SakuraUta Lyrics

Curated `.suta` Lyric Study Bundles (bilingual LRC + Schema v4 paragraph grammar analysis + external audio sources) and standalone bilingual `.lrc` lyrics for [SakuraUta](https://github.com/ShiroPrism/SakuraUta).

---

## Search & Download

- **Static Search Site (GitHub Pages)**: [https://shiroprism.github.io/SakuraUta-Lyrics/](https://shiroprism.github.io/SakuraUta-Lyrics/)
  - Search by song title or artist (supports Hiragana / Katakana normalization) and filter by language pair or external audio source.
  - Download single `.suta` / `.lrc` files, preview bilingual lyrics and grammar points online, or select multiple songs to download as a custom ZIP archive.
  - **One-click Full Catalog ZIP downloads** per language pair (`.suta` / `.lrc`).
- **Starter Packs (25 curated songs)**:
  - [`SakuraUta-Starter-Pack-zh-CN-25.zip`](site/packs/SakuraUta-Starter-Pack-zh-CN-25.zip) (Japanese → Simplified Chinese, with NetEase Cloud Music + YouTube sources)
  - [`SakuraUta-Starter-Pack-en-25.zip`](site/packs/SakuraUta-Starter-Pack-en-25.zip) (Japanese → English, with NetEase Cloud Music + YouTube sources)

### Quick Usage

1. Download the `.suta` bundles you want (recommended, as SakuraUta reads their grammar analysis and external audio declarations) or `.lrc` files from the [search site](https://shiroprism.github.io/SakuraUta-Lyrics/), or extract a Starter Pack / Full Catalog ZIP above.
2. Open **SakuraUta → Settings → Library**, add the folder containing these files as a **Lyrics Folder**, and click **Save & Index**.
3. Even without local audio files, external NetEase Cloud Music / YouTube source declarations inside `.suta` stream and cache audio automatically for immediate listening and study.

---

## Catalog Layout

All bundles are organized under intuitive `<source>-to-<target>` language-pair directories (`1,401` unique songs, `13` language pairs, `2,922` `.suta` bundles, and `2,922` `.lrc` files):

```text
catalog/
  ja-to-zh-CN/
    suta/          # 1,401 Japanese → Simplified Chinese .suta bundles
    lrc/           # 1,401 Japanese → Simplified Chinese bilingual .lrc files
  ja-to-en/
    suta/          # 1,401 Japanese → English .suta bundles
    lrc/           # 1,401 Japanese → English bilingual .lrc files
  ja-to-ko/
    suta/          # 110 Japanese → Korean .suta bundles
    lrc/           # 110 Japanese → Korean bilingual .lrc files
  ja-to-de/        # 10 additional showcase languages (de/es/fr/id/it/pt/ru/th/uk/vi, 1 song each)
  ...
```

---

## Local Scripts & Validation

Uses only built-in Node.js (v20+ / v24+) modules with zero `npm install` dependencies:

```bash
node scripts/validate-catalog.mjs       # Validate all .suta Schema v4 bundles & 1:1 .lrc pairing
node scripts/build-catalog.mjs          # Build static search index site/data/catalog.json
node scripts/build-starter-packs.mjs    # Build 25-song starter pack ZIP archives
node scripts/dev-server.mjs             # Preview static search site locally (default http://127.0.0.1:4173)
```

Sync incremental updates from a local source folder (read-only copy; source folder is never modified):

```bash
node scripts/import-from-source.mjs --source "F:\Music\suta-lrc"
```

---

## Contributing & Copyright Notice

- **Pull Requests Welcome**: Generate `.suta` and `.lrc` pairs using SakuraUta's translation & grammar-profiling Skill and place them under `catalog/<src>-to-<target>/{suta,lrc}/`. Pull requests are automatically validated by GitHub Actions (`node scripts/validate-catalog.mjs`).
- **License & Takedown Notice**: Scripts and static site source code in this repository are licensed under the [MIT License](LICENSE). Lyric texts remain the copyright of their respective authors and rights holders; this repository is provided solely for language learning and personal study and hosts no audio files. If a rights holder requests removal of specific tracks, please open an issue or contact the maintainer and they will be removed promptly upon verification.
