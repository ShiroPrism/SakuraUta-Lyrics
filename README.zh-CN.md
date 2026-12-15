[English](README.md) | 简体中文

# SakuraUta Lyrics

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE)

为 [SakuraUta](https://github.com/ShiroPrism/SakuraUta) 整理的跨语种 `.suta` 歌词学习包（双语时间轴 LRC + Schema v4 段落语法解析 + 外链音源声明）与独立双语 `.lrc` 歌词仓库。

---

## 在线检索与打包下载

- **在线搜索站（GitHub Pages）**：[https://github.shiroprism.com/SakuraUta-Lyrics/](https://github.shiroprism.com/SakuraUta-Lyrics/)
  - 基于 **Vite + Vue 3 + TypeScript + Tailwind CSS v4** 构建（位于 `web/`），支持「原曲语种 × 译文语种」二维联动筛选与常用方向快捷入口。
  - 支持按歌名、歌手检索（支持平假名 / 片假名混搜与点击歌手名快捷过滤）、外链音源筛选与 URL 参数同步分享。
  - 支持预览抽屉内即时切换同一曲目的全部可用译本方向、单首下载 `.suta` / `.lrc`，以及勾选多首客户端打包下载 ZIP。
  - 顶栏「打包下载中心」支持一键下载 **25 首开箱体验包**与各语种整库压缩包（`.suta` / `.lrc`）。
- **开箱体验包（Starter Packs，25 首精选）**：
  - [`SakuraUta-Starter-Pack-zh-CN-25.zip`](site/packs/SakuraUta-Starter-Pack-zh-CN-25.zip)（日译简中，含网易云 + YouTube 双外链）
  - [`SakuraUta-Starter-Pack-en-25.zip`](site/packs/SakuraUta-Starter-Pack-en-25.zip)（日译英，含网易云 + YouTube 双外链）

### 使用方法

1. 在[在线搜索站](https://github.shiroprism.com/SakuraUta-Lyrics/)下载需要的 `.suta`（推荐，SakuraUta 内含语法解析与外链音源）或 `.lrc` 文件（或直接在打包下载中心获取 25 首体验包 / 整库压缩包解压）。
2. 在 **SakuraUta** 的「设置 → 媒体库」中将存放这些文件的目录添加为**歌词文件夹**，点击「保存并索引」。
3. 若曲库中没有本地音频，`.suta` 内的网易云 / YouTube 外链声明会自动以在线流式播放与缓存供音，开箱即听即学。

---

## 曲库目录结构

所有词包按 `<source>-to-<target>` 语种方向命名存放（当前共收录 `1,594` 首独立曲目、覆盖日/英/韩/中 `4` 种原曲语种、`21` 组语种方向、`3,453` 份 `.suta` 与 `3,453` 份 `.lrc`）：

```text
catalog/
  ja-to-zh-CN/     # 日语 → 简体中文（1,416 首）
  ja-to-en/        # 日语 → 英文（1,416 首）
  ja-to-ko/        # 日语 → 韩文（221 首）
  ja-to-de/ ...    # 其余 10 个日语多语种样本（de/es/fr/id/it/pt/ru/th/uk/vi，各 2 首）
  en-to-zh-CN/     # 英语 → 简体中文（154 首）
  en-to-ja/        # 英语 → 日文（154 首）
  ko-to-zh-CN/     # 韩语 → 简体中文（12 首）
  ko-to-en/        # 韩语 → 英文（12 首）
  ko-to-ja/        # 韩语 → 日文（12 首）
  zh-to-en/        # 中文 → 英文（12 首）
  zh-to-ja/        # 中文 → 日文（12 首）
  zh-to-ko/        # 中文 → 韩文（12 首）
```

---

## 本地脚本与前端开发

曲库校验与构建脚本仅依赖 Node.js（v20+ / v24+）内置模块，曲库 PR 无需安装任何 npm 依赖：

```bash
node scripts/validate-catalog.mjs       # 校验全部 .suta Schema v4 与 .lrc 1:1 配对
node scripts/build-catalog.mjs          # 生成搜索索引 site/data/catalog.json 与轻量清单 site/data/stats.json
node scripts/build-starter-packs.mjs    # 生成 25 首开箱体验包与整库 ZIP（曲目数 ≥ 10 的方向自动打包）
node scripts/dev-server.mjs             # 预览构建后的站点（http://127.0.0.1:4173）
```

前端搜索站开发（位于 `web/`）：

```bash
npm --prefix web install
npm --prefix web run dev                # 启动 Vite 热更新开发服务器
npm --prefix web run typecheck          # TypeScript 类型检查
npm --prefix web run build              # 构建静态产物至 web/dist/
```

从本地源目录同步增量更新（仅只读拷贝，不修改源目录）：

```bash
node scripts/import-from-source.mjs --source "F:\Music\suta-lrc"
```

---

## 贡献指南

- **欢迎 PR**：可使用 SakuraUta 配套的翻译与语法侧写 Skill（[ShiroPrism/make-skills](https://github.com/ShiroPrism/make-skills)）生成 `.suta` 与 `.lrc`，放到对应 `catalog/<src>-to-<target>/{suta,lrc}/` 下；PR 会由 GitHub Actions 自动执行 `node scripts/validate-catalog.mjs` 校验格式与配对完整性。

## 开源协议与免责声明

- **数据许可**：本仓库中的双语译文、语法解析与结构化标注数据（Copyright © 2026 ShiroPrism）采用 **[CC BY-NC-SA 4.0](LICENSE)** 协议发布，仅限个人外语学习、交流与非商业研究使用，禁止未经授权的商业搬运与售卖。
- **原歌词版权与免责声明**：数据集中包含的原始歌词文本版权归原词曲作者、发行方及所属版权管理机构所有，本仓库不托管任何音频文件。本项目仅出于外语学习与研究目的提供对齐标注；如涉及版权问题，请通过 [GitHub Issue](https://github.com/ShiroPrism/SakuraUta-Lyrics/issues) 或仓库维护者邮箱联系，核实后将第一时间下架对应条目。
- **关联仓库协议**：[SakuraUta](https://github.com/ShiroPrism/SakuraUta) 客户端主程序采用 **GNU GPL v3.0 (`GPL-3.0-only`)** 开源；配套 Agent Skill 工作流与 `.suta` Schema 规范（[ShiroPrism/make-skills](https://github.com/ShiroPrism/make-skills)）采用 **MIT** 协议开源。
