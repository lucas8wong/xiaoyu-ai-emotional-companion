# Automatic feedback for key features

Website and server update · 2026-12-16 18:24 UTC+8

The patch extends automatic support reporting to streaming, voice, background generation and API failures. It uses existing feedback stores and keeps synthetic traffic separate. It introduces no additional model calls or payment retries. Delivery can be interrupted by outages, queue expiry and rate limits.

Apply this incremental patch to the matching application checkout. The public main branch lacks some dependencies of the deployed application. Private console resources, configuration, user information and local QA output are excluded.

    git apply --check --binary /path/to/feedback.patch
    git apply --binary /path/to/feedback.patch
    node scripts/run-tests.mjs tsx --test --test-concurrency=1 test/integration/apiFailureFeedback.test.ts test/unit/streamFailureFeedback.test.ts test/integration/feedbackIsolation.test.ts
    npm run test:cache
    npm run test:story-preview

SHA-256 · 86bc3736adb1684425f4c894e31d7751c66febc527ad92f2f78074dcf3f89526

<a id="zh"></a>

# 关键功能自动反馈

网站和服务端更新 · 北京时间 2026-12-16 18:24

剧情、小微信、千世书、语音、部分后台任务和接口新增技术故障上报。沿用现有反馈存储和测试隔离，不新增模型调用或支付重试。断网、队列过期和频率限制仍会影响送达。

增量补丁适用于对应版本的完整应用源码，公开主分支缺少部分基础依赖。请按上方命令校验、应用和回归。补丁不含私有控制台、环境配置、用户资料和本机验收输出。
