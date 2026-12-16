<div align="center">

<img src="public/images/invite-cover.jpg" width="760" alt="浮岛 · Floating Island"/>

# 浮岛 · Floating Island

**一座漂在星海里的个人小岛 —— 收藏图片、文字，和说不完的心情。**

[![在线访问](https://img.shields.io/badge/%F0%9F%9A%80_%E5%9C%A8%E7%BA%BF%E6%90%AD%E5%B2%9B-jhaoz833.github.io-8ea2ff?style=for-the-badge)](https://jhaoz833.github.io)
[![构建部署](https://github.com/jhaoz833/jhaoz833.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/jhaoz833/jhaoz833.github.io/actions/workflows/deploy.yml)
[![PWA 可安装](https://img.shields.io/badge/%F0%9F%93%B2_PWA-%E5%8F%AF%E5%AE%89%E8%A3%85-b39dff?style=for-the-badge)](#-安装到桌面)
[![License: MIT](https://img.shields.io/badge/%E2%9A%96%EF%B8%8F_License-MIT-f5d9a0?style=for-the-badge)](LICENSE)

*白天做设计，晚上收集星光。*

<img src="docs/screenshots/home.png" width="820" alt="浮岛首页"/>

</div>

## ✨ 它是什么

浮岛是一座漂浮在星海里的个人小岛：发布图文动态、入藏珍视的作品、
听歌的时候让浮岛当你的逐句歌词屏。
GitHub 账号登陆上岛，每个岛民都有一座**可以装修的专属小岛**。

| 功能 | 说明 |
|---|---|
| 📝 图文动态 | 朋友圈式卡片流，支持搜索、标签与年份筛选，每条动态可永久链接 |
| 🖼 宝库 | 作品策展展示：巡展区、观展灯箱、献星致敬，每件藏品可永久链接 |
| 🏝 专属小岛 | GitHub 登陆后装修你的小岛，开启跟随让它漂进动态页陪你聊天 |
| 🎣 星海垂钓 | 抛竿、收线、星鱼图鉴与鱼竿成长，夜钓与流星雨会带来稀有鱼 |
| 🎵 音乐灯牌 | 内置播放器 + 伴唱模式：搜一首正在听的歌，浮岛实时逐句滚动歌词 |
| 📲 PWA | 可安装到手机桌面与电脑，离线也能开壳听歌 |
| 💬 评论与点赞 | GitHub Discussions 驱动，点赞时小岛会欢呼 |
| 🛰 岛民作品 | Zgent 上岛包（`community-plays/`）经复检后上架，作品页 `/lab/plays/<slug>` 沙箱 iframe 试玩；「用 Zgent 改一改」可把作品导入本机 Zgent 二创，创作者主页 `/lab/creators/<login>` |

<img src="docs/screenshots/treasury.png" width="820" alt="宝库页"/>

## 📥 安装到桌面

浮岛是 PWA（渐进式 Web 应用），**无需下载安装包**，浏览器内一键装成独立应用：

**Windows / macOS / Linux（Chrome / Edge）**

1. 用 Chrome 或 Edge 打开 [jhaoz833.github.io](https://jhaoz833.github.io)
2. 地址栏右侧会出现 **安装图标**（若没有，刷新一次页面）
3. 点击安装 → 独立窗口运行，任务栏/开始菜单出现浮岛图标

**Android（Chrome）**

> 菜单 → 「安装应用 / 添加到主屏幕」

**iPhone / iPad（Safari）**

> 底部分享菜单 → 「添加到主屏幕」

> [!TIP]
> 安装后断网也能打开浮岛、听已缓存的音乐；
> 导航栏的 **⬇ 图标** 随时可唤起安装引导。

> [!NOTE]
> 🚧 原生桌面安装包（Windows `.exe` / macOS `.dmg`，基于 Tauri）规划中，
> 发布后将挂在 [GitHub Releases](https://github.com/jhaoz833/fudao/releases) 供直接下载。

## 🛠 技术栈

Next.js 16（静态导出）· TypeScript · Tailwind CSS 4 · Motion（Framer Motion）·
Canvas 星空渲染 · GitHub Discussions 评论 · LRCLIB 开放歌词库 · RSS · GitHub Pages + Actions 自动部署

## 🚀 本地开发

```bash
git clone https://github.com/jhaoz833/fudao.git
cd fudao
npm install
npm run dev      # http://localhost:3000
npm run plays:build  # 复检 community-plays/ 上岛包 → 生成 data/community_plays*.json 与 public/data/（供 Zgent 导入）
npm run typecheck
npm run build    # 静态导出到 out/
```

站点域名、GitHub 仓库、Discussions 分类与在线人数 Worker 地址统一维护在
`site.config.json`，前端与构建脚本共用同一份配置。

**资源再生成**（全部脚本化，零外部素材依赖）：

```bash
node scripts/make-placeholders.mjs    # 作品占位图 / 头像
node scripts/optimize-images.mjs      # 作品图 / 动态图批量转 WebP
python scripts/make-demo-track.py     # 氛围占位曲 + 歌词 + 封面
python scripts/make-intro-video.py    # 首页浮岛介绍短片
python scripts/make-icons.py          # PWA 图标组
```

## 📂 目录速览

```
app/            页面（首页 / 动态 / 宝库 / 岛屿 / 关于 / 发布器 / 详情页）
components/     星空画布 · 播放器 · 小岛 · 发布器 …
data/           动态 / 作品 / 音乐 / 公告（JSON）
community-plays/ Zgent 上岛包（每件作品一个目录：manifest + entry.html + cover.svg；season.json 为主题周）
lib/            登录 · 事件总线 · 歌词解析 · 安装状态
public/music    音频与 .lrc 歌词
scripts/        全部资源生成与构建脚本
site.config.json 站点域名 / 仓库 / Discussions / Worker 配置
```

## ⚖️ 内容与许可

- **代码**以 [MIT License](LICENSE) 开源，欢迎学习与借鉴
- 站内**内容**（摄影 / 插画 / 文字 / 音乐创作）版权归岛主所有，未经授权请勿转载
- 第三方曲目仅提供官方平台外链与试听片段

## 🗺 Roadmap

- [x] 岛屿系统：装修 / 跟随 / 心情 / 伴唱
- [x] PWA 可安装
- [ ] 原生桌面安装包（Tauri）
- [ ] 全系统歌词跟随（桌面端读取正在播放）
