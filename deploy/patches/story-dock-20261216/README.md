# Story composer and menus

Website update · 2026-12-16 13:20 (UTC+8)

The composer keeps the balance, estimate and writing tools in one row. Readers can reopen reply ideas without generating a new set or losing their reading position and check the quote before advancing a scene. The More menu holds the dismissible archive reminder. The novel, saves and settings panels adapt to smaller screens.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 12:17. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · a7edfc928514358947c31663f75049a74fd6dd98ca0e6ba8800a0c146cf1d30f

<a id="zh"></a>

# 剧情输入框与常用菜单

网页版更新 · 北京时间 2026-12-16 13:20

余额、预估、推进和帮写集中到一排。收起后保留阅读位置，可重看帮写建议，推进前能查看预估与上限。归档提醒移到「更多」，同时优化我的小说、存档与剧情设置的小屏排版。

使用包含 2026 年 12 月 16 日 12:17 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
