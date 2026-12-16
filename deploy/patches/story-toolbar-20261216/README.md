# Story reply toolbar

Website update · 2026-12-16 11:57 (UTC+8)

Restores the preceding segmented toolbar, individual voice, receipt and friend controls, and the rewrite arrow. Keeps the latest reply eligibility rule, accessible action names, and updated dialog layouts.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 11:40. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 2fb454fcf7f8b804fcb9788ea470f7a6a12364be6f1a5a7f825aa1d58413e34a

<a id="zh"></a>

# 剧情回复工具栏

网页版更新 · 北京时间 2026-12-16 11:57

恢复上一版分段工具栏、独立的配音、费用和添加好友入口，以及一键打开重写的圆箭头。保留最新回复的重写条件、无障碍标签和本轮其他弹窗优化。

使用包含 2026 年 12 月 16 日 11:40 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
