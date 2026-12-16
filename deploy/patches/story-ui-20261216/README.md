# Mobile story interface

Website update · 2026-12-16 10:57 (UTC+8)

The library uses existing theme illustrations and a landscape cover for the latest story. The update also covers search, filters, previews, creation, story setup, cast, the reading area, composer, story settings, saves, history and memory. The play guide and story background support keyboard dismissal and return focus to More.

Apply this incremental patch to the matching Xiaoyu application source with the home scene updates through 2026-12-16 00:13. The public main branch lacks some of the underlying components. The patch contains only the interface changes. Local test fixtures and service configuration are excluded.

```sh
git apply --check --binary /path/to/story.patch
git apply --binary /path/to/story.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 298e44a53e598d847c4a5079aaa268e06be48c3e7ddc9962ebea2b5929f0c36c

<a id="zh"></a>

# 手机剧情界面

网页版更新 · 北京时间 2026-12-16 10:57

剧情库沿用当前皮肤的插画，横向续演卡展示最近的故事。改动还包括搜索、分类、简介、创作、开场设置、人物、对话和输入区，以及存档、历史、记忆和剧情设置。关闭玩法指南和剧情背景后，键盘焦点回到「更多」。

使用包含 2026 年 12 月 16 日 00:13 首页更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁仅包含界面改动，未收录本地测试数据与服务配置。
