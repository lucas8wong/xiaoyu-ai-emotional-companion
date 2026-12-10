<a id="en"></a>

# Xiaoyu · AI roleplay and interactive stories

**English** · [简体中文](#zh)

Play a character in a branching story, invite friends to solve a mystery, or catch up with an AI friend in Small WeChat. Xiaoyu runs on the web and on Android.

[Open Xiaoyu](https://myxiaoyu.com/) · [Product updates through December 10, 2026](FEATURE-UPDATES.md)

---

## Screenshots

| Home | Small WeChat |
|---|---|
| ![Home](docs/screenshots/01-home.png) | ![Chat](docs/screenshots/02-chat.png) |

| Reflect | Roleplay |
|---|---|
| ![Reflect](docs/screenshots/03-reflect.png) | ![Roleplay](docs/screenshots/04-roleplay.png) |

<p align="center"><img src="docs/screenshots/05-mobile.png" width="330" alt="Mobile" /></p>

---

## What it does

| Feature | Notes |
|---|---|
| **Small WeChat** | Private AI friends, one-to-one conversations, group chats and Moments. The virtual phone has its own unlock requirements. |
| **Friend story rooms** | Invite 2–4 people to play by text. In the Moon Mail mystery, each player reads a private role and submits an answer before the reveal. |
| **Xiaoyu API Station** | Connect a compatible external app, manage an account key and review usage by model. |
| **Reflect** | A five-step structured flow that turns a free-form message into an emotion note plus a short warm story |
| **Roleplay** | A scenario engine with branching stories, user-created characters and content gating |
| **Long-term memory** | The companion remembers what matters, with each memory carrying a time anchor resolved in the user's own timezone |
| **Mood check-in** | Daily mood, streaks, a 30-day calendar and emotion trend curves |
| **Three languages** | Simplified Chinese, Traditional Chinese and English — the UI *and* the AI replies follow the choice |
| **Accounts & quota** | Email sign-up, password recovery, invitations, and a credit-based daily quota |
| **Membership** | Stripe checkout with webhook-driven entitlement unlocks |
| **Admin console** | Order confirmation, user management, funnel, feedback, audit log and API cost reporting |

---

## Engineering highlights

- **Streaming chat over SSE** with a typewriter UI, cancel-on-disconnect, and honest failure states
  instead of pretending a broken reply was a real one.
- **Persona prompt engineering**: layered system prompts assembled from a single source of truth, with
  explicit anti-injection boundaries — and a hard rule that system or fallback copy can never be written
  into the message store, so it can never be mistaken for something the character said.
- **Content safety that actually holds**: input is normalised across Simplified/Traditional Chinese
  before matching, and covers homophones, split characters, pinyin and English slang.
- **Long-term memory with structure**: every entry carries a time anchor, a kind and a status, and is
  injected together with "now" at minute granularity in the user's timezone.
- **Usage and billing** record metered calls and show the player their Energy usage.
- **Storage abstraction**: one persistence layer with atomic writes, migrated from JSON files to SQLite
  behind a single interface.
- **Tests first**: 1,200+ unit and integration tests (`node:test` + tsx) covering quota, safety, memory,
  payments and the API surface, plus headless end-to-end checks in `scripts/verify/`.

---

## Tech stack

- **Frontend** — React 18 · TypeScript · Vite · Tailwind CSS · Zustand · react-router v7
- **Backend** — Node.js · Express · tsx (ESM), single process
- **AI** — Story and Small WeChat use server-configured model choices. Xiaoyu API Station has its own catalogue.
- **Payments** — Stripe, with webhook-driven entitlement unlocks
- **Data** — SQLite behind a small storage abstraction
- **Deployment** — self-hosted Express behind Cloudflare, with Docker support

---

## Getting started

````bash
npm install
# create a .env and fill in your own keys (variable names are read from the environment)
npm run dev                   # Vite frontend + nodemon backend on :3001
````

Production build:

````bash
npm run build:seo             # vite build + prerender
npm run start:prod            # Express serves dist/ + public/ on :3001
````

Useful scripts: `npm run check` (type-check) · `npm run lint` · `npm test` (unit + integration).

---

## Repository notes

This repository contains selected source, tests and engineering notes. The live deployment also uses privately provisioned model instructions, console components, media and service configuration. Product update notes describe the live app. Source patches list their required baseline in their own README.

The full public test run currently stops one integration test file at import time. `conversationRecallDispatch.test.ts` exercises production model dispatch and depends on modules absent from this checkout. The archive recall unit and SQLite integration tests run in the public checkout.

---

## License

MIT — see [LICENSE](LICENSE).

---
---

<a id="zh"></a>

# 小愈（Xiaoyu）· AI 角色扮演与互动剧情

[English](#en) · **简体中文**

你可以在分支剧情里扮演一个角色，邀请朋友一起读本推理，也可以打开小微信，找 AI 好友聊聊近况。小愈提供网页版和安卓版。

[打开小愈](https://myxiaoyu.com/) · [查看截至 2026 年 12 月 10 日的产品更新](FEATURE-UPDATES.md#zh)

---

## 界面截图

| 首页 | 小微信 |
|---|---|
| ![首页](docs/screenshots/01-home.png) | ![小微信](docs/screenshots/02-chat.png) |

| 理一理 | 剧情演绎 |
|---|---|
| ![理一理](docs/screenshots/03-reflect.png) | ![剧情演绎](docs/screenshots/04-roleplay.png) |

<p align="center"><img src="docs/screenshots/05-mobile.png" width="330" alt="移动端" /></p>

---

## 核心功能

| 功能 | 说明 |
|---|---|
| **小微信** | 你的私人 AI 好友空间，有私聊、群聊和朋友圈。虚拟手机沿用原有解锁条件。 |
| **好友共演** | 邀请 2～4 人文字共演。推理本《今晚，月亮寄错了》里，每个人读自己的角色本，全员提交答案后揭晓。 |
| **小愈API站** | 连接兼容的外部应用，管理自己的密钥，按模型查看使用记录。 |
| **理一理** | 五步结构化流程：把一段倾诉变成情绪笔记 + 一段暖心故事 |
| **剧情演绎** | 分支剧情引擎，支持自建角色与内容分级 |
| **长期记忆** | 记住你在意的事，每条记忆带时间锚，按**你所在时区**解析 |
| **心情打卡** | 每日心情、连续天数、近 30 天日历、情绪趋势曲线 |
| **三语言** | 简体中文 / 繁體中文 / English，**界面与 AI 回复**都跟随语言 |
| **账户与额度** | 邮箱注册、找回密码、邀请好友、按点数计的每日额度 |
| **会员** | Stripe 结账，webhook 驱动权益自动开通 |
| **运营后台** | 订单确认、用户管理、漏斗、反馈、审计日志与 API 成本统计 |

---

## 工程要点

- **SSE 流式对话**：打字机效果、断开即取消，失败就如实显示失败，而不是把假回复当成角色说过的话。
- **人格提示词工程**：分层 system prompt 由**单一真源**拼装，带明确的反注入边界；并有一条硬规则
  系统提示与兜底文案**绝不写入消息集合**，从根上避免被当成「角色说过的话」。
- **真正拦得住的内容安全**：匹配前先做简繁归一，并覆盖谐音、拆字、拼音与英文俚语。
- **有结构的长期记忆**：每条记忆带时间锚、类型与状态，注入时同时给出「现在」（分钟级、按用户时区）。
- **用量与账单**会记录计量调用，玩家可以查看自己消耗的元气。
- **存储抽象**：单一持久化层 + 原子写，从 JSON 文件平滑迁移到 SQLite。
- **测试优先**：1,200+ 单元与集成测试（`node:test` + tsx），覆盖额度、内容安全、记忆、支付与 API
  面；另有 `scripts/verify/` 下的 headless 端到端脚本。

---

## 技术栈

- **前端** — React 18 · TypeScript · Vite · Tailwind CSS · Zustand · react-router v7
- **后端** — Node.js · Express · tsx（ESM），单进程
- **AI** 由服务端配置剧情和小微信可选的模型，小愈API站有独立的模型目录。
- **支付** — Stripe，webhook 驱动权益开通
- **数据** — SQLite + 一层轻量存储抽象
- **部署** — 自部署 Express + Cloudflare 回源，另附 Docker 支持

---

## 快速开始

````bash
npm install
# 自建 .env 并填入你自己的密钥（变量名由环境变量读取）
npm run dev                   # Vite 前端 + nodemon 后端，:3001
````

生产构建：

````bash
npm run build:seo             # vite build + 预渲染
npm run start:prod            # Express 托管 dist/ 与 public/，:3001
````

常用脚本：`npm run check`（类型检查）· `npm run lint` · `npm test`（单元 + 集成）。

---

## 仓库说明

本仓库收录可公开的源码、测试和工程说明。线上部署另行配置私有模型指令、控制台组件、媒体和服务参数。产品更新记录描述线上体验，各源码补丁的 README 注明适用的基础版本。

公开版全量测试中，`conversationRecallDispatch.test.ts` 依赖单独配置的生产模型调度模块，会在导入阶段失败。历史对话召回的单元测试和 SQLite 集成测试可以在本仓库独立运行。

---

## 许可证

MIT。见 [LICENSE](LICENSE)。
