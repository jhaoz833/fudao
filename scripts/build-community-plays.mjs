#!/usr/bin/env node
// 汇总 community-plays/* 上岛包 → data/community_plays.json（元信息）+ data/community_plays_assets.json（原型 HTML）。
// 独立复检 fudao.play/1：schema、slug、entry 哈希、六项上岛校验、体积；有任何一项不过就非零退出。
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PLAYS_DIR = join(ROOT, "community-plays");
const SEASON_PATH = join(PLAYS_DIR, "season.json");
const META_OUT = join(ROOT, "data", "community_plays.json");
const ASSETS_OUT = join(ROOT, "data", "community_plays_assets.json");
// 同时输出一份静态文件，供 Zgent「从浮岛导入」与其它客户端直接拉取（Next 只把 public/ 原样复制到 out/）
const PUBLIC_DATA_DIR = join(ROOT, "public", "data");
const MAX_BYTES = 300 * 1024;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,40}$/;
const GITHUB_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const LICENSES = new Set(["CC-BY-4.0", "CC-BY-NC-4.0", "MIT", "CC0-1.0"]);

const TITLE_RE = /<title[^>]*>([\s\S]*?)<\/title>/i;
const DESC_RES = [
  /<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i,
  /<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i,
];
const EXT_ASSET_RE = /<\s*script[^>]*\bsrc\s*=|\<\s*link[^>]*\brel\s*=\s*["']?stylesheet|@import\s/i;
const EXTERNAL_RE = /https?:\/\//i;
const PROTO_REL_RE = /(?:src|href|action)\s*=\s*["']\s*\/\//i;
const INTERACTIVE_RE =
  /<\s*(?:input|button|select|textarea)\b|addEventListener\s*\(\s*["'](?:click|pointer|mouse|touch|key|input|change|submit|wheel)|on(?:click|pointerdown|pointermove|mousedown|touchstart|input|change|keydown|submit)\s*=/i;

const problems = [];
function bad(id, message) {
  problems.push(`${id}: ${message}`);
  console.error(`  ✗ ${id}: ${message}`);
}

function analyze(html, size) {
  const title = (html.match(TITLE_RE)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const desc = (DESC_RES.map((re) => html.match(re)?.[1]).find((v) => v !== undefined) ?? "").trim();
  return [
    { id: "single-file", ok: !EXT_ASSET_RE.test(html), label: "单文件原型" },
    { id: "no-external-url", ok: !EXTERNAL_RE.test(html) && !PROTO_REL_RE.test(html), label: "零外部依赖" },
    { id: "has-title", ok: Boolean(title), label: "已写 <title>" },
    { id: "has-description", ok: Boolean(desc), label: "已写 description" },
    { id: "interactive", ok: INTERACTIVE_RE.test(html), label: "至少一个交互" },
    { id: "size-ok", ok: size <= MAX_BYTES, label: "体积合规" },
  ];
}

if (!existsSync(PLAYS_DIR)) {
  console.error(`找不到 ${PLAYS_DIR}：先创建 community-plays/ 并放入至少一个上岛包`);
  process.exit(1);
}

const plays = [];
const assets = {};

// 可选的「主题周」：community-plays/season.json → 展示在浮岛灵感实验室
let season = null;
if (existsSync(SEASON_PATH)) {
  try {
    const raw = JSON.parse(readFileSync(SEASON_PATH, "utf8"));
    if (raw && typeof raw.title === "string" && raw.title.trim()) {
      season = {
        title: raw.title.trim().slice(0, 60),
        hint: typeof raw.hint === "string" ? raw.hint.trim().slice(0, 200) : "",
        tag: typeof raw.tag === "string" ? raw.tag.trim().slice(0, 12) : "",
      };
    } else {
      bad("season", "season.json 需要非空的 title 字符串");
    }
  } catch (error) {
    bad("season", `season.json 不是合法 JSON：${error.message}`);
  }
}

for (const entry of readdirSync(PLAYS_DIR, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
  if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
  const id = entry.name;
  const dir = join(PLAYS_DIR, id);
  const manifestPath = join(dir, "manifest.json");
  console.log(`· 检查 ${id}`);
  if (!existsSync(manifestPath)) {
    bad(id, "缺少 manifest.json");
    continue;
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    bad(id, `manifest.json 不是合法 JSON：${error.message}`);
    continue;
  }

  if (manifest.schema !== "fudao.play/1") bad(id, `schema 必须是 fudao.play/1，实际 ${manifest.schema}`);
  if (manifest.slug !== id || !SLUG_RE.test(id)) bad(id, "目录名必须等于 manifest.slug，且为 2–41 位小写字母/数字/短横线");
  if (!manifest.title || typeof manifest.title !== "string" || manifest.title.length > 40) bad(id, "title 缺失或超过 40 字");
  if (!manifest.summary || typeof manifest.summary !== "string" || manifest.summary.length > 120) bad(id, "summary 缺失或超过 120 字");
  if (manifest.entry !== "entry.html") bad(id, "entry 必须是 entry.html（上岛包内部文件名固定）");
  if (!LICENSES.has(manifest.license)) bad(id, `license 不在允许列表：${manifest.license}`);
  const author = manifest.author ?? {};
  if (!author.display || typeof author.display !== "string") bad(id, "缺少 author.display");
  if (author.github && !GITHUB_RE.test(author.github)) bad(id, "author.github 格式不正确");
  if (!Array.isArray(manifest.palette) || manifest.palette.length !== 2 || !manifest.palette.every((c) => /^#[0-9a-f]{6}$/i.test(c))) {
    bad(id, "palette 必须是两个 #rrggbb 颜色");
  }
  if (manifest.board !== "play") bad(id, "board 必须是 play");
  if (manifest.verify?.playable !== true) bad(id, "verify.playable 不为 true：未通过上岛校验的包不能上线");
  if (manifest.featured !== undefined && typeof manifest.featured !== "boolean") bad(id, "featured 必须是布尔值");
  const remixOf = manifest.remix_of ?? null;
  if (remixOf !== null && (typeof remixOf !== "string" || !SLUG_RE.test(remixOf))) {
    bad(id, "remix_of 必须是原作品的 slug");
  }

  const entryPath = join(dir, "entry.html");
  if (!existsSync(entryPath)) {
    bad(id, "缺少 entry.html");
    continue;
  }
  const buf = readFileSync(entryPath);
  const html = buf.toString("utf8");
  if (buf.length > MAX_BYTES) bad(id, `entry.html ${Math.round(buf.length / 1024)} KB 超过 ${MAX_BYTES / 1024} KB`);
  const sha = createHash("sha256").update(buf).digest("hex");
  if (sha !== manifest.sha256) bad(id, "entry.html 的 sha256 与 manifest 不一致（文件被改过或清单过期）");
  if (buf.length !== manifest.size) bad(id, "entry.html 大小与 manifest.size 不一致");

  for (const check of analyze(html, buf.length)) {
    if (!check.ok) bad(id, `复检未通过：${check.label}`);
  }
  if (!existsSync(join(dir, "cover.svg"))) bad(id, "缺少 cover.svg");
  else if (!readFileSync(join(dir, "cover.svg"), "utf8").trimStart().startsWith("<svg")) bad(id, "cover.svg 不是 SVG");

  if (problems.some((p) => p.startsWith(`${id}:`))) continue;

  const checks = analyze(html, buf.length);
  const passed = checks.filter((c) => c.ok).length;
  plays.push({
    slug: id,
    title: manifest.title,
    summary: manifest.summary,
    author: { github: author.github || "", display: author.display },
    tags: Array.isArray(manifest.tags) ? manifest.tags : [],
    controls: manifest.controls || "",
    board: "play",
    license: manifest.license,
    palette: manifest.palette.map((c) => String(c).toLowerCase()),
    source: manifest.source ?? {},
    remix_of: typeof remixOf === "string" ? remixOf : null,
    remixes: [],
    featured: Boolean(manifest.featured),
    created_with: manifest.created_with || "",
    size: buf.length,
    verify: { playable: true, passed, total: checks.length, sha256: sha, at: manifest.verify?.at || "" },
  });
  assets[id] = html;
}

// 二创关系：remix_of 必须指向本仓里存在的作品（不能悬空、不能指向自己），并回填「被改编」列表
const known = new Map(plays.map((play) => [play.slug, play]));
for (const play of plays) {
  if (!play.remix_of) continue;
  if (play.remix_of === play.slug) bad(play.slug, "remix_of 不能指向自己");
  else if (!known.has(play.remix_of)) bad(play.slug, `remix_of 指向不存在的作品：${play.remix_of}`);
}
for (const play of plays) {
  play.remixes = plays.filter((item) => item.remix_of === play.slug).map((item) => item.slug);
}

if (problems.length) {
  console.error(`\n✗ 上岛包校验失败（${problems.length} 项），未写入数据文件：`);
  for (const line of problems) console.error(`  - ${line}`);
  process.exit(1);
}
if (!plays.length) {
  console.error("community-plays/ 里没有可用的上岛包");
  process.exit(1);
}

const meta = {
  schema: "fudao.plays/1",
  updated_at: new Date().toISOString(),
  ...(season ? { season } : {}),
  plays,
};
writeFileSync(META_OUT, JSON.stringify(meta, null, 2) + "\n", "utf8");
writeFileSync(ASSETS_OUT, JSON.stringify(assets) + "\n", "utf8");
mkdirSync(PUBLIC_DATA_DIR, { recursive: true });
writeFileSync(join(PUBLIC_DATA_DIR, "community_plays.json"), JSON.stringify(meta, null, 2) + "\n", "utf8");
writeFileSync(join(PUBLIC_DATA_DIR, "community_plays_assets.json"), JSON.stringify(assets) + "\n", "utf8");
console.log(`\n✓ 已写入 ${plays.length} 件岛民作品：`);
for (const play of plays) {
  const tags = [play.featured ? "精选" : "", play.remix_of ? `改编自 ${play.remix_of}` : "", play.remixes.length ? `被改编 ${play.remixes.length} 次` : ""]
    .filter(Boolean)
    .join(" · ");
  console.log(`  - ${play.slug} · ${play.title} · ${play.verify.passed}/${play.verify.total} 验收通过 · @${play.author.github || "岛民"}${tags ? ` · ${tags}` : ""}`);
}
if (season) console.log(`  ✦ 主题周：${season.title}`);
