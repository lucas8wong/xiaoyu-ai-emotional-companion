# Story reference controls

Website update · 2026-12-16 17:15 (UTC+8)

A clearer reference bar separates the forecast from the previous request. When the forecast skips earlier turns, check summary options, review memory use or compare available input limits. You can also keep playing.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 14:37. The public main branch lacks some of the underlying components. The patch contains the interface changes and regression tests. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · b1ed659c1a3666d53eafe2318384833384140a518d5c8f83f8dda26b38e3f8bc

<a id="zh"></a>

# 剧情参考和建议

网页版更新 · 北京时间 2026-12-16 17:15

对话参考区分预计与上次实际。早期内容可能略过时，可查看适用于当前存档的章节整理、记忆用量和容量建议，也可以直接继续聊。

使用包含 2026 年 12 月 16 日 14:37 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁包含界面改动和回归测试，未收录本地测试数据与服务配置。
