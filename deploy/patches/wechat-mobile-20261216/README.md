# Small WeChat on mobile

Website update · 2026-12-16 18:48 (UTC+8)

Find messages by date, open the original conversation and return to your result. Compact private chat controls, searchable group members, improved friend profiles and a shorter Moments header leave more space for messages and posts.

Apply this incremental interface patch to the matching Xiaoyu application source with the December 16 Play Together and automatic feedback updates. Some dependencies are absent from the public main branch. The patch excludes account data, local test fixtures and service configuration.

```sh
git apply --check --binary /path/to/wechat.patch
git apply --binary /path/to/wechat.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 0747bacd046f5e10cea98b9770ba2008ea132be54df36b7d07b02ecb9258f69c

<a id="zh"></a>

# 小微信手机界面

网页版更新 · 北京时间 2026-12-16 18:48

按日期查找消息，打开原文后可回到之前的搜索位置。精简私聊工具栏，群聊支持搜索成员，优化好友资料和朋友圈互动。

请使用已包含 12 月 16 日一起玩和自动反馈更新的对应应用源码，按上述命令校验并应用本次补丁。公开主分支缺少部分基础组件。补丁仅含界面改动，未收录账号数据、本地测试数据和服务配置。
