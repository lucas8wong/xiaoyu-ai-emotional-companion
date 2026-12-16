# Play Together in-game controls

Website update · 2026-12-16 21:28 (UTC+8)

Replay a Gomoku position, filter public moves by player, review bids, or select a plane before confirming a move. Search loaded story messages and public clues in friend rooms. Werewolf separates sending a message from ending a speech. Life Simulator preserves draft actions for editing and lets players take over during autoplay.

Apply this interface patch to matching Xiaoyu source with the December 16 Play Together mobile update. Some components are absent from the public main branch. Includes regression tests for move visibility, filtering and flight details. The patch excludes account data, local test fixtures and service configuration.

```sh
git apply --check --binary /path/to/play.patch
git apply --binary /path/to/play.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 431655aff87a97c3e9a95a5fdb48f1f62fb8ffcf0549a0288e0be2925c6738a0

<a id="zh"></a>

# 一起玩局内操作

网页版更新 · 北京时间 2026-12-16 21:28

棋桌可按玩家查公开行动，五子棋能逐手回看，斗地主可展开叫分，飞行棋能点选飞机后确认移动。好友共演可查已加载的剧情、讨论及公开线索。狼人杀分开发送与结束发言，人生模拟器保留行动草稿，托管时可手动接管。

请使用包含 12 月 16 日一起玩移动端更新的对应应用源码，按上方命令校验并应用本次补丁。公开主分支缺少部分基础组件。补丁含公开对局记录、筛选和飞行路线的回归测试，不含账号数据、本地测试数据和服务配置。
