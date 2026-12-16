# Play Together on mobile

Website update · 2026-12-16 20:38 (UTC+8)

All six game entrances show player requirements and costs. The three game tables include move history and invitation safeguards. Friend story rooms keep draft answers while switching panels. Werewolf shows a public event recap. Life Simulator streamlines reading, saves and confirmation dialogs.

Apply this interface patch to matching Xiaoyu source with the December 16 Small WeChat dialog update. Some components are absent from the public main branch. Includes regression tests for move visibility and localization. The patch excludes account data, local test fixtures and service configuration.

```sh
git apply --check --binary /path/to/play.patch
git apply --binary /path/to/play.patch
npm run test:cache
npm run test:story-preview
```

SHA-256 · 0a4e8b36b518522409ceecbd00da813625dd15b0c7d2d89e4ce7dea715d6b68e

<a id="zh"></a>

# 一起玩移动端体验

网页版更新 · 北京时间 2026-12-16 20:38

六种玩法适配窄屏和多套皮肤。棋桌可查公开记录，换链接前提醒。好友共演切换面板时保留推理草稿。狼人杀可回看本局公开事件。人生模拟器精简阅读、存档和确认弹窗。

请使用包含 12 月 16 日小微信弹窗更新的对应应用源码，按上方命令校验并应用本次补丁。公开主分支缺少部分基础组件。补丁含公开对局记录和翻译的回归测试，不含账号数据、本地测试数据和服务配置。
