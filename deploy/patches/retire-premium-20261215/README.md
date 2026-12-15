# Membership sales on 15 December 2026

Plus, Pro and Max remain available. Prestige and Sovereign are closed for new sales, including upgrade quotes, QR orders, Stripe checkout and new administrator grants. Existing purchases retain their original service terms and receipts. The catalogue distinguishes active offers from historical plan identifiers. No database migration or price change is required.

This update targets the matching deployed source tree. The public repository predates some of these modules. Keep the private release files for the administrator route and the three marked test fixtures at their original relative paths. The manifest uses normalized UTF-8 source fingerprints. It contains no account or financial records.

On an offline copy, run the following checks from this directory with the private release directory supplied separately.

```sh
python apply_update.py /path/to/source --full --private /path/to/private
python apply_update.py /path/to/source --full --private /path/to/private --apply
python apply_update.py /path/to/source --full --private /path/to/private
```

The last check must report zero pending files. In the restored tree, run the focused membership tests plus the standard website release checks before deployment.

```sh
node scripts/run-tests.mjs tsx --test --test-concurrency=1 test/unit/retiredPremiumCheckout.test.ts test/unit/retiredMembershipOffers.test.ts test/unit/membershipJourney.test.ts test/integration/maxMembershipPurchase.test.ts
npm run check
npm run test:cache
npm run test:story-preview
```

<a id="zh"></a>

# 2026 年 12 月 15 日会员停售更新

新开通保留 Plus、Pro 和 Max。尊享与至尊停止新购、升级、扫码下单、Stripe 结账及管理端新开通。已购周期继续按原权益履行，历史订单仍可查。无须迁移数据或调整其他商品价格。

公开基线早于部分在用模块。请准备与发布版本匹配的离线源码，按原路径提供清单内标记为私有的管理端路由和三个测试文件。按上方顺序检查、应用并再次核验，确认待处理文件归零后再运行会员专项和网站发布检查。
