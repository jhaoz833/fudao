import Link from "next/link";

const LINKS = [
  { href: "/moments", label: "动态" },
  { href: "/works", label: "宝库" },
  { href: "/star-sea", label: "星海" },
  { href: "/lab", label: "玩法" },
  { href: "/island", label: "岛屿" },
  { href: "/about", label: "关于" },
];

export default function Footer() {
  return (
    <footer className="relative z-0 mx-auto mt-20 w-full max-w-6xl px-5 pb-10 sm:px-8">
      <div className="glass flex flex-col gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="font-display text-base font-black tracking-[0.14em] text-star">
            <span className="mr-2 text-gold" aria-hidden>✦</span>浮岛
          </p>
          <p className="mt-2 text-xs leading-5 text-moon/65">一座漂在星海里的个人小岛，收藏图片、文字与心情。</p>
        </div>
        <nav aria-label="页脚导航" className="flex flex-wrap gap-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-white/8 bg-white/4 px-3.5 py-2 text-xs text-moon transition hover:border-aurora/25 hover:bg-aurora/8 hover:text-star"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-5 flex flex-col gap-2 px-1 text-[10px] leading-5 text-moon/40 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Floating Island · 内容版权归岛主所有</p>
        <p className="flex items-center gap-3">
          <a href="/feed.xml" className="transition hover:text-aurora">
            RSS 订阅
          </a>
          <span aria-hidden>·</span>
          <span>Next.js 构建 · 部署于 GitHub Pages</span>
        </p>
      </div>
    </footer>
  );
}
