# Chapter review and story settings

Website update · 2026-12-16 14:37 (UTC+8)

Open a chapter to read the original dialogue and expand the summary on demand. Compare a proposed rewrite with the existing version before applying it. The mobile interface keeps controls in reach while choosing excerpts, exporting books, importing world entries or editing instructions.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 13:51. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 73d8dd6fc9451587e30ce0596f7837c50601c2322bccbbe7a565183e2f12a374

<a id="zh"></a>

# 剧情原文、重写与设定

网页版更新 · 北京时间 2026-12-16 14:37

查看章节原文时可按需展开长摘要。重写前可核对篇幅和预估元气，生成后可切换新旧稿，确认采用后才会替换。手机上的小说选段、文件导出、世界书导入和指令编辑也更方便操作。

使用包含 2026 年 12 月 16 日 13:51 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
