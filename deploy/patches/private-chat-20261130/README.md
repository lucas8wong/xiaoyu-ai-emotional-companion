# Small WeChat private chat update

This source update targets the production tree corresponding to the SHA-256 digests in `update.json`. It keeps adult relationship conversations in the current private chat, checks shared memories against available evidence, and discards a reply that contains only the retired navigation token. The selected model and its normal usage accounting still apply. The update also distinguishes a character-card import from a saved story and lets the character recall earlier messages from the private chat.

Use an offline copy of the deployed source with its existing dependencies. Some files require privately supplied replacements because they include internal model instructions or private test material. The public manifest identifies these files with `"private": true`. Provide their updated versions at the listed relative paths in a separate directory. The public repository alone does not contain the production sources needed for this update.

```sh
python apply_update.py /path/to/offline-source --private /path/to/private-updates
python apply_update.py /path/to/offline-source --private /path/to/private-updates --apply
```

The first command validates every preimage and resulting file digest. The second applies the changes after these checks. Run it again to verify the completed tree. Each file is replaced atomically, and an interrupted update can resume. Run the project's tests and normal release process from the patched source.

<a id="zh"></a>

# 小微信私聊更新

此更新适用于与 `update.json` 中 SHA-256 匹配的生产源码。成年人之间双方愿意的亲密对话可以留在当前私聊。涉及共同回忆时，角色按现有记录回答；仅含旧跳转标记的回复进入失败重试。模型选择与实际用量计费沿用当前设置。从角色卡加入小微信时，角色仍可承接此前私聊中已经说过的事。

请在具备既有依赖的离线生产源码副本中运行上面的命令。清单中标为 `"private": true` 的文件含内部提示或私有测试材料，由部署方按对应相对路径私下配置。第一条命令核对每份源码的前置及结果摘要，第二条核对通过后写入。中途停止可重新执行。完成后按项目约定测试、构建与发布。
