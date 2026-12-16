# Mobile story controls

Website update · 2026-12-16 12:17 (UTC+8)

The reading controls group narration, model, status and journal with a dedicated line for each current selection. Compact references distinguish the next estimate from the previous receipt and preserve separate ranges for originals, summaries and uncovered turns. The dialog updates keep model prices and narration choices legible on smaller screens.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 11:57. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 99261a003bcdb55ef732f36622996dc3654ef7feb47b59012b728f3d152459ae

<a id="zh"></a>

# 剧情阅读与参考栏

网页版更新 · 北京时间 2026-12-16 12:17

阅读区保留叙事、模型、状态和手帐四个入口，模型线路与名称分行。参考栏区分下次预计与上次实际使用的内容，分别呈现原文、摘要和未带入的回合。优化窄屏模型价格和叙事选项。

使用包含 2026 年 12 月 16 日 11:57 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
