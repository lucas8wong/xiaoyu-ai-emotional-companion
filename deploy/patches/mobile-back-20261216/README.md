# Mobile Back in Xiaoyu

Website · 2026-12-16 22:17 UTC+8
Android 1.1.23 (37) · 2026-12-16 22:36 UTC+8

Back closes the topmost active layer before moving up a level. For example, leaving a theme preview returns to Appearance. Leaving Inbox returns to Profile when opened there. Draft editors keep their discard checks. On Home, press Back twice within four seconds to exit.

This source patch targets the matching December 16 production checkout. Public main lacks some of the original files. From the matching checkout, run `git apply --check /path/to/back.patch` before `git apply /path/to/back.patch`. The patch includes the Android version change and focused tests. Keep the regular web and Android staged build checks.

The [official download](https://myxiaoyu.com/download/) offers an in-place upgrade. The Android 14 emulator retained synthetic local storage, cookies and IndexedDB across the upgrade from build 36. Native Back was tested in the guest profile, Small WeChat and Home. This did not exercise a physical handset.

- Patch SHA-256 `5687967a2eebacbdb2bbb2aa2ccd5e6163aca63f59e2497eeaf220741774a468`
- APK SHA-256 `a1c3108bfef4f6b71a6692e5a3f44b602c43c755b44bd9349c4f0d9d0e62e18f`

<a id="zh"></a>

# 小愈手机返回键

北京时间 2026 年 12 月 16 日，网页 22:17 上线，安卓 1.1.23（构建 37）于 22:36 开放更新。

按一次返回，先收起最上层的菜单或预览。外观预览退回外观设置，从「我的」打开的信箱退回「我的」。编辑时保留放弃修改的确认。回到主页后，四秒内按两次才退出。

补丁含本次前端修改、安卓版本号和专项测试。请在对应的 12 月 16 日生产源码上按上方命令先校验再应用，公开主分支缺少部分原始文件。网页和安卓构建继续使用原有发布检查。

安卓用户可从[官网下载](https://myxiaoyu.com/download/)覆盖安装。安卓 14 模拟器从构建 36 升级后保留了测试用的本地存储、Cookie 和 IndexedDB。游客个人页、小微信与主页通过系统返回键测试，未在实体手机上测试。
