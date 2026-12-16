# Mobile table games and friend story rooms

Website update · 2026-12-16 19:16 (UTC+8)

Invite friends to a table or a specific seat. Game controls stay clear of the board, and players can check the roster from the header. Friend story rooms make it easier to pick roles, discuss clues and review charges before advancing.

This incremental patch targets the corresponding Xiaoyu application source with the illustrated game covers and updates through 2026-12-16 18:48. Some base files are absent from public main. Local test fixtures, user data and service configuration are excluded.

```sh
git apply --check --binary /path/to/gameplay.patch
git apply --binary /path/to/gameplay.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · e4ae687c302dcf0581d23071c3bba99ce9d96b582f03808a20b681db916a481a

<a id="zh"></a>

# 手机桌游和好友共演

网页版更新 · 北京时间 2026-12-16 19:16

开局可邀请好友到整桌或指定座位。对局时操作区避开棋盘，点右上角即可看同桌玩家。好友共演也优化了选角、讨论、搜证和推进前的费用核对。

使用已包含游戏插画和 2026 年 12 月 16 日 18:48 更新的对应应用源码，按上方命令校验并应用补丁。公开主分支缺少部分基础组件。本次补丁未收录本地测试数据、用户资料与服务配置。
