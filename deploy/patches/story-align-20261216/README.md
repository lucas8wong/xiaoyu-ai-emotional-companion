# Mobile story reply alignment

Website update · 2026-12-16 21:57 (UTC+8)

Keep both rows of reply tools inside the message column, align cast dialogue with its speaker and keep the rewrite button accessible while showing copy feedback. Compact receipts can stack the amount and duration. This patch changes one stylesheet only.

Use the matching Xiaoyu source with the December 16 21:28 release. The public main branch lacks this stylesheet.

```sh
git apply --check /path/to/reply.patch
git apply /path/to/reply.patch
```

SHA-256 · 58a9ea8d90610ca4a214cafd867c8bc284a28abf4e7c0eb74fd617009261d0c6

<a id="zh"></a>

# 手机剧情回复对齐

网页版更新 · 北京时间 2026-12-16 21:57

两排工具跟随对话气泡或状态卡左侧，群像回复按说话人的气泡对齐。复制时重写按钮保持原位，窄屏下元气和耗时可分两行显示。补丁只修改一份样式表。请在包含 12 月 16 日 21:28 更新的对应源码上按上方命令校验并应用，公开主分支缺少该样式表。
