# Player settings in continuing stories

This December 11 update carries saved player names and character details into story replies and suggestions. It keeps the player's current name available when an earlier scene uses the original template name.

Apply the manifest to an offline copy of the production source from immediately before this update. The public main branch uses a separate baseline. The changed server identity instructions are privately provisioned. Place the matching updated file at `api/services/roleplayIdentity.ts` inside your private updates directory. The manifest pins its SHA-256 along with the other source files.

Using Python 3.9 or later, check the offline source and synthetic tests, then apply the verified changes.

```sh
python apply_update.py /path/to/offline-source --full --private /path/to/private-updates
python apply_update.py /path/to/offline-source --full --private /path/to/private-updates --apply
```

The applicator checks UTF-8 text with normalized LF line endings. Repeating the first command after application verifies that all selected files match the expected results. Use the normal test, build and publication steps on the complete source.

<a id="zh"></a>

# 续玩剧情时的玩家设定

12 月 11 日更新后，剧情回复和接话建议会读取已保存的玩家姓名和角色设定。遇到仍然提及剧本原名的旧场景时，系统会向模型标明玩家当前使用的姓名。

补丁适用于本次更新前的离线生产源码，公开主分支使用另一份源码基线。更新后的服务端身份指令文件由项目方私下提供，请按 `api/services/roleplayIdentity.ts` 的相对路径放入私有更新目录。清单记录了该文件和其他源码的 SHA-256。

使用 Python 3.9 或以上版本执行上面两条命令。第一条核对源码与合成测试，第二条写入核验过的文件。再次执行第一条可以核实结果。随后按项目流程测试、构建和发布。
