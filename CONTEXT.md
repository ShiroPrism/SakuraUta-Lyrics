# SakuraUta-Lyrics

为 SakuraUta 整理的跨语种双语歌词与语法精读学习包曲库。

## 领域词汇

**原曲语种（Source Language）**:
曲目歌词本身的原始语言（当前覆盖日语 `ja`、英语 `en`、韩语 `ko`、中文 `zh`）。
_Avoid_: 主语种、曲库语言

**译文语种（Target Language）**:
`.suta` 与 `.lrc` 提供的翻译与语法解析目标语言（如简体中文 `zh-CN`、英文 `en`、日文 `ja`、韩文 `ko` 等）。
_Avoid_: 副语种、展示语言

**语种方向（Language Pair）**:
由 `<source>-to-<target>` 构成的单一翻译与解析路径，对应 `catalog/` 下的顶级目录。
_Avoid_: 语种分类、语言包目录

**曲目变体（Track Variant）**:
同一首曲目在特定语种方向下对应的一组 `.suta` 与 `.lrc` 文件。
_Avoid_: 副本、分身文件

**开箱体验包（Starter Pack）**:
精选 25 首含双平台外链音源的入门压缩包，供新用户直接解压听读。
_Avoid_: 安装包、试玩版

**整库压缩包（Full Pack）**:
按单一语种方向或全语种汇总打包的 `.suta` / `.lrc` 批量压缩包。
_Avoid_: 备份包、镜像包

**曲库统计清单（CatalogManifest）**:
曲库构建产出的轻量公开统计 JSON（`data/stats.json`），供官网及其他外部客户端实时获取曲目、语种与学习包规模。
_Avoid_: 完整索引、歌曲列表
