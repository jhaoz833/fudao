# community-plays · 岛民作品上岛包

这里放**由 Zgent 开发、准备在浮岛灵感实验室上架**的能玩原型。每个子目录就是一份「上岛包」：

```text
community-plays/<slug>/
  manifest.json   fudao.play/1 清单：标题、玩法、作者、标签、配色、许可、来源、验收回执、sha256
  entry.html      单文件原型（≤ 300 KB）
  cover.svg       自动封面（1200×675）
  README.md       包内说明
```

## 怎么提交

1. 在 Zgent 打开 `/lab`，在原型卡上点 **「上架浮岛 ↗」**，确认标题 / 玩法 / slug / 署名 / 标签（改编他人作品时保留「改编自」），下载 `<slug>-fudao-play.zip`；
2. 解压后把 `<slug>/` 整个文件夹放到本目录；
3. 在仓库根执行 `npm run plays:build`（独立复检上岛校验并生成 `data/community_plays.json` 与 `data/community_plays_assets.json`）；
4. `npm run typecheck && npm run build` 通过后提交 PR —— CI 会再跑一遍 `npm run plays:build`，等岛主合入并部署。

## 二创（改编）

- 在浮岛作品页点 **「用 Zgent 改一改」**（本机 Zgent 需在运行），或直接访问 `http://127.0.0.1:8765/lab?import=<slug>`：
  Zgent 会从浮岛拉取作品、复检哈希后存到工作区 `lab/`，并回工作台预填改编提示；
- 改完在原型的「上架浮岛」弹窗里保留 **改编自（`remix_of`）**，导出后提交 PR；
- 构建脚本会校验 `remix_of` 指向本目录中存在的作品（不能悬空、不能指向自己），并自动生成「被改编」列表；原作页面会展示二创关系和原作者署名。

## 主题周与精选

- `community-plays/season.json`（可选）：`{ "title": "本周主题…", "hint": "…", "tag": "雨" }`，展示在浮岛灵感实验室。
- 上岛包 `manifest.json` 里可加 `"featured": true` 标为精选，卡片会排到前面并显示「✦ 精选」徽标。

## 上岛校验（6 项，任何一项不过不能上线）

单文件（无 `<script src>` / 外部样式 / `@import`）· 零外部依赖（无 `http(s)://` 外链）·
已写 `<title>` · 已写 `<meta name="description">` · 至少一个交互（input/button/事件监听）· 体积 ≤ 300 KB。

`npm run plays:build` 会自己重算一遍，不信任 manifest 里的 `verify` 字段；`entry.html` 的 sha256 与
`manifest.sha256` 对不上也会拒绝。

## 运行方式与安全

- 作品页在 `/lab/plays/<slug>`，原型放在 **`sandbox="allow-scripts"` 的 iframe（`srcDoc`）** 里运行，没有
  `allow-same-origin` —— opaque origin，读不到浮岛的 `localStorage` 与登录凭据。
- **不要把原型 HTML 直接放进 `public/`**：那样它会是同源页面，能碰到站点存储。原型只经由数据文件在沙箱里运行。
- 提交即表示确认原创或有权发布；许可随 `manifest.license` 声明（默认 CC-BY-4.0），二创在 `manifest.remix_of` 标注原作。
