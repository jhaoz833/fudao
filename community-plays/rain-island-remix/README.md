# 上岛包 · 雨岛 · 潮汐星雨

- slug: `rain-island-remix`
- 作者: @jhaoz833
- 许可: CC-BY-4.0
- 上岛校验: ✓ 6/6 通过（单文件 / 无外链 / title / description / 可交互 / 体积）
- entry.html sha256: `4559509ab132ba714b3bf2b049eddd25d90de763892f3851b84729051a7b5033`
- 改编自: `rain-island`（上岛后会署名原作者并出现在原作页面）

## 怎么上线

1. 解压后把整个 `rain-island-remix/` 文件夹放到浮岛仓库的 `community-plays/` 目录下；
2. 本地可在浮岛仓库执行 `npm run plays:build`（独立复检 manifest 与 entry.html）再 `npm run build` 预览；
3. 提交 PR：CI 会自动复检所有上岛包，合入并部署后访问 `https://jhaoz833.github.io/lab/plays/rain-island-remix`。

> 上岛包只包含单文件原型、清单、封面与验收回执；浮岛会把原型放进不带同源权限的沙箱 iframe 里运行，不暴露为同源页面。二创请保留 `remix_of`，原作页面会列出改编作品。
