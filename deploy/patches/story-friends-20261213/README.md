# Story friends and a shortcut home

A personalized story keeps the original lead’s identity when adding a friend. Older clients can still send the generic lead selector. The server checks the selected save and roster, rejects ambiguous identities and checks content before importing. Adding a supporting character leaves the lead available in the contact and gift pickers. Existing contacts open without a second import.

After leaving a conversation, players can go straight home from the Small WeChat footer or the story detail header. The back arrow still goes up one level.

The [patch](friends.patch) targets the LF-normalized production sources immediately before this update. Public main uses an earlier application baseline. In an offline copy of the matching source tree, run

```sh
git apply --check /path/to/friends.patch
git apply /path/to/friends.patch
node --import tsx --test --test-concurrency=1 test/unit/storyFriends.test.ts test/unit/storyBridgeCast.test.ts test/integration/storyFriendImport.test.ts
```

The unit tests cover official story identities in three languages. The HTTP tests use isolated SQLite storage and disable model calls. To exercise the Small WeChat navigation with a local frontend and Playwright, run `node scripts/qa/checkChatHome.mjs`. The default frontend address is http://127.0.0.1:5173. Set `QA_BASE` to use another local port.

<a id="zh"></a>

# 剧情好友与一键回首页

修改私人设定后，添加好友仍沿用原剧主角的身份。服务端兼容旧版页面的主角标记，核对当前存档和角色名单，拒绝身份冲突并执行内容审核。先加配角后，通讯录和送礼选人仍能找到主角。已添加的好友直接打开聊天。

退出聊天后，可以从小微信底栏或剧情详情页顶栏一键回首页。返回箭头仍然逐级返回。

[补丁](friends.patch)适用于本次更新前、已统一使用 LF 换行的生产源码，公开主分支的应用源码版本较早。请在对应版本的离线副本中按上方命令检查、应用并测试。单元测试覆盖官方剧库三种语言的角色身份，接口测试使用隔离的 SQLite 数据并关闭模型调用。小微信导航可通过本地前端和 Playwright 运行上述浏览器脚本复测。
