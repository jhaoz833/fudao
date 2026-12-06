"use client";
/* eslint-disable react-hooks/set-state-in-effect -- 浏览器能力与安装状态需要在客户端挂载后同步 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useOnlineCount } from "@/lib/use-online";
import { promptInstall, useCanInstall } from "@/lib/use-install";
import { SITE_URL } from "@/lib/site";

const LINKS = [
  { href: "/", label: "首页" },
  { href: "/moments", label: "动态" },
  { href: "/works", label: "宝库" },
  { href: "/star-sea", label: "星海" },
  { href: "/lab", label: "玩法" },
  { href: "/island", label: "岛屿" },
  { href: "/about", label: "关于" },
];

export default function NavBar() {
  const pathname = usePathname();
  const online = useOnlineCount();
  const canInstall = useCanInstall();
  const [isIOS, setIsIOS] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const guideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setStandalone(window.matchMedia("(display-mode: standalone)").matches);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      setShowGuide(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (guideRef.current && !guideRef.current.contains(event.target as Node)) {
        setShowGuide(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const copySiteUrl = async () => {
    try {
      await navigator.clipboard.writeText(SITE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const showInstallBtn = !standalone;

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav className="glass glass-airy mx-auto flex max-w-5xl items-center justify-between rounded-2xl px-3 py-2.5 sm:rounded-full sm:px-4">
        <Link
          href="/"
          onClick={() => {
            setMenuOpen(false);
            setShowGuide(false);
          }}
          className="group flex shrink-0 items-center gap-2.5 rounded-xl"
          aria-label="浮岛首页"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full border border-gold/25 bg-gold/10 text-sm text-gold shadow-[0_0_20px_-8px_rgba(245,217,160,0.8)] transition group-hover:bg-gold/15">
            ✦
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-sm font-black tracking-[0.18em] text-star">浮岛</span>
            <span className="mt-1 hidden text-[8px] tracking-[0.24em] text-moon/55 sm:block">
              FLOATING ISLAND
            </span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setShowGuide(false)}
                  className={`relative block rounded-full px-3.5 py-2 text-sm transition-colors ${
                    active ? "text-star" : "text-moon hover:text-star"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/10"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1.5">
          {online > 0 && (
            <div
              className="flex h-8 items-center gap-1.5 rounded-full border border-white/8 bg-white/5 px-2.5 text-[11px] text-moon/80"
              title="此刻正在岛上的旅人"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold" />
              </span>
              <span className="tabular-nums">{online}</span>
              <span className="hidden sm:inline">位旅人</span>
            </div>
          )}

          {showInstallBtn && (
            <div ref={guideRef} className="relative">
              <button
                type="button"
                aria-label="安装浮岛"
                title={canInstall ? "安装浮岛" : "查看安装引导"}
                aria-expanded={showGuide}
                onClick={() => canInstall ? promptInstall() : setShowGuide((value) => !value)}
                className={`grid h-8 w-8 place-items-center rounded-full transition ${
                  canInstall
                    ? "bg-aurora/12 text-aurora hover:bg-aurora/20"
                    : "text-moon hover:bg-white/10 hover:text-star"
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 3v11m0 0-4-4m4 4 4-4" />
                  <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                </svg>
              </button>

              <AnimatePresence>
                {showGuide && !canInstall && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="glass glass-airy absolute right-0 top-full z-50 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-2xl p-4 text-[11px] leading-relaxed text-star/90"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-medium text-star">把浮岛装进口袋</p>
                      <button
                        type="button"
                        aria-label="关闭安装引导"
                        onClick={() => setShowGuide(false)}
                        className="grid h-6 w-6 place-items-center rounded-full text-moon transition hover:bg-white/10 hover:text-star"
                      >
                        ✕
                      </button>
                    </div>
                    {isIOS ? (
                      <p className="text-moon/80">在 Safari 底部分享菜单中选择「添加到主屏幕」，即可把浮岛装进手机。</p>
                    ) : (
                      <>
                        <p className="text-moon/80">用 Chrome / Edge 打开浮岛，地址栏右侧会出现安装图标；若没有，刷新一次页面。</p>
                        <button
                          type="button"
                          onClick={copySiteUrl}
                          className="mt-3 w-full rounded-xl border border-white/10 bg-white/8 px-3 py-2 text-xs text-star transition hover:border-aurora/40 hover:bg-aurora/10"
                        >
                          {copied ? "已复制网址 ✓" : "复制浮岛网址"}
                        </button>
                        <p className="mt-2 text-[10px] text-moon/55">iPhone：Safari 分享菜单 → 添加到主屏幕。</p>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((value) => !value)}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/5 text-sm text-star transition hover:border-aurora/30 hover:bg-aurora/10 md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="glass glass-airy mx-auto mt-2 max-w-5xl rounded-2xl p-2 md:hidden"
          >
            <ul className="grid gap-1">
              {LINKS.map((link, index) => {
                const active = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition ${
                        active
                          ? "bg-aurora/12 text-star ring-1 ring-aurora/20"
                          : "text-moon hover:bg-white/6 hover:text-star"
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className={`text-[10px] tabular-nums ${active ? "text-aurora/70" : "text-moon/35"}`}>
                        0{index + 1}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="px-3.5 pb-1 pt-2 text-[10px] tracking-[0.18em] text-moon/40">
              一座漂在星海里的个人小岛
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
