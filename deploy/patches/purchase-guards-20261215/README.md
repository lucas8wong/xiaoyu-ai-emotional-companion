# Limits on duplicate purchases and stalled requests

This update coordinates text game generation slots, proactive messages and skin renders on one production writer. It delays repeated outreach and Moments work after failures. Xiaoyu API Station ends stalled requests after five minutes without progress and retains valid usage evidence. The provider integrations stop automatic retries in the presence of a positive error receipt or an uncertain image submission. Unconfirmed SMS sends keep the reserved daily slot. Prices, historical receipts and membership benefits are unchanged.

Use an offline copy of the matching deployed sources with its existing dependencies. The public baseline predates some of the services. The manifest contains the changes to five modules and fingerprints for the remaining server modules and regression fixtures. Supply the files marked private from the matching private release at their original relative paths. The independent private supplier test stays in the private release. No database rewrite is required.

```sh
python apply_update.py /path/to/source --full --private /path/to/private
python apply_update.py /path/to/source --full --private /path/to/private --apply
python apply_update.py /path/to/source --full --private /path/to/private
```

Check that the final command reports zero pending files. Run the focused offline tests, type checks and prompt contracts on the restored copy.

```sh
node --import tsx --test --test-concurrency=1 test/integration/billedFailureRetry.test.ts test/integration/chatDailyLifeBilling.test.ts test/integration/momentsDemand.test.ts test/integration/reengageTouch.test.ts test/integration/skinGenerationCosts.test.ts test/integration/stationMonitoring.test.ts test/integration/textgameGeneration.test.ts test/unit/imageOverload.test.ts test/unit/scenarioGenerator.test.ts test/unit/smsSpendGuard.test.ts
npm run check
npm run test:cache
npm run test:story-preview
```

<a id="zh"></a>

# 重复采购与长时间无进展保护

文游、主动文案和皮肤生成共用各自的并发限制。召回和朋友圈失败后延迟重试。小愈API站五分钟无进展时结束请求并保留有效用量。模型已返回正额错误凭据或出图提交结果不明时停止自动重试，短信发送结果不明时保留当日预算占用。价格、历史凭证和会员权益保持不变。

使用与部署版本匹配的离线源码及依赖。公开基线早于部分模块。清单包含五个模块的差异，其他服务模块和回归夹具仅记录校验值。请从配套私有发布包按原相对路径提供标记为私有的文件。独立的供应商测试保留在私有包中。按上方顺序预检、应用、再核验，确认待处理文件归零后执行离线测试与类型、缓存和剧情试算检查。无需重写数据库。
