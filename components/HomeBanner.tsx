"use client";
/* eslint-disable react-hooks/set-state-in-effect -- 关闭状态存在 localStorage，只能在客户端挂载后同步 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import changelog from "@/data/changelog.json";
import autoLog from "@/data/auto-changelog.json";

type Entry = { date: string; title: string; items: string[] };

const entries = [...(changelog as Entry[]), ...(autoLog as Entry[])].sort((a, b) =>
  b.date.localeCompare(a.date),
);

// 关闭状态按公告内容记忆：换新公告时会再次出现
const STORAGE_KEY = "fudao-home-banner";

export default function HomeBanner() {
  const latest = entries[0];
  const reduceMotion = Boolean(useReducedMotion());
  // "checking" = 尚未读取关闭状态；此时渲染空，避免服务端/客户端首帧不一致
  const [phase, setPhase] = useState<"checking" | "open" | "closed">("checking");

  useEffect(() => {
    if (!latest) return;
    let dismissedFor: string | null = null;
    try {
      dismissedFor = window.localStorage.getItem(STORAGE_KEY);
    } catch {}
    setPhase(dismissedFor === `${latest.date}·${latest.title}` ? "closed" : "open");
  }, [latest]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, `${latest.date}·${latest.title}`);
    } catch {}
    setPhase("closed");
  };

  return (
    <AnimatePresence>
      {phase === "open" && latest && (
        <motion.aside
          key="home-banner"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.22, ease: "easeIn" } }}
          transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          aria-label="浮岛更新公告"
          className="glass banner-sheen relative mx-auto mb-9 flex w-full max-w-3xl items-center gap-3 overflow-hidden rounded-2xl py-2.5 pl-3 pr-2 sm:gap-4 sm:py-3 sm:pl-4 sm:pr-2.5"
        >
          <span
            aria-hidden
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-base text-gold shadow-[0_0_18px_-6px_rgba(245,217,160,0.75)]"
          >
            ✦
          </span>

          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[10px] font-semibold tracking-[0.26em] text-gold/80">
              <span className="rounded-full border border-gold/25 bg-gold/10 px-1.5 py-0.5 text-[8px] tracking-[0.16em] text-gold">NEW</span>
              ISLAND UPDATE
              <span className="tracking-[0.18em] text-moon/50">{latest.date}</span>
            </p>
            <p className="mt-1 truncate text-sm font-bold text-star sm:text-[15px]">
              {latest.title}
              <span className="ml-2.5 hidden font-normal text-moon/75 lg:inline">
                {latest.items[0]?.replace(/^✦\s*/, "")}
              </span>
            </p>
          </div>

          <Link
            href="/about"
            className="group inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-2 text-[11px] font-semibold text-aurora transition hover:bg-aurora/10 sm:px-3.5 sm:text-xs"
          >
            <span className="sm:hidden">详情</span>
            <span className="hidden sm:inline">查看详情</span>
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>

          <button
            type="button"
            onClick={dismiss}
            aria-label="收起公告"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs text-moon/60 transition hover:bg-white/8 hover:text-star"
          >
            ✕
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}