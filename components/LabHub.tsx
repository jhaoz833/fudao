"use client";

import Link from "next/link";
import { motion } from "motion/react";
import playsData from "@/data/community_plays.json";

type CommunityPlay = {
  slug: string;
  title: string;
  summary: string;
  author: { github: string; display: string };
  tags: string[];
  controls: string;
  license: string;
  palette: string[];
  source?: { skill?: string; module?: string; inspiration?: string };
  remix_of?: string | null;
  remixes?: string[];
  featured?: boolean;
  verify: { playable: boolean; passed: number; total: number; at: string };
};

type PlaysPayload = {
  plays: CommunityPlay[];
  season?: { title: string; hint?: string; tag?: string };
};

/** 岛民作品：由 Zgent 开发、导出上岛包、经上岛校验后上架（scripts/build-community-plays.mjs 生成） */
const PLAYS_PAYLOAD = playsData as PlaysPayload;
const COMMUNITY_PLAYS = [...PLAYS_PAYLOAD.plays].sort(
  (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
);
const PLAY_SEASON = PLAYS_PAYLOAD.season ?? null;

/** 实验室里已入驻的玩法 */
const EXPERIMENTS = [
  {
    href: "/lab/galaxy",
    name: "银河漫游",
    en: "GALACTIC DRIFT",
    status: "已上线",
    desc: "把一整个银河装进浏览器：星轨长曝光般绕着银心旋转，七颗行星沿倾斜轨道公转、自转。拖拽可以改变视角，点击行星能读一段它的故事。",
    tags: ["Canvas 实时渲染", "拖拽视角", "行星档案"],
  },
];

/** 尚未落地的灵感占位——容器的意义就在这里 */
const SLOTS = [
  { name: "灵感碎片 · 甲", hint: "这里预留给你一个突然冒出的念头。" },
  { name: "灵感碎片 · 乙", hint: "下一座小岛，也许今晚就会亮起来。" },
];

const STEPS = [
  { n: "01", t: "灵感入册", d: "把一闪而过的念头记进实验室的账本，再小也算数。" },
  { n: "02", t: "快速原型", d: "用一个夜晚做出可以玩的页面：画布、动效、一点点魔法。" },
  { n: "03", t: "上架漫游", d: "它成为实验室里的一座小岛，等你推门进来。" },
];

/** 银河卡片缩略图：纯 CSS 的轨道小剧场 */
function GalaxyThumb() {
  const rings = [
    { s: 58, dur: "7s", c: "#8ea2ff", rot: -8 },
    { s: 86, dur: "12s", c: "#b39dff", rot: 5 },
    { s: 116, dur: "18s", c: "#f5d9a0", rot: -3 },
  ];
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/8 bg-abyss/80">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(220px 130px at 50% 46%, rgba(179,157,255,0.16), transparent 70%), radial-gradient(160px 100px at 18% 20%, rgba(96,130,255,0.12), transparent 70%), radial-gradient(140px 90px at 84% 82%, rgba(245,217,160,0.08), transparent 70%)",
        }}
      />
      {/* 银心 */}
      <span
        aria-hidden
        className="absolute left-1/2 top-[46%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_18px_5px_rgba(245,217,160,0.55)]"
      />
      {rings.map((r) => (
        <div
          key={r.dur}
          aria-hidden
          className="absolute left-1/2 top-[46%]"
          style={{
            width: r.s,
            height: r.s,
            marginLeft: -r.s / 2,
            marginTop: -r.s / 2,
            transform: `rotate(${r.rot}deg) scaleY(0.42)`,
          }}
        >
          <div className="absolute inset-0 rounded-full border border-white/10" />
          <div className="lab-orbit-spin absolute inset-0" style={{ ["--lab-dur" as string]: r.dur }}>
            <span
              className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: r.c, boxShadow: `0 0 8px 2px ${r.c}66` }}
            />
          </div>
        </div>
      ))}
      <span className="chip absolute bottom-2.5 left-2.5 border-gold/25 bg-void/60 text-gold/85 backdrop-blur-sm">
        ✦ LIVE
      </span>
    </div>
  );
}

export default function LabHub() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-28 sm:px-8 sm:pt-32">
      {/* 头部 */}
      <motion.header
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="eyebrow">
          <span aria-hidden>✦</span> PLAYGROUND · 高级玩法
        </span>
        <h1 className="gradient-text text-glow font-display mt-5 text-5xl font-black tracking-[0.12em] sm:text-6xl">
          灵感实验室
        </h1>
        <p className="text-balance mt-5 max-w-xl text-base leading-8 text-moon sm:text-lg">
          一个用来快速实现灵感的小容器。想法先落在这里，
          用一个夜晚的时间成形，然后变成可以推门进去漫游的小岛。
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="chip">快速原型</span>
          <span className="chip">画布与动效</span>
          <span className="chip">即做即玩</span>
        </div>
      </motion.header>

      {/* 玩法列表 */}
      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">NOW PLAYING</p>
            <h2 className="section-title mt-2">正在开放</h2>
          </div>
          <span className="chip border-aurora/25 bg-aurora/10 text-aurora">
            {EXPERIMENTS.length} 个玩法 · {SLOTS.length} 个空位
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {EXPERIMENTS.map((exp) => (
            <motion.div
              key={exp.href}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="glass md:col-span-2 rounded-3xl p-4 sm:p-5"
            >
              <Link href={exp.href} className="group grid gap-5 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] sm:items-center">
                <GalaxyThumb />
                <div className="px-1 pb-2 sm:pr-2">
                  <p className="text-[10px] tracking-[0.3em] text-moon/55">{exp.en}</p>
                  <h3 className="font-display mt-1.5 text-2xl font-black tracking-[0.1em] text-star transition group-hover:text-gold">
                    {exp.name}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-moon/85">{exp.desc}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {exp.tags.map((t) => (
                      <span key={t} className="chip border-white/10 bg-white/4 text-moon/80">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-aurora transition group-hover:gap-2.5">
                    进入银河 <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}

          {SLOTS.map((slot, i) => (
            <motion.div
              key={slot.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.08 * (i + 1), ease: [0.22, 1, 0.36, 1] }}
              className="flex min-h-[13rem] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/12 bg-white/[0.02] p-6 text-center"
            >
              <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-gold/70">
                ✦
              </span>
              <p className="font-display text-base font-bold text-star/85">{slot.name}</p>
              <p className="max-w-[16rem] text-xs leading-6 text-moon/60">{slot.hint}</p>
              <span className="chip border-white/10 bg-white/4 text-moon/60">虚位以待</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 岛民作品：Zgent 开发 → 上岛包 → 浮岛上架 */}
      {COMMUNITY_PLAYS.length > 0 && (
        <section id="community" className="mt-16 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">
                <span aria-hidden>✦</span> FROM ZGENT
              </p>
              <h2 className="section-title mt-2">岛民作品</h2>
            </div>
            <span className="chip border-aurora/25 bg-aurora/10 text-aurora">
              {COMMUNITY_PLAYS.length} 件 · 全部经 Zgent 验收
            </span>
          </div>
          <p className="mb-6 max-w-2xl text-sm leading-7 text-moon/85">
            用 Zgent 在本地做出来、带验收回执的能玩小东西：单文件、零外链、打开就能玩。
            点开作品页直接试玩（沙箱 iframe，不碰浮岛账号）；想改一个自己的，就在作品页点「用 Zgent 改一改」。
          </p>
          {PLAY_SEASON && (
            <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3">
              <span className="chip border-gold/30 bg-gold/10 text-gold">✦ 主题周</span>
              <span className="font-display text-sm font-bold tracking-wide text-star">{PLAY_SEASON.title}</span>
              {PLAY_SEASON.hint ? (
                <span className="text-xs leading-6 text-moon/75">{PLAY_SEASON.hint}</span>
              ) : null}
            </div>
          )}
          <div className="grid gap-5 md:grid-cols-3">
            {COMMUNITY_PLAYS.map((play, index) => {
              const dark = play.palette[0] ?? "#0b1026";
              const accent = play.palette[1] ?? "#f5d9a0";
              return (
                <motion.div
                  key={play.slug}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: 0.06 * index, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={`/lab/plays/${play.slug}`}
                    className="glass group flex h-full flex-col overflow-hidden rounded-3xl p-4 transition duration-200 hover:-translate-y-1 hover:border-aurora/35"
                  >
                    <div
                      className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10"
                      style={{
                        background: `radial-gradient(120% 110% at 78% 8%, ${accent}66, transparent 58%), linear-gradient(155deg, ${dark}, #04050d 82%)`,
                      }}
                    >
                      <span
                        aria-hidden
                        className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80"
                        style={{
                          background: `radial-gradient(circle at 35% 30%, #ffffff, ${accent} 46%, transparent 72%)`,
                        }}
                      />
                      <span className="absolute left-3 top-3 text-[10px] font-semibold tracking-[0.24em] text-white/60">
                        ZGENT PLAY
                      </span>
                      <span className="chip absolute bottom-3 left-3 border-gold/30 bg-void/55 text-gold backdrop-blur-sm">
                        ✦ 验收通过
                      </span>
                      {(play.featured || play.remix_of) && (
                        <span className="absolute right-3 top-3 flex gap-1.5">
                          {play.featured && (
                            <span className="chip border-gold/30 bg-void/60 text-gold backdrop-blur-sm">✦ 精选</span>
                          )}
                          {play.remix_of && (
                            <span className="chip border-aurora/30 bg-void/60 text-aurora backdrop-blur-sm">二创</span>
                          )}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                      <h3 className="font-display text-xl font-black tracking-wide text-star transition group-hover:text-gold">
                        {play.title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-moon/85">{play.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {play.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="chip border-white/10 bg-white/4 text-[11px] text-moon/80">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-moon/60">
                        <span className="min-w-0 truncate">
                          @{play.author.github || "岛民"} · 由 Zgent 开发
                          {play.remixes && play.remixes.length > 0 ? ` · 被改编 ${play.remixes.length} 次` : ""}
                        </span>
                        <span className="shrink-0 text-aurora transition group-hover:translate-x-0.5">试玩 →</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* 容器如何运作 */}
      <section className="mt-16">
        <p className="eyebrow">HOW IT WORKS</p>
        <h2 className="section-title mt-2">这个容器如何运作</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="glass rounded-3xl p-5">
              <p className="font-display text-2xl font-black text-gold/80">{s.n}</p>
              <p className="mt-2 text-base font-bold text-star">{s.t}</p>
              <p className="mt-2 text-xs leading-6 text-moon/70">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 去别处逛逛 */}
      <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn-secondary px-5 py-2.5">
          ← 回浮岛首页
        </Link>
        <Link href="/star-sea" className="btn-ghost px-4 py-2.5 text-sm text-moon transition hover:text-aurora">
          或先去星海垂钓 <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}