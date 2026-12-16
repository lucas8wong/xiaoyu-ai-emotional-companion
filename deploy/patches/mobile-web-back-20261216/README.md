# Mobile browser Back after an attempted exit

Website · 2026-12-16 22:55 UTC+8

If a direct tab stays open after two presses on Home, the next interaction now restores Back. The first real click or keyboard activation creates a reusable browser entry. A restored tab can also recover if its older entries were discarded. The native Android callback is unchanged.

The bug was reproduced with Android system Back in Chrome on an isolated Android 14 emulator. Regression checks cover direct entry, leaving for a referring page, and using Chrome Forward to come back. They use test fixtures and do not establish behavior on iOS.

Apply to the matching Xiaoyu production checkout after the [earlier mobile navigation patch](../mobile-back-20261216/). Public main lacks the original browser coordinator. Run `git apply --check /path/to/web-back.patch` before `git apply /path/to/web-back.patch`. The patch changes only the browser coordinator and its tests.

SHA-256 · 5426cd1bf01a66b3680cd4424fb266f447d1a67c3d8709964478fe1977d0e3df

<a id="zh"></a>

# 手机网页尝试退出后仍可返回上级

北京时间 2026-12-16 22:55 网页上线。

新标签页在主页按两次返回后，如果没有上一页可退，再点开账号页，返回键仍能回到「我的」。首次点击或按键进入时建立可复用的浏览器记录。恢复旧标签页时，即使浏览器丢弃了之前的历史记录，也能恢复返回操作。安卓应用的原生回调保持不变。

在安卓 14 隔离模拟器的 Chrome 中，用系统返回键复现并验证。检查了直接打开、返回来源页和浏览器前进后重新进入。未在 iOS 上实测。

补丁只修改浏览器返回处理和测试。请在已包含[上次手机返回更新](../mobile-back-20261216/)的对应生产源码上，按上方命令先校验再应用。公开主分支缺少原始文件。
