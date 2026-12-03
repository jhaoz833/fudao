// 把 public/images 下的作品图与动态配图批量转成 WebP，显著减小仓库与页面体积。
// 用法：node scripts/optimize-images.mjs
// 转换完成后需把 data/*.json 里的 .jpg/.png 引用改成 .webp，再删除原图。
import { readdir, stat } from "node:fs/promises";
import { dirname, join, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dirs = ["public/images/works", "public/images/posts"].map((d) => join(root, d));
const kb = (n) => `${Math.round(n / 1024)} KB`;

for (const dir of dirs) {
  let files = [];
  try {
    files = await readdir(dir);
  } catch {
    continue;
  }

  for (const file of files) {
    if (!/\.(jpe?g|png)$/i.test(file)) continue;
    const src = join(dir, file);
    const dest = join(dir, `${basename(file, extname(file))}.webp`);
    const before = (await stat(src)).size;
    const out = await sharp(src)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(dest);
    console.log(
      `${file} → ${basename(dest)}  ${kb(before)} → ${kb(out.size)}`
    );
  }
}
