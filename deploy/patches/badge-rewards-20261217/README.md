# Badge rewards for the Growth Book

Each of the 66 badges unlocks its own stamp. Players can use one on their Growth Book and exported card. Their settings for public profiles stay unchanged. Existing earned badges qualify, including awards recorded before this release.

Stories and Small WeChat have separate reward tracks. At 60 rounds, choose a 12-hour skin trial. At 200, claim a 36-hour trial and 2 energy separately. At 600, keep one of three eligible skins. At 2,000, 10,000 and 30,000 rounds, claim 8, 15 and 25 energy respectively. Each track grants up to 50 energy per account. Energy expires seven days after collection and only funds the owner's ordinary story and Small WeChat replies, including group replies.

The [patch](badge-rewards.patch) applies to an LF-normalized copy of the production source immediately before this release. Public main has an older source baseline. Use a separate offline copy of the matching version to check the patch and run the isolated tests.

```sh
git apply --check --whitespace=error /path/to/badge-rewards.patch
git apply /path/to/badge-rewards.patch
node --import tsx --test --test-concurrency=1 test/unit/badgeEnergy.test.ts test/integration/badgeRewards.test.ts test/integration/badgeSkinEntitlements.test.ts test/integration/badgeEnergyReplies.test.ts
```

Preserve the complete SQLite database during backup and migration, including dynamic `growth-<sha256>-gifts.json` keys, theme ownership, quota and ledger records. The server commits a claim receipt with the corresponding grant. Retries keep the original expiry. The tests use temporary stores and simulated model responses.

<a id="zh"></a>

# 成长册徽章奖励

66 枚徽章各解锁一枚印章，可选一枚用于自己的成长册和导出的成长卡。原有公开展示设置不变。已经获得的徽章也可以补领。

剧情和小微信分开领奖。每个系列达到 60 轮可试用指定皮肤 12 小时，200 轮可分开领取 36 小时试用和 2 元气，600 轮可从三款指定皮肤里任选一款永久拥有。达到 2,000、10,000、30,000 轮分别可领 8、15、25 元气。每个账号每个系列最多领取 50 元气。元气自领取起七天内有效，仅用于自己的普通剧情和小微信对话，含群聊。

[补丁](badge-rewards.patch)适用于本次更新前、换行统一为 LF 的生产源码。公开主分支的源码版本较早。请在匹配版本的离线副本上执行上方命令，检查补丁并运行隔离测试。

备份和迁移需保留完整 SQLite 数据库，包括动态的 `growth-<sha256>-gifts.json` 键、主题权益、额度和账本。服务端一起提交领取凭证和权益，重试保持原到期时间。测试使用临时数据和模拟模型回复。
