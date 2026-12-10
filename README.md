<a id="en"></a>

# Xiaoyu · AI roleplay and interactive stories

**English** · [简体中文](#zh)

Choose a story and take a role, chat with an AI friend in Small WeChat, or invite friends to play together. Xiaoyu runs on the web and Android in English, Simplified Chinese and Traditional Chinese.

[Play on the web](https://myxiaoyu.com/) · [Download for Android](https://myxiaoyu.com/download/) · [Release notes](FEATURE-UPDATES.md)

![Xiaoyu home with entrances to Small WeChat, Play Together and personal stories](docs/screenshots/home-en.webp)

## Stories, friends and games

| Story discovery | Small WeChat | Thousand Lives |
|---|---|---|
| ![Mobile story library with search, saved stories and scenario covers](docs/screenshots/story-library-mobile-en.webp) | ![A guest's first private chat with Xiaoyu, showing the welcome message and suggested replies](docs/screenshots/small-wechat-mobile-en.webp) | ![The Mystic Immortal Path shared opening in Thousand Lives](docs/screenshots/thousand-lives-mobile-en.webp) |
| Choose a scenario or write your own opening. The selected model uses available dialogue and memories to reply. The journal lets you review earlier scenes and edit chapter summaries. | Talk one-to-one with an AI friend. Small WeChat also has group chats and Moments, with separate unlock requirements for the virtual phone. | Share a scenario or a specific opening so a friend can start from the same point. |

**Play Together.** Pick a board or card game, or invite 2–4 people to a text story room. In *The Moon Delivered the Wrong Letters*, each player gets a private role and two rounds of clues. The host reveals the solution after everyone submits an answer. Reading and investigation are free. AI roleplay requires a separate confirmation and is metered. [Open friend story rooms](https://myxiaoyu.com/story-rooms)

<details>
<summary>See the Play Together game selection</summary>

![The Play Together screen with Gomoku, Dou Dizhu, Aeroplane Chess and story activities](docs/screenshots/play-together-en.webp)

</details>

**Novel co-writing.** Choose a chapter count and length, review the estimate, then outline, draft and revise your work. [Open the writing workspace](https://myxiaoyu.com/novel-beta)

**Xiaoyu API Station.** Use your own Station key to connect a compatible app such as SillyTavern. The Station shows available models, estimated usage and receipts. [Open Xiaoyu API Station](https://myxiaoyu.com/station)

## Run the public source

The web client uses React, TypeScript and Vite. Express serves the API. The public checkout uses local files by default and supports SQLite through `PERSISTENCE_PROVIDER=sqlite`. Android bundles the web interface in a WebView. [Android source notes](android/README.md)

For local development, use Node.js 24.22.1 to match CI. Configure your own service credentials in a local `.env` for features that call an external service.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The API defaults to port 3001. Use `npm run check` for type checking, `npm run test:wenyou` for the interactive-fiction tests and `npm run build:prod` to build the public checkout.

The repository contains selected source and tests. The live deployment also uses privately provisioned configuration, model instructions, console components and media. The full `npm test` suite includes a dispatch integration test that requires modules supplied with the production source.

[MIT license](LICENSE) · [Security policy](SECURITY.md)

---

<a id="zh"></a>

# 小愈 · AI 角色扮演与互动剧情

[English](#en) · **简体中文**

你可以挑一个剧本，走进角色的生活，也可以打开小微信，找 AI 好友聊几句。想和朋友一起玩时，就约一场推理或桌游。小愈提供网页版和安卓版，支持简体中文、繁體中文和英语。

[打开网页版](https://myxiaoyu.com/) · [下载安卓版](https://myxiaoyu.com/download/) · [查看更新记录](FEATURE-UPDATES.md)

![小愈首页的小微信、一起玩和个人剧情三个入口](docs/screenshots/home-zh-CN.webp)

## 剧情、好友和游戏

| 剧情发现 | 小微信 | 千世书 |
|---|---|---|
| ![手机端剧情发现页，可搜索剧本、查看存档和浏览剧本封面](docs/screenshots/story-library-mobile-zh-CN.webp) | ![游客第一次打开小微信私聊时看到的小愈问候和候选回复](docs/screenshots/small-wechat-mobile-zh-CN.webp) | ![千世书《缥缈仙途》的开局分享页](docs/screenshots/thousand-lives-mobile-zh-CN.webp) |
| 挑一个现成剧本，或自己写开场。你选的模型会参考本轮可用的前文和记忆作答。想回看旧情节、修改章节摘要，可以打开手帐。 | 找 AI 好友一对一聊天，也可以逛朋友圈、参与群聊。虚拟手机有单独的解锁条件。 | 可以分享整部剧本，也可以把某个开局发给朋友，让对方从同一个起点开始玩。 |

**一起玩。** 可以和角色下五子棋、打斗地主，也可以邀 2～4 位玩家进房间文字共演。在推理本《今晚，月亮寄错了》里，每人读自己的角色本，经过两轮搜证后分别答题，再由房主揭晓。读本和搜证免费，AI 对戏单独确认、按量计费。[进入好友共演](https://myxiaoyu.com/story-rooms)

<details>
<summary>查看「一起玩」的玩法选择页</summary>

![一起玩的完整玩法选择页，包含五子棋、斗地主、飞行棋和好友共演](docs/screenshots/play-together-zh-CN.webp)

</details>

**小说共写。** 先定章数和篇幅，查看预估用量，再拟大纲、写正文、做修订。[进入小说共写](https://myxiaoyu.com/novel-beta)

**小愈API站。** 用自己的站点密钥连接 SillyTavern 等兼容应用，查看可用模型、预估用量和单笔调用记录。[打开小愈API站](https://myxiaoyu.com/station)

## 使用公开源码

网页端使用 React、TypeScript 和 Vite，Express 提供 API。公开副本默认使用本地文件，可通过 `PERSISTENCE_PROVIDER=sqlite` 启用 SQLite。安卓版用 WebView 加载随包附带的网页界面。[安卓源码说明](android/README.md)

本地开发可使用与 CI 一致的 Node.js 24.22.1。需要调用外部服务的功能，可在本机 `.env` 中填写自己的服务凭据。

```sh
npm ci
npm run dev
```

打开 Vite 在终端显示的地址，API 默认使用 3001 端口。`npm run check` 检查类型，`npm run test:wenyou` 运行文游测试，`npm run build:prod` 构建公开版本。

仓库收录可公开的源码和测试。线上版本另行配置服务参数、私有模型指令、控制台组件和媒体资源。完整的 `npm test` 套件包含一份模型调度集成测试，依赖随生产源码单独提供的模块。

[MIT 许可证](LICENSE) · [安全政策](SECURITY.md)
