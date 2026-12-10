# December 10 conversation reply update

Personal stories and Small WeChat private chats use their selected model to answer with the history and memory retrieved before generation. This update retires the separate model call that checked a completed answer. An archive-backed private reply still checks for memory changes or deletion before delivery. Earlier failed story turns can use the ordinary retry flow.

The patch targets the offline production source immediately before the two December 10 releases. The public main branch has a different source baseline. Use Python 3.9 or newer. The commands below check the application changes, both retired backend modules, the interface changes and the accompanying memory documentation. Add `--apply` to write the checked results.

```sh
python apply_update.py /path/to/offline-source
python apply_update.py /path/to/offline-source --apply
```

For the complete regression suite, supply the updated private fixtures at the relative paths marked `private` in `changes.json`. The full selection also updates the test commands and removes two retired tests.

```sh
python apply_update.py /path/to/offline-source --full --private /path/to/private-fixtures
python apply_update.py /path/to/offline-source --full --private /path/to/private-fixtures --apply
```

The manifest uses SHA-256 of UTF-8 text with LF line endings. Numeric edits index Unicode characters in that normalized text. The long-conversation test script also checks and removes exactly one retired setting before checking the rest of its source digest. The program validates the entire selection before writing, preserves uniform LF or CRLF endings and accepts completed files on retry. Run in an offline source copy with no other writers. Use the ordinary build and release process after verification.

<a id="zh"></a>

# 12 月 10 日剧情与私聊回复更新

个人剧情和小微信私聊都会先检索可用的前文与记忆，再由玩家选定的模型回答。本次移除了答完后再调用模型核对草稿的步骤。引用历史记录的私聊回复在交付前仍会核对记忆版本和删除状态。先前失败的剧情消息可以在原存档里重试。

补丁适用于 12 月 10 日两次发布前的离线生产源码。公开主分支使用不同的源码基线。需要 Python 3.9 或以上版本。第一组命令先核验应用源码、两个退役服务模块、界面与记忆说明，加入 `--apply` 后写入。第二组命令同时更新测试及其运行命令，需要在私下准备的目录里放入清单标有 `private` 的两份更新后夹具。程序先验证所选文件的 SHA-256，写入中断后可重跑。请在无人并发改动的离线副本中执行，核验完毕后按项目流程构建和发布。
