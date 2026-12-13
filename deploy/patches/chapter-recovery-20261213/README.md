# Personal story chapter recovery

This update gives the existing structured repair pass the location and type of invalid fields. It pauses repeated automatic work on the same source, limits automatic retries during a shared provider outage and preserves verified sections of an interrupted batch. It retains manual recovery, source verification, account and run isolation, and final settlement checks. No additional paid probe is required.

The manifest targets the matching deployed sources. The public application baseline predates those modules. Use an offline copy of the matching source with its existing dependencies. Supply the updated files marked `private` from the private release at the same relative paths. Those files include internal model instructions, operator code and private test fixtures. Deploy the private console page and script together through the existing website process. No database rewrite is needed.

```sh
python apply_update.py /path/to/source --full --private /path/to/private
python apply_update.py /path/to/source --full --private /path/to/private --apply
python apply_update.py /path/to/source --full --private /path/to/private
```

The first command checks input and result digests. The second writes the verified changes. The last should report zero pending changes. In the updated offline source, run the focused tests, cache contract and story preview gate before the normal build.

```sh
node --import tsx --test --test-concurrency=1 test/unit/chapterFailureDiagnostics.test.ts test/unit/storyFactDiagnostics.test.ts test/unit/storyOrganizationRetry.test.ts test/unit/chapterMemoryOperations.test.ts test/unit/storyFirstPassMemory.test.ts test/integration/storyOrganizationWorker.test.ts test/integration/storyOrganizationCheckpoint.test.ts test/integration/storyChapterPrevention.test.ts
npm run test:cache
npm run test:story-preview
```

<a id="zh"></a>

# 个人剧情章节整理恢复

既有修复请求会标明错误字段和位置。同一原文反复失败时暂停自动重试，上游集中故障时限制新的自动调用。跨章任务中断后，重新核对通过的片段可以复用。手动恢复、原文校验、账号与存档隔离和最终结算检查均保留，无需额外付费探测。

公开仓库的应用源码较早。请使用对应部署版本的离线副本和已有依赖，按清单的相对路径私下提供标记为 `private` 的更新文件，包括内部模型指令、管理端代码和私有测试材料。私有控制台页面和脚本通过原有网页流程一起部署，无需改写历史记录。

上方三条命令依次核对文件摘要、应用更新和复查。最后应显示没有待更新文件。在离线副本中运行专项测试、缓存和剧情试算检查，再按正常流程构建。
