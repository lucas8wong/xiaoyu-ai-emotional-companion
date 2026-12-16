# Small WeChat dialogs and mobile settings

Website update · 2026-12-16 20:00 (UTC+8)

Preview chat bubbles, search older conversations and review a character’s current or earlier growth. Switching voices preserves the lines being edited. Memory sources, gift confirmation, chat sharing and conversation backup use layouts designed for narrow screens.

Apply this interface patch to matching Xiaoyu source with the December 16 mobile game room update. Some components are absent from the public main branch. Includes regression tests for backup totals. The patch excludes account data, local test fixtures and service configuration.

```sh
git apply --check --binary /path/to/wechat.patch
git apply --binary /path/to/wechat.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · c0eafdd0b0819cacd4d07611a252a1a6c4ae7f706918890d679144c4a177f2ad

<a id="zh"></a>

# 小微信二级页面与操作窗口

网页版更新 · 北京时间 2026-12-16 20:00

小微信可以预览不同主题的气泡，查找同一好友的旧对话，切换本次和早期成长记录。更换音色时保留台词。记忆来源、送礼确认、分享选段和会话备份适配窄屏。

请使用包含 12 月 16 日手机游戏房间更新的对应应用源码，按上方命令校验并应用本次补丁。公开主分支缺少部分基础组件。补丁含备份数量显示的回归测试，不含账号数据、本地测试数据和服务配置。
