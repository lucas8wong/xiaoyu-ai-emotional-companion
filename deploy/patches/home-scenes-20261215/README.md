# Xiaoyu Home • 15 December 2026

## 2026-12-16 00:13 (UTC+8) · Faster theme changes and shared scenery

The website uses lightweight picker images, avatars and companion portraits. Phone hero images and backgrounds match the responsive layout. Browsing and applying use the same image URLs as the home screen. The Zen and Healing storybooks reuse their neighbours’ landscape.

Apply `home.patch` and `play.patch` in order to the matching application source first. Then verify and apply the incremental update. The public main branch does not include all of the original art and components.

```sh
git apply --check --binary /path/to/speed.patch
git apply --binary /path/to/speed.patch
node scripts/run-tests.mjs tsx --test test/unit/homeEntryScene.test.ts test/unit/skinArtwork.test.ts
```

Speed patch SHA-256 `2bfcba10a8efdb2683248377882a56ece07526060a1875fda64ca6b8bbfb2c0d`

## 2026-12-15 23:30 (UTC+8) · Play Together artwork

The website update uses full illustrations for the three main entrances in all 12 premium themes. Each set of playing cards features artwork from the same theme. Three more themes use new layered foregrounds. The two remaining illustrations and all gameplay are unchanged. Apply `home.patch` first. Then run the following in the same source tree.

```sh
git apply --check --binary /path/to/play.patch
git apply --binary /path/to/play.patch
node scripts/run-tests.mjs tsx --test test/unit/homeEntryScene.test.ts
```

Play patch SHA-256 `4a73349edd57f73fffdebbb49bb6d1edd8ed520c1a773dddb5a8c5a103a3a151`

The website release uses the theme-specific artwork for five destinations and a preview before applying a theme. The attached Git binary patch includes 25 transparent WebP files, interface changes and the entry artwork test. It targets the matching December 15 application source. The public main tree predates some of those components.

From an offline copy of the matching application source, verify the patch before applying it. If the check fails, compare revisions first. The release requires the existing skin artwork, shop bags and wallet scene files.

```sh
git apply --check --binary /path/to/home.patch
git apply --binary /path/to/home.patch
node scripts/run-tests.mjs tsx --test test/unit/homeEntryScene.test.ts
npm run check
```

Patch SHA-256 `d5b893cb543923116f19c97f53da41b1a3596aaad96ffbaf69f3fd13ad7b81e4`

<a id="zh"></a>

## 2026-12-16 北京时间 00:13 · 换肤提速与首页场景统一

网页版的主题卡片、头像和精灵列表使用缩略图。手机背景和主图按屏幕尺寸加载，东方禅意和小愈治愈系的书卷沿用相邻入口的风景。在对应应用源码依次应用 `home.patch` 和 `play.patch` 后，按上方命令校验并应用 `speed.patch`。

## 2026-12-15 北京时间 23:30 · 一起玩插画

网页版已更新。12 套付费皮肤的三个主入口均采用完整场景插画，牌面取材于同一套皮肤的原画。经典、星空和小愈治愈系也更新了前景，棉花糖与东方禅意保持原样，玩法不变。请先应用 `home.patch`，再按上方命令校验并应用 `play.patch`。

# 小愈首页 · 2026 年 12 月 15 日

首页五个入口按皮肤更换插画，切换主题前可以先预览。补丁含 25 张透明 WebP 插画、界面调整和入口插画测试，适配 12 月 15 日对应版本的应用源码。公开主分支的部分组件较早，应用补丁前请在匹配的离线源码副本上用上方命令检查。若检查失败，先核对版本。补丁沿用原有皮肤、商城购物袋和元气卡素材。

## 2026-12-15 22:45 (UTC+8) · Home artwork for 17 themes

**Published on the website.** Home and the first-visit guide now share destination illustrations. The five entrances use 25 new transparent foregrounds plus the current theme's existing letters, books, bags and community artwork. Mobile screens use three primary tiles above two horizontal links. The shop and community views carry the theme into their headers and selected states. Announcements and the inbox have a place in the page flow to avoid covering energy actions.

The appearance preview separates browsing from applying a theme. Display samples track the opacity controls. The tour, more menu, about page, inbox, check-in, journey, invitations and rankings use the updated layout. Story saves, shared rooms, the game selector and the novel shelf surface existing progress. The energy guide, ledger, membership and pack dialogs were adjusted for narrow screens, focus return and the actual entitlement cycle.

The SEO release passed 99 story preview checks, type checking and the staged browser checks. Cache tests passed 597 cases. The homepage, health response and 124 resources were checked at both the origin and the public site. The released files passed 68 isolated layout checks and a 17-step switch and reload test using mock accounts. The focused suite passed 106 of 107 tests. Its repository-wide brand test still reports two existing labels in `storyOrganizationClient.ts`. No payments were made. The APK and backend were unchanged.

<a id="zh-home-scenes-20261215"></a>

## 2026-12-15 北京时间 22:45 · 首页五个入口按 17 套皮肤分别设计

**网页版已上线。** 新绘 25 张透明前景，搭配各皮肤已有的信笺、书页、购物袋和广场原画。手机端上方为小微信、一起玩和进入剧情，下方为商城和广场两条横幅。新手引导同步使用玩法图，商城和广场的页头、选中态延续当前皮肤。信箱和活动移入首页快捷区，避免遮挡元气购买按钮。

外观可先预览再应用，显示页的示例随透明度变化。同步调整导览、更多菜单、关于、信箱、打卡、旅程、邀请和排行榜。剧情、共演、一起玩和小说书架优化现有进度展示。元气指南、账本、会员和元气包改善窄屏排版、弹窗焦点返回和权益周期说明。

正式构建通过 99 项剧情预算校验、类型检查和浏览器兼容检查。缓存测试 597 项通过。本机和公网分别验收首页、健康检查与 124 个资源。发布产物用模拟账号完成 68 组布局检查，以及同页 17 次切肤和刷新保留测试。专项测试 107 项中 106 项通过，全站品牌名检查仍命中 `storyOrganizationClient.ts` 的两处既有文案。未实付、未更新 APK、未改后端。
