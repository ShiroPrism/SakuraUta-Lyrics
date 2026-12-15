# 0001. Vite + Vue Search SPA Isolation & Lightweight CatalogManifest

Date: 2026-12-15
Status: accepted

## Context

`SakuraUta-Lyrics` evolved from a Japanese-only lyric archive (13 target languages) into a 21-pair cross-language corpus spanning 4 source languages (`ja`, `en`, `ko`, `zh`). The legacy hand-written `site/index.html` + `app.js` could no longer ergonomically filter 2D `Source Language × Target Language` combinations or switch track variants inside previews, while `SakuraUta-Landing-Page` still hardcoded stale counts (`1,401`) instead of syncing live metrics. At the same time, catalog contributors submitting PRs under `catalog/` should not be forced to install frontend npm dependencies just to validate `.suta` and `.lrc` files.

## Decision

1. Isolate the modern search SPA (Vite + Vue 3 + TypeScript + Tailwind CSS v4) inside `web/`, while keeping all root `scripts/*.mjs` strictly zero-dependency built-in Node ESM so `validate.yml` runs on PRs without `npm install`.
2. Emit a dedicated lightweight `site/data/stats.json` (`CatalogManifest`, < 3 KB) alongside the full `site/data/catalog.json` during catalog builds so external consumers like `SakuraUta-Landing-Page` can fetch real-time counts at runtime without downloading the ~500+ KB full track index.
3. Organize discovery in `web/` around a reactive 2D `Source Language × Target Language` filter matrix with live cross-filtered counts and in-drawer variant switching.

## Consequences

- `validate.yml` stays fast and dependency-free for catalog PRs, while `pages.yml` builds `web/` and assembles `web/dist/`, `site/data/`, `site/packs/`, and `catalog/` into `_site/`.
- Any change to `stats.json` fields must remain backward-compatible with `SakuraUta-Landing-Page`'s `catalogStats.ts` runtime validator.
- Future language pairs added under `catalog/<src>-to-<target>/` are automatically discovered by `build-catalog.mjs`, `build-starter-packs.mjs`, and the `web/` 2D matrix without hardcoding pair lists.
