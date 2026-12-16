# Mobile story tools

Website update · 2026-12-16 13:51 (UTC+8)

The story sharing screen switches between message selection and export. The journal has a clearer keepsake preview and an inline confirmation before removing a saved moment. The private editor helps users return to unsaved work. Voice and music panels put search, preview, playback and volume next to the relevant choices.

Apply this incremental patch to the matching Xiaoyu application source with the mobile story interface updates through 2026-12-16 13:20. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · e73d0d72d68c2dd9702eb4b0f2523de075c98956f263a77770e9da37ff609ec9

<a id="zh"></a>

# 剧情收藏、分享与音色

网页版更新 · 北京时间 2026-12-16 13:51

分享页可以在选择对话与导出预览之间切换。故事手帐可预览不同装帧，移除收藏前增加确认。编辑私人设定时可返回继续修改。配音与氛围乐集中展示筛选、试听和播放控制。

使用包含 2026 年 12 月 16 日 13:20 剧情界面更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
