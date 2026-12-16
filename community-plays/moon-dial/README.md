# 上岛包 · 望舒的月亮拨盘

- slug: `moon-dial`
- 作者: @jhaoz833
- 许可: CC-BY-4.0
- 上岛校验: ✓ 6/6 通过（单文件 / 无外链 / title / description / 可交互 / 体积）
- entry.html sha256: `8527ef047b8b8e1d1020bfff347370053a5e7423c3a57e56f37caeacc497ef43`

## 怎么上线（P0 手工上架）

1. 解压后把整个 `moon-dial/` 文件夹放到浮岛仓库的 `community-plays/` 目录下；
2. 在浮岛仓库执行 `npm run plays:build && npm run build`（会独立复检一遍 manifest 与 entry.html）；
3. 提交 PR / 交给岛主合入，部署后访问 `https://jhaoz833.github.io/lab/plays/moon-dial`。

> 上岛包只包含单文件原型、清单、封面与验收回执；浮岛会把原型放进沙箱 iframe（独立域 / srcdoc）里运行，不暴露为同源页面。
