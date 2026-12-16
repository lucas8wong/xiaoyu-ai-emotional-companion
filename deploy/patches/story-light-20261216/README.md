# Story controls on mobile

Website update · 2026-12-16 11:40 (UTC+8)

Both rows of reply actions stay visible on one background. Eligible replies include a one-tap Rewrite button. The library, first visit, character setup, preferences, rewrite, plot development, archives, reading and memory views use shorter labels and fewer repeated instructions in all three locales.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 10:57. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · d220f02b33119488e3c5601c613d582464f0e7aea6fc59c6cd90d6f1fe305859

<a id="zh"></a>

# 手机剧情操作

网页版更新 · 北京时间 2026-12-16 11:40

回复下的两排工具共用一块底板，最新可重写回复可一键打开重写。同步简化三语剧本库、首次引导、角色设置、回复偏好、剧情助推、存档、阅读和记忆界面。

使用包含 2026 年 12 月 16 日 10:57 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
