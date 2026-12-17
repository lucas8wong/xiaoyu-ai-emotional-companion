# Xiaoyu product updates

Selected releases from the live app. Dates and times use UTC+8. [简体中文](#zh)

The December 10 reply update is available as a [source patch for the matching production checkout](deploy/patches/conversation-replies-20261210/README.md). See the [Android source notes](android/README.md) for build 35.

| Released | What changed for players |
|---|---|
| Dec 17, 12:06 | [**Language and fonts**](deploy/patches/font-panel-20261217/) adds script-specific samples, safer switching and a reading font toggle. |
| Dec 17, 11:15 | [**Novel writing on narrow screens**](deploy/patches/novel-edges-20261217/) keeps chapter titles readable and writing controls clear of the bottom bar. |
| Dec 17, 10:30 | [**Revising a novel on mobile**](deploy/patches/novel-deep-20261217/) adds searchable drafts, revision comparison and context details. |
| Dec 17, 09:50 | [**Novel co-writing on mobile**](deploy/patches/novel-mobile-20261217/) gives the manuscript more room and keeps revision tools within reach. |
| Dec 16, 23:47 | [**Play Together on mobile**](deploy/patches/games-edges-20261216/) improves mobile game screens, voting, logs and dialogs across six games. |
| Dec 16, 23:08 | [**Small WeChat on mobile**](deploy/patches/wechat-edges-20261216/) aligns private and group messages, media, actions and mobile panels across themes. |
| Dec 16, 22:35 | [**Mobile story reading**](deploy/patches/story-edges-20261216/) keeps dialogue, narration, status and continuation controls aligned across themes. |
| Dec 16, 21:57 | [**Mobile story replies**](deploy/patches/story-align-20261216/) keep actions, voice, costs and the friend button aligned with the dialogue. |
| Dec 16, 21:28 | [**Play Together in-game controls**](deploy/patches/play-round-20261216/) include Gomoku replay, player filters, public clue search, Werewolf mentions and editable Life Simulator actions. |
| Dec 16, 20:38 | [**Play Together on mobile**](deploy/patches/play-deep-20261216/) covers six games. Review public moves, switch clues without losing draft answers, revisit Werewolf events and browse Life Simulator saves. |
| Dec 16, 20:00 | [**Small WeChat dialogs**](deploy/patches/wechat-deep-20261216/) let you compare bubble designs, review memories, search earlier chats and keep voice edits when changing voices. Gift, sharing and backup screens now fit narrow phones. |
| Dec 16, 19:16 | [**Mobile game rooms**](deploy/patches/gameplay-20261216/) give Gomoku, Dou Dizhu and Aeroplane Chess more space and simplify invitations. Friend story rooms now bring roles, clues and turn costs closer to the action. |
| Dec 16, 18:48 | [**Small WeChat**](deploy/patches/wechat-mobile-20261216/) adds quick date searches, compact private chat tools and searchable group members. Friend profiles and Moments are easier to navigate on mobile. |
| Dec 16, 18:31 | [**Play Together**](deploy/patches/play-gallery-20261216/) now shows six illustrations for each of 17 themes. The game picker in Small WeChat uses the same artwork. |
| Dec 16, 18:24 | [**Automatic feedback**](deploy/patches/automatic-feedback-20261216/) now records interrupted AI responses and more technical failures in background work, voice and checkout. |
| Dec 16, 17:15 | [**Story reference controls**](deploy/patches/story-reference-20261216/) distinguish the next estimate from the last reply and explain skipped turns. |
| Dec 16, 14:37 | [**Chapter review and story settings**](deploy/patches/story-journey-20261216/) show source dialogue first and keep actions visible for drafts, book exports, writing preferences and world settings. |
| Dec 16, 13:51 | [**Mobile story tools**](deploy/patches/story-details-20261216/) keep previews visible, group voice filters and offer a clear way back to unsaved changes. |
| Dec 16, 13:20 | [**Story composer and menus**](deploy/patches/story-dock-20261216/) leave more room for reading and let readers reopen reply ideas. |
| Dec 16, 12:17 | [**Mobile story controls**](deploy/patches/story-density-20261216/) show model details on two lines and fit dialogue and recap ranges together. |
| Dec 16, 11:57 | [**Story reply toolbar**](deploy/patches/story-toolbar-20261216/) returns to separate controls with a one-tap rewrite arrow. |
| Dec 16, 11:40 | [**Story controls on mobile**](deploy/patches/story-light-20261216/) keep both rows available with a labeled Rewrite button. Shorter setup and archive dialogs. |
| Dec 16, 10:57 | [**Mobile story interface**](deploy/patches/story-ui-20261216/) with illustrated browsing, character profiles, a compact reader, saves, history and story settings. |
| Dec 16, 00:13 | [**Faster theme switching**](deploy/patches/home-scenes-20261215/) with smaller previews and phone artwork. The storybooks in Zen and Healing share the same scenery as the two neighbouring entrances. |
| Dec 15, 23:30 | [**Play Together artwork**](deploy/patches/home-scenes-20261215/) now matches the letters and storybooks in 15 themes, with illustrated cards and a Go board. |
| Dec 15, 22:45 | [**Home artwork.**](deploy/patches/home-scenes-20261215/) Five destinations now have illustrations for each of 17 themes. Preview themes before applying them. The shop, Square, bookshelf, journey and energy dialogs have updated mobile layouts. |
| Dec 15, 18:26 | [**Membership options.**](deploy/patches/retire-premium-20261215/) Plus, Pro and Max remain on sale. Prestige and Sovereign are closed to new purchases. Current benefits are preserved. |
| Dec 13, 21:53 | [**Story friends and Home.**](deploy/patches/story-friends-20261213/) Add the lead after editing a story or adding a supporting character. Go home in one tap from Small WeChat or the story details. |
| Dec 13, 21:24 | [**Dou Dizhu.**](deploy/patches/dou-dizhu-20261213/) Slide across cards to select them, cycle through hints, check the combined remaining ranks of the other two hands and review public plays. |
| Dec 10, 11:48 | **Small WeChat.** A private reply uses recent messages, saved memory and relevant older conversations. The selected model writes the reply once. Both streaming and ordinary replies now skip the separate model call that used to review the draft. |
| Dec 10, 11:40 | **Personal stories.** Built-in and player-created stories give the selected model the available history and memory before it replies, including when a player asks about an earlier event. A failed turn from the previous release can be retried in the same save. |
| Dec 6 | **Story context and Android.** The journal shows which consecutive recent exchanges and chapter highlights were available for a reply. Players can collapse a failure notice and reopen its recovery actions. Android 1.1.21 (build 35) shipped through the website and the in-app updater. |
| Dec 5–6 | **Chapter review.** Each save has its own choice of one-time or automatic chapter organization. Players can compare a proposed correction with its source passage, edit the draft or return to the story. The pending chapter's charge and the daily limit for future chapters have separate confirmations. |
| Dec 4 | **Story tools.** Worldbook refresh preserves an open draft and asks the player to resolve conflicting edits. Thousand Lives scenario and opening links load less JavaScript. Xiaoyu API Station now reports an interrupted stream. |
| Nov 24 | **Journal search.** A player can search pinned memories, undo “Stop referencing” and compare concurrent edits. Clearing the search restores the previous page and expanded memory. |
| Nov 17 | **Novel co-writing.** Players choose the chapter count and length, review an estimate, then start an outline, draft and revision sequence. The next chapter starts in an empty slot. |
| Nov 12 | **Friend story rooms.** In *The Moon Delivered the Wrong Letters*, 2–4 invited players get private roles, investigate two rounds of clues and submit individual answers before the host reveals the solution. Reading and investigation use no Energy. AI roleplay is separately confirmed and metered. |
| Nov 8–9 | **Xiaoyu API Station.** Connection settings, usage, cost estimates and help have dedicated tabs. A player can filter their usage records by model and open an individual receipt. |

<a id="zh"></a>

# 小愈产品更新

以下为线上版本的部分更新，时间均为北京时间。

12 月 10 日的回复更新以[适用于对应生产源码版本的补丁](deploy/patches/conversation-replies-20261210/README.md)提供。构建 35 的原生端改动见[安卓源码说明](android/README.md)。

| 上线时间 | 玩家可以体验到的变化 |
|---|---|
| 12 月 17 日 12:06 | [**语言与字体**](deploy/patches/font-panel-20261217/) 按语言预览字体，保留上次选择，切换失败可重试。 |
| 12 月 17 日 11:15 | [**小说共写手机布局**](deploy/patches/novel-edges-20261217/) 调整章节标题、写作工具与版本对照，横屏时更容易点到确认按钮。 |
| 12 月 17 日 10:30 | [**小说共写与旧稿对照**](deploy/patches/novel-deep-20261217/) 支持原稿检索、旧版差异定位、参考范围与连写进度查看。 |
| 12 月 17 日 09:50 | [**小说共写手机布局**](deploy/patches/novel-mobile-20261217/) 提前显示正文，支持专注阅读和选段改写，优化书架、目录与版本预览。 |
| 12 月 16 日 23:47 | [**一起玩手机布局**](deploy/patches/games-edges-20261216/) 优化六个玩法的局内界面、投票、记录和弹窗。 |
| 12 月 16 日 23:08 | [**小微信手机布局**](deploy/patches/wechat-edges-20261216/) 对齐私聊与群聊的消息、贴图和操作条，优化窄屏输入与弹窗。 |
| 12 月 16 日 22:35 | [**手机剧情阅读**](deploy/patches/story-edges-20261216/) 对齐群像台词、旁白、状态和续写提示，修正深色展示卡、输入栏和弹窗。 |
| 12 月 16 日 21:57 | [**手机剧情回复**](deploy/patches/story-align-20261216/) 的两排工具对齐上方气泡或状态卡，复制时重写按钮保持原位。 |
| 12 月 16 日 21:28 | [**一起玩局内操作**](deploy/patches/play-round-20261216/) 支持五子棋回看、按玩家查记录、搜索公开线索、狼人杀发言时提及玩家，人生模拟器行动失败后可改稿。 |
| 12 月 16 日 20:38 | [**一起玩手机版**](deploy/patches/play-deep-20261216/) 优化六种玩法。棋桌可查公开记录，共演可保留未提交的推理，狼人杀可回看本局事件，人生模拟器简化存档操作。 |
| 12 月 16 日 20:00 | [**小微信操作窗口**](deploy/patches/wechat-deep-20261216/) 支持对比气泡、回看记忆来源和搜索旧对话。换音色后保留台词，优化送礼、分享和备份页面。 |
| 12 月 16 日 19:16 | [**手机游戏房间**](deploy/patches/gameplay-20261216/) 优化五子棋、斗地主、飞行棋的邀请与操作，好友共演更方便选角、讨论、搜证和核对本轮费用。 |
| 12 月 16 日 18:48 | [**小微信**](deploy/patches/wechat-mobile-20261216/) 可按日期快速查找聊天记录，私聊工具更紧凑，群聊支持搜索成员，好友资料和朋友圈更适合窄屏。 |
| 12 月 16 日 18:31 | [**一起玩**](deploy/patches/play-gallery-20261216/) 的六个玩法随 17 款皮肤切换插画，小微信选游戏时也能看到对应封面。 |
| 12 月 16 日 18:24 | [**自动反馈**](deploy/patches/automatic-feedback-20261216/) 新增 AI 输出中断、后台生成、语音和会员结算等技术故障记录。 |
| 12 月 16 日 17:15 | [**剧情参考和建议**](deploy/patches/story-reference-20261216/) 区分预计和实际参考，早期内容可能略过时可点开查看建议。 |
| 12 月 16 日 14:37 | [**剧情原文、重写与设定**](deploy/patches/story-journey-20261216/) 查看原文时收起长摘要，支持新旧稿切换，优化小说导出、回复偏好和世界书导入。 |
| 12 月 16 日 13:51 | [**剧情收藏、分享与音色**](deploy/patches/story-details-20261216/) 优化分享长图、纪念卡、音色与氛围乐，编辑设定时可返回继续修改。 |
| 12 月 16 日 13:20 | [**剧情输入框与常用菜单**](deploy/patches/story-dock-20261216/) 帮写建议可收起重看，推进前看预估和上限，早期剧情提醒移至更多。 |
| 12 月 16 日 12:17 | [**剧情阅读与参考栏**](deploy/patches/story-density-20261216/) 模型线路和名称分行，原文与摘要回合并排，优化模型与叙事弹窗。 |
| 12 月 16 日 11:57 | [**剧情回复工具栏**](deploy/patches/story-toolbar-20261216/) 恢复分段按钮和独立的配音、费用及添加好友入口，圆箭头可直接打开重写。 |
| 12 月 16 日 11:40 | [**手机剧情操作**](deploy/patches/story-light-20261216/) 保留两排工具，最新可重写回复旁可直接点「重写」，开场、推进和存档弹窗更简洁。 |
| 12 月 16 日 10:57 | [**手机剧情界面**](deploy/patches/story-ui-20261216/) 续演卡和剧本详情突出人物与开场，对话、存档、历史和玩法设置跟随皮肤。 |
| 12 月 16 日 00:13 | [**换肤提速**](deploy/patches/home-scenes-20261215/) 选择页使用轻量预览图，手机只加载当前尺寸需要的场景。东方禅意和小愈治愈系的书卷与左右入口共享背景。 |
| 12 月 15 日 23:30 | [**一起玩插画**](deploy/patches/home-scenes-20261215/) 15 套皮肤换上呼应信笺和书页的牌面或棋盘，沿用各自的光影和纹理。 |
| 12 月 15 日 22:45 | [**首页主题插画**](deploy/patches/home-scenes-20261215/)17 套皮肤各有一组玩法、商城和广场插画，外观可先预览。商城、广场、旅程、书架和元气弹窗同步调整手机排版。 |
| 12 月 15 日 18:26 | [**会员方案**](deploy/patches/retire-premium-20261215/)新购保留 Plus、Pro 和 Max。尊享和至尊已停售，已购权益不变。 |
| 12 月 13 日 21:53 | [**剧情好友与回首页**](deploy/patches/story-friends-20261213/)修改私人设定或先加配角后，仍能添加萧晏等主角。退出聊天后，可从小微信底栏或剧情详情页顶栏一键回首页。 |
| 12 月 13 日 21:24 | [**斗地主**](deploy/patches/dou-dizhu-20261213/)换上江南暮色牌桌，支持横滑选牌、切换提示、查看另两家的合计剩牌和公开出牌记录。 |
| 12 月 10 日 11:48 | **小微信私聊**会在回复前参考近期对话、保存的记忆和相关旧记录。流式和普通回复都由所选模型直接作答，省去草稿写完后再请另一个模型核对的步骤。 |
| 12 月 10 日 11:40 | **个人剧情**在作答前把可用的前文和记忆交给所选模型。无论是内置还是自建剧情，追问旧情节也沿用这个流程。旧版本中失败的一轮可以在原存档里重试。 |
| 12 月 6 日 | **剧情上下文与安卓更新。** 手帐可查看回复参考了哪些连续的近期对话和章节摘要。失败提示可以先收起，需要重试时再展开。安卓版 1.1.21（构建 35）已通过官网和应用内更新发布。 |
| 12 月 5–6 日 | **章节整理。** 每个存档可以单独选择整理一次或自动整理。复审时能对照原文改稿，也能关掉手帐继续玩。当前章节的费用和今后自动整理的每日上限分别确认。 |
| 12 月 4 日 | **剧情工具。** 刷新世界书会保留正在编辑的草稿。遇到两处改动，可对照后再保存。千世书剧本和开局分享页加载的脚本更少，小愈API站能提示流式回复中断。 |
| 11 月 24 日 | **手帐搜索。** 可以只搜优先记忆、撤销「停止参考」，也能在两处同时改稿时对照版本。清空搜索会回到先前的页码和展开的记忆。 |
| 11 月 17 日 | **小说共写。** 选好章数和篇幅、确认预估后，可以连续拟大纲、写正文和修订。下一章从空章节开始写。 |
| 11 月 12 日 | **好友共演。** 原创推理本《今晚，月亮寄错了》支持 2～4 位受邀玩家。各人读自己的角色本，经过两轮搜证并分别答题，再由房主揭晓。读本和搜证免费，AI 对戏单独确认、按量计费。 |
| 11 月 8–9 日 | **小愈API站。** 连接配置、使用记录、费用预估和帮助各有页签。玩家可以按模型筛选自己的使用记录，展开查看单笔明细。 |
