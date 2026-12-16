## 这个 PR 做了什么

<!-- 一句话说清楚：新作品上岛 / 修复 / 功能 -->

## 新作品上岛包（如适用）

- [ ] 我已把 `<slug>/` 放到 `community-plays/` 下（`manifest.json`、`entry.html`、`cover.svg`、`README.md` 齐全）
- [ ] 本地 `npm run plays:build` 通过（6 项上岛校验 + entry.html 哈希 + 体积）
- [ ] 本地 `npm run typecheck && npm run build` 通过
- [ ] 作品为本人原创或已获授权，许可已在 `manifest.license` 声明，不含外链导流 / 二维码 / 索取个人信息
- [ ] 如果是改编（`remix_of` 非空），已填原作 slug，并确认原作的许可允许二创

## 安全与边界

- [ ] 没有把原型 HTML 直接放进 `public/`（只能经 `community-plays/` → `data/community_plays_assets.json` → 沙箱 `srcDoc` 运行）
- [ ] 没有在原型里引用外部脚本 / 样式 / 图片 / 字体（零外链）
