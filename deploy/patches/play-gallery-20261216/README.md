# Play Together illustrations

Website update · 2026-12-16 18:31 (UTC+8)

The six games in Play Together have a separate set of illustrations for each of the 17 themes. Small WeChat shares the matching board and card game covers. The lobby loads one WebP sheet for the selected theme.

Apply the patch to the corresponding Xiaoyu application source with the 2026-12-16 18:24 updates. Some underlying components are absent from the public main branch. This incremental patch includes the artwork, interface changes and the cover regression test.

```sh
git apply --check --binary /path/to/play.patch
git apply --binary /path/to/play.patch
node scripts/run-tests.mjs tsx --test test/unit/playCovers.test.ts
```

SHA-256 · 3d770b2b9f6f73742a150427fe86c38917d5730fdf038fd9a18f545fde79964e

<a id="zh"></a>

# 一起玩主题插画

网页版更新 · 北京时间 2026-12-16 18:31

17 款皮肤各有六张游戏封面。小微信里选择五子棋、斗地主和飞行棋时也会看到对应插画。大厅加载当前皮肤的一份 WebP 图集。

使用包含 2026 年 12 月 16 日 18:24 更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁包含插画、界面改动和封面回归测试。
