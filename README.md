<a id="en"></a>

# Xiaoyu · AI roleplay and interactive stories

**English** · [简体中文](#zh)

Choose a character and play a scene one turn at a time. Keep a journal for a long-running story, invite friends to solve a mystery together, or catch up with an AI friend in Small WeChat. Xiaoyu is available on the web and Android in Simplified Chinese, Traditional Chinese and English.

[Play on the web](https://myxiaoyu.com/) · [Download for Android](https://myxiaoyu.com/download/) · [Release notes](FEATURE-UPDATES.md)

## December 10, 2026 update

**Personal stories and Small WeChat now reply directly.** Your selected model receives the available conversation and relevant memories before writing its answer. The separate model call that reviewed the finished draft has been retired. In a personal story, you can retry an earlier failed turn from the same save. In private chat, the change covers both streamed and ordinary replies.

The December 6 Android release, **1.1.21 (build 35)**, lets players collapse reply notices and see which recent exchanges and chapter highlights informed a story reply. [Android release details](android/README.md)

## What you can do

| Area | How it works |
|---|---|
| Personal stories | Start with a built-in scenario or create a character and opening. Use the journal to search memories, compare a chapter correction with the original passage and choose whether that save organizes future chapters automatically. |
| Small WeChat | Talk one-to-one with AI friends in a private space with group chats and Moments. The virtual phone has its own unlock requirements. |
| Friend story rooms | Invite 2–4 people to play by text. In *The Moon Delivered the Wrong Letters*, each player reads a private role, works through two rounds of clues and submits an answer before the host reveals the solution. Reading and investigation are free. AI roleplay is metered and requires a separate confirmation. |
| Novel co-writing | Choose the number and length of chapters, review the estimate, then work through an outline, draft and revision. New writing starts in an empty chapter. |
| Thousand Lives | Open a shared scenario or jump straight to a particular opening. Each link loads the text it needs for the share page. |
| Xiaoyu API Station | Connect a compatible app such as SillyTavern using your own Station key. Check available models, estimate usage and look up individual receipts. |

[Open friend story rooms](https://myxiaoyu.com/story-rooms) · [Open Xiaoyu API Station](https://myxiaoyu.com/station)

<details>
<summary>Screenshots from an earlier release</summary>

| Home | Small WeChat |
|---|---|
| ![Home](docs/screenshots/01-home.png) | ![Small WeChat](docs/screenshots/02-chat.png) |
| **Reflect** | **Roleplay** |
| ![Reflect](docs/screenshots/03-reflect.png) | ![Roleplay](docs/screenshots/04-roleplay.png) |

<img src="docs/screenshots/05-mobile.png" width="300" alt="Xiaoyu on a phone" />
</details>

## Using the public source

The web client uses React, TypeScript and Vite. Express serves the API, and Android bundles the web interface in a WebView. The public checkout uses local files by default. Production uses SQLite, selected with the environment setting `PERSISTENCE_PROVIDER=sqlite`. Streamed replies use server-sent events. A failed reply stays a retryable interface state so it cannot enter a saved conversation as a character's words.

This repository includes selected source, tests and engineering notes. The live app also uses privately provisioned configuration, model instructions, console components and media. The December 10 reply patch checks the exact pre-update **production source** before it can be applied. [Patch and prerequisites](https://github.com/lucas8wong/xiaoyu-ai-emotional-companion/tree/40ec08a2db45b8fdb4a57f5e67f538bbf22d5822/deploy/patches/conversation-replies-20261210)

For local development in a separate checkout, use Node.js 24.22.1 to match the public CI environment. Configure your own service credentials in a local `.env` for the features you want to run.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The API defaults to port 3001. Run `npm run check` for types, `npm run lint` for linting, `npm run test:wenyou` for the interactive-fiction tests and `npm run build:prod` for the public production build.

**Verification for the December 10 code release.** The public checkout built successfully and passed all 600 interactive-fiction tests locally. Its Node suite (`npm test`) recorded 1,369 passes, two skips and one failure. The failing integration file, `conversationRecallDispatch.test.ts`, imports production dispatch modules that are supplied separately. GitHub CI passed type checking and lint, then stopped at the Node suite. [CI run for the code release](https://github.com/lucas8wong/xiaoyu-ai-emotional-companion/actions/runs/48486689296)

[MIT license](LICENSE) · [Security policy](SECURITY.md)

---

<a id="zh"></a>

# 小愈 · AI 角色扮演与互动剧情

[English](#en) · **简体中文**

选一个角色，从一句对白开始演。想把故事玩久一点，可以用手帐回看前情。想和朋友一起玩，可以开一个推理房间，各自读本、交换线索。小微信里还有可以随时聊两句的 AI 好友。小愈提供网页版和安卓版，支持简体中文、繁體中文和英语。

[打开网页版](https://myxiaoyu.com/) · [下载安卓版](https://myxiaoyu.com/download/) · [查看更新记录](FEATURE-UPDATES.md)

## 2026 年 12 月 10 日更新

**个人剧情和小微信私聊都由你选的模型直接回复。** 模型先参考本轮可用的对话和相关记忆，再写出回答，省去了草稿写完后再请另一个模型核对的步骤。个人剧情里，以前失败的一轮可以回到原存档重试。小微信私聊的流式和普通回复都已更新。

12 月 6 日发布的**安卓版 1.1.21（构建 35）**支持收起回复提示，也能查看剧情回复参考了哪些近期对话和章节摘要。[安卓版说明](android/README.md)

## 可以怎么玩

| 玩法 | 你可以做什么 |
|---|---|
| 个人剧情 | 从内置剧本开始，或自己设定角色和开场。玩到后面，可以在手帐里搜索记忆、对照原文改章节摘要，也可以为每个存档单独决定是否自动整理后续章节。 |
| 小微信 | 在私人 AI 好友空间里聊近况，有私聊、群聊和朋友圈。虚拟手机沿用原有解锁条件。 |
| 好友共演 | 邀请 2～4 人文字共演。在《今晚，月亮寄错了》里，每个人拿到自己的角色本，经过两轮搜证后分别答题，再由房主揭晓。读本和搜证免费，AI 对戏单独确认、按量计费。 |
| 小说共写 | 选章数和篇幅，查看预估用量，再拟大纲、写正文、做修订。新内容从空章节开始写。 |
| 千世书 | 分享整个剧本，或让朋友从你选的开局进入。分享页按需加载展示内容。 |
| 小愈API站 | 用自己的站点密钥连接 SillyTavern 等兼容应用，查看可用模型、预估用量和单笔调用记录。 |

[进入好友共演](https://myxiaoyu.com/story-rooms) · [打开小愈API站](https://myxiaoyu.com/station)

<details>
<summary>查看早期版本截图</summary>

| 首页 | 小微信 |
|---|---|
| ![首页](docs/screenshots/01-home.png) | ![小微信](docs/screenshots/02-chat.png) |
| **理一理** | **剧情演绎** |
| ![理一理](docs/screenshots/03-reflect.png) | ![剧情演绎](docs/screenshots/04-roleplay.png) |

<img src="docs/screenshots/05-mobile.png" width="300" alt="小愈手机版界面" />
</details>

## 使用公开源码

网页端使用 React、TypeScript 和 Vite，Express 提供 API，安卓版通过 WebView 加载随包附带的网页界面。公开副本默认把记录保存在本地文件中，生产环境通过 `PERSISTENCE_PROVIDER=sqlite` 启用 SQLite。流式回复使用服务端推送事件（SSE）。发送失败时，界面会保留重试入口，错误提示不会作为角色说过的话写入存档。

仓库收录可公开的源码、测试和工程说明。线上版本另行配置服务参数、私有模型指令、控制台组件和媒体资源。12 月 10 日的回复补丁适用于**更新前的对应生产源码**，应用前会逐项核对版本。[补丁与使用条件](https://github.com/lucas8wong/xiaoyu-ai-emotional-companion/tree/40ec08a2db45b8fdb4a57f5e67f538bbf22d5822/deploy/patches/conversation-replies-20261210)

在独立的本地副本中开发时，可使用与公开仓库 CI 一致的 Node.js 24.22.1。需要调用外部服务的功能，可在本机 `.env` 中填写自己的服务凭据。

```sh
npm ci
npm run dev
```

打开 Vite 在终端显示的地址，API 默认使用 3001 端口。`npm run check` 检查类型，`npm run lint` 检查代码规范，`npm run test:wenyou` 运行文游测试，`npm run build:prod` 构建公开版本。

**12 月 10 日代码发布的验证结果。** 公开副本在本地构建成功，600 项文游测试全部通过。Node 测试（`npm test`）通过 1,369 项、跳过 2 项、失败 1 项。失败的集成测试文件 `conversationRecallDispatch.test.ts` 依赖单独配置的生产模型调度模块。GitHub CI 通过了类型和代码规范检查，随后停在 Node 测试。[该次代码发布的 CI 记录](https://github.com/lucas8wong/xiaoyu-ai-emotional-companion/actions/runs/48486689296)

[MIT 许可证](LICENSE) · [安全政策](SECURITY.md)
