"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import HomeBanner from "@/components/HomeBanner";
import PostCard from "@/components/PostCard";
import WorkCard from "@/components/WorkCard";
import IslandVideo from "@/components/IslandVideo";
import postsData from "@/data/posts.json";
import worksData from "@/data/works.json";
import commentsJson from "@/data/comments.json";
import type { Post, PostThread, Work } from "@/lib/types";

const posts = (postsData as Post[]).slice(0, 3);
const works = (worksData as Work[]).slice(0, 2);
const commentsData = commentsJson as Record<string, PostThread>;

const grid = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const heroFeatures = ["图文动态", "作品策展", "专属小岛", "灵感玩法"];

export default function HomePage() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <div>
      <section className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-center px-5 pb-20 pt-24 sm:px-8 sm:pt-28">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-56 overflow-hidden">
          <svg viewBox="0 0 1440 224" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="hz-glow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8ea2ff" stopOpacity="0.18" />
                <stop offset="1" stopColor="#8ea2ff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="hz-mist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#141a3a" stopOpacity="0.82" />
                <stop offset="1" stopColor="#04050d" />
              </linearGradient>
            </defs>
            <ellipse cx="420" cy="210" rx="620" ry="92" fill="url(#hz-glow)" />
            <ellipse cx="1120" cy="214" rx="560" ry="76" fill="url(#hz-glow)" opacity="0.55" />
            <path d="M0 158 Q180 126 360 146 T730 134 T1090 150 T1440 132 L1440 224 L0 224 Z" fill="url(#hz-mist)" />
            <circle cx="250" cy="126" r="1.4" fill="#e9ecff" opacity="0.75" />
            <circle cx="520" cy="108" r="1.1" fill="#f5d9a0" opacity="0.65" />
            <circle cx="910" cy="120" r="1.3" fill="#b39dff" opacity="0.7" />
            <circle cx="1210" cy="104" r="1.1" fill="#e9ecff" opacity="0.6" />
          </svg>
        </div>

        <HomeBanner />

        <div className="relative grid w-full items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center lg:text-left"
          >
            <span className="eyebrow justify-center lg:justify-start">
              <span aria-hidden>✦</span> 个人数字花园
            </span>

            <h1 className="gradient-text text-glow font-display mt-6 text-6xl font-black tracking-[0.16em] sm:text-7xl lg:text-8xl">
              浮岛
            </h1>

            <p className="text-balance mt-6 text-xl font-medium leading-relaxed text-star sm:text-2xl">
              把作品、灵感与心情，
              <br className="hidden sm:block" />
              放进一座会呼吸的小岛。
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-moon/80 sm:text-base lg:mx-0">
              这里收藏我的图片、文字与创作片段。也欢迎你来逛逛，在动态下面留下一颗星。
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link href="/moments" className="btn-primary px-6 py-3.5">
                进入动态 <span aria-hidden>→</span>
              </Link>
              <Link href="/works" className="btn-secondary px-6 py-3.5">
                看看作品
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              {heroFeatures.map((feature) => (
                <span key={feature} className="chip">
                  <span className="text-gold/70" aria-hidden>✦</span>
                  {feature}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-xl lg:mx-0"
          >
            <div className="absolute -inset-6 -z-10 rounded-full bg-aurora/10 blur-3xl" aria-hidden />
            <div className="glass relative overflow-hidden rounded-[2rem] p-2 sm:p-3">
              <div className="relative overflow-hidden rounded-[1.5rem] border border-white/8 bg-abyss/60">
                <Image
                  src="/images/floating-island.svg"
                  alt="漂浮在星海中的浮岛"
                  width={640}
                  height={480}
                  priority
                  className="h-auto w-full"
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-[10px] tracking-[0.22em] text-moon/70 sm:p-5">
                  <span>FLOATING ISLAND</span>
                  <span className="rounded-full border border-white/10 bg-void/35 px-2.5 py-1 text-gold/80">EST. 2026</span>
                </div>
                <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/10 bg-void/55 p-4 backdrop-blur-xl sm:inset-x-4 sm:bottom-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] tracking-[0.28em] text-gold/80">ISLAND NOTE · 001</p>
                      <p className="mt-2 font-display text-lg font-bold text-star">白天做设计，晚上收集星光。</p>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/10 text-gold" aria-hidden>✦</span>
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              className="glass absolute -left-3 top-1/4 hidden rounded-2xl px-3 py-2 text-xs text-star/90 sm:block"
            >
              <span className="mr-1.5 text-gold" aria-hidden>✦</span> 今日岛签
            </motion.div>
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
              className="glass absolute -right-2 bottom-1/4 hidden rounded-2xl px-3 py-2 text-xs text-star/90 sm:block"
            >
              <span className="mr-1.5 text-aurora" aria-hidden>♪</span> 岛上正在放歌
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-8 pt-10 sm:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">ABOUT THE ISLAND</p>
            <h2 className="section-title mt-2">关于浮岛</h2>
          </div>
          <Link href="/about" className="link-arrow text-sm text-moon transition hover:text-aurora">
            了解岛主 <span aria-hidden>→</span>
          </Link>
        </div>
        <IslandVideo>
          <p className="text-sm leading-7 text-moon/85">
            一座漂浮在星海里的小岛。岛主把拍下的、画下的、想到的一切都存放在这里。
            欢迎在评论区留下你的脚印，做这座岛的第一批岛民。
          </p>
        </IslandVideo>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-10 pt-12 sm:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">LATEST MOMENTS</p>
            <h2 className="section-title mt-2 flex items-center gap-3">
              最新动态
              <span className="rounded-full border border-gold/20 bg-gold/8 px-2 py-0.5 text-[10px] font-normal tracking-normal text-gold/75">
                示例
              </span>
            </h2>
          </div>
          <Link href="/moments" className="link-arrow text-sm text-moon transition hover:text-aurora">
            全部动态 <span aria-hidden>→</span>
          </Link>
        </div>
        <div className="space-y-6 [perspective:1200px]">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} thread={commentsData[post.id]} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">SELECTED WORKS</p>
            <h2 className="section-title mt-2">精选作品</h2>
          </div>
          <Link href="/works" className="link-arrow text-sm text-moon transition hover:text-aurora">
            前往作品集 <span aria-hidden>→</span>
          </Link>
        </div>
        <motion.div
          variants={grid}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-5 sm:grid-cols-2"
        >
          {works.map((work) => (
            <WorkCard key={work.slug} work={work} />
          ))}
        </motion.div>
      </section>
    </div>
  );
}
