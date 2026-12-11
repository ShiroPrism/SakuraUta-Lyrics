[English](README.md) | 简体中文

# SakuraUta Lyrics

为 [SakuraUta](https://github.com/ShiroPrism/SakuraUta) 整理的 `.suta` 歌词学习包（双语时间轴 LRC + Schema v4 段落语法解析 + 外链音源声明）与独立双语 `.lrc` 歌词仓库。

---

## 在线检索与打包下载

- **静态搜索站（GitHub Pages）**：[https://shiroprism.github.io/SakuraUta-Lyrics/](https://shiroprism.github.io/SakuraUta-Lyrics/)
  - 支持按歌名、歌手检索（支持平假名 / 片假名混搜）、语种方向与外链音源筛选。
  - 支持单首下载 `.suta` / `.lrc`、在线预览双语歌词与语法要点、勾选多首打包下载。
  - 支持**一键下载各语种全部歌曲压缩包**（`.suta` / `.lrc`）。
- **开箱体验包（Starter Packs，25 首精选）**：
  - [`SakuraUta-Starter-Pack-zh-CN-25.zip`](site/packs/SakuraUta-Starter-Pack-zh-CN-25.zip)（日译简中，含网易云 + YouTube 双外链）
  - [`SakuraUta-Starter-Pack-en-25.zip`](site/packs/SakuraUta-Starter-Pack-en-25.zip)（日译英，含网易云 + YouTube 双外链）

### 使用方法

1. 在[在线搜索站](https://shiroprism.github.io/SakuraUta-Lyrics/)下载需要的 `.suta`（推荐，SakuraUta 内含语法解析与外链音源）或 `.lrc` 文件（或直接下载上方 25 首体验包 / 全量语种压缩包解压）。
2. 在 **SakuraUta** 的「设置 → 媒体库」中将存放这些文件的目录添加为**歌词文件夹**，点击「保存并索引」。
3. 若曲库中没有本地音频，`.suta` 内的网易云 / YouTube 外链声明会自动以在线流式播放与缓存供音，开箱即听即学。

---

## 曲库目录结构

所有词包按直观的 `<source>-to-<target>` 语言对命名存放（当前共收录 `1,401` 首独立曲目、`13` 组语种方向、`2,922` 份 `.suta` 与 `2,922` 份 `.lrc`）：

```text
catalog/
  ja-to-zh-CN/
    suta/          # 1,401 首日语→简体中文 .suta 学习包
    lrc/           # 1,401 首日语→简体中文双语 .lrc
  ja-to-en/
    suta/          # 1,401 首日语→英文 .suta 学习包
    lrc/           # 1,401 首日语→英文双语 .lrc
  ja-to-ko/
    suta/          # 110 首日语→韩文 .suta 学习包
    lrc/           # 110 首日语→韩文双语 .lrc
  ja-to-de/        # 其余 10 个语种展示样本（de/es/fr/id/it/pt/ru/th/uk/vi，各 1 首）
  ...
```

---

## 本地脚本与验证

仅依赖 Node.js（v20+ / v24+）内置模块，无需 `npm install`：

```bash
node scripts/validate-catalog.mjs       # 校验全部 .suta Schema v4 与 .lrc 1:1 配对
node scripts/build-catalog.mjs          # 生成静态搜索索引 site/data/catalog.json
node scripts/build-starter-packs.mjs    # 生成 25 首开箱体验包 zip
node scripts/dev-server.mjs             # 本地启动搜索站预览（默认 http://127.0.0.1:4173）
```

从本地源目录同步增量更新（仅只读拷贝，不修改源目录）：

```bash
node scripts/import-from-source.mjs --source "F:\Music\suta-lrc"
```

---

## 贡献与版权声明

- **欢迎 PR**：可使用 SakuraUta 配套的翻译与语法侧写 Skill 生成 `.suta` 与 `.lrc`，放到对应 `catalog/<src>-to-<target>/{suta,lrc}/` 下；PR 会由 GitHub Actions 自动执行 `node scripts/validate-catalog.mjs` 校验格式与配对完整性。
- **版权与下架说明**：本仓库中的脚本与静态网页代码采用 [MIT License](LICENSE) 开源。歌词正文版权归原词曲作者及版权方所有，本仓库仅作语言学习研究与个人交流整理，不托管任何音频文件；如版权方要求移除特定曲目，请提交 Issue 或联系仓库维护者，核实后将第一时间移除。
