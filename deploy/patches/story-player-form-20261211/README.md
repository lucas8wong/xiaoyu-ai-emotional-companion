# Preserve player settings during edits

This follow-up updates the story editor and checks the active story archive before generating suggestions. The editor retains player details when someone changes an individual field such as the name.

Apply the [December 11 player settings patch](../story-player-settings-20261211/) first, including its tests. From this directory, use Python 3.9 or later to check and apply the follow-up to the same offline source.

```sh
python apply_update.py /path/to/offline-source --full
python apply_update.py /path/to/offline-source --full --apply
python apply_update.py /path/to/offline-source --full
```

The last command verifies the resulting file hashes. Complete the usual tests, build and release checks on the updated source.

<a id="zh"></a>

# 编辑玩家设定时保留其他字段

这次补充修复针对剧情编辑表单和接话建议。玩家改名时会保留其他已保存的角色信息。生成接话建议前也会核对当前剧情档案。

先对离线生产源码应用 [12 月 11 日玩家设定补丁](../story-player-settings-20261211/)，并带上测试文件。再从本目录执行上面三条命令，依次核验、写入和复核结果。需要 Python 3.9 或以上版本。完成后按项目流程测试、构建和发布。
