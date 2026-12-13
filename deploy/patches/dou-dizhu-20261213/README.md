# Dou Dizhu at dusk

The December 13 website update gives the three-seat room and the local group game a shared table. Drag across cards to select them and reverse direction to shorten the selection. Confirm the move with Play. The counter subtracts the player's hand and public plays from the deck after bidding ends. It shows the combined count by rank for the other two hands. Hints reorder the existing legal moves. Dealing, play validation and billing are unchanged.

The public branch has a different baseline. Use [landlord.patch](landlord.patch) with an offline, LF-normalized copy of the production source from immediately before this update. The patch includes the original WebP background, frontend changes and synthetic tests. Check the patch from the root of that copy, then apply it.

```sh
git apply --check /path/to/landlord.patch
git apply /path/to/landlord.patch
node --import tsx --test --test-concurrency=1 test/unit/landlord.test.ts test/unit/landlordHand.test.ts test/unit/landlordHints.test.ts test/unit/tableGameDraft.test.ts test/integration/tableGameRooms.test.ts test/unit/noEmDash.test.ts
```

Run the project's cache, type and browser release checks on the updated checkout. No database migration or new runtime dependency is required.

<a id="zh"></a>

# 江南暮色斗地主

12 月 13 日网页更新后，三人房间和群聊本地牌局共用新牌桌。横滑选牌，往回滑可缩小范围，点“出牌”才打出。叫分结束后，记牌器从整副牌扣除自己的手牌和所有公开出牌，显示另两家各点数合计剩余的张数。提示只调整合法候选的顺序，发牌、判牌和计费规则保持原样。

公开主分支与线上源码版本不同。请在这次更新前的完整生产源码离线副本上使用[补丁](landlord.patch)，文本换行用 LF。补丁包含原创 WebP 背景、前端改动和合成测试。在副本根目录按上方命令检查、应用补丁并运行测试，再执行项目的缓存、类型和浏览器发布检查。无需迁移数据库或新增运行依赖。
