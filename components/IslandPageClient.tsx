"use client";
/* eslint-disable react-hooks/set-state-in-effect -- mounted 守卫与账号切换后的本地状态刷新 */

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import LoginPanel from "@/components/LoginPanel";
import IslandStudio from "@/components/IslandStudio";
import IslandVisitors from "@/components/IslandVisitors";
import VisitorIsland from "@/components/VisitorIsland";
import {
  authReady,
  getAuthServerSnapshot,
  getAuthSnapshot,
  joinedAt,
  logout,
  subscribeAuth,
  getMyComments,
  getMyLikes,
} from "@/lib/gh-auth";
import postsData from "@/data/posts.json";
import commentsJson from "@/data/comments.json";
import creatorsData from "@/data/creators.json";
import type { Post, PostThread } from "@/lib/types";

const posts = postsData as Post[];
const threads = commentsJson as Record<string, PostThread>;
const CREATORS = (creatorsData as { note?: string; creators: string[] }).creators;

export default function IslandPageClient() {
  const searchParams = useSearchParams();
  const visitLogin = searchParams.get("u") ?? undefined;
  const visitCode = searchParams.get("code") ?? undefined;
  const visitName = searchParams.get("n") ?? undefined;
  const visitorMode = Boolean(visitLogin || visitCode);

  const auth = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthServerSnapshot);
  const [mounted, setMounted] = useState(false);
  const [likes, setLikes] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
    setLikes(getMyLikes());
  }, [auth.token]);

  if (!mounted) return <div className="pt-32" />;

  if (visitorMode) {
    return (
      <VisitorIsland
        key={`${visitLogin ?? ""}-${visitCode ?? ""}-${visitName ?? ""}`}
        login={visitLogin}
        code={visitCode}
        name={visitName}
      />
    );
  }

  const me = auth.me;

  return (
    <div className="mx-auto max-w-2xl px-5 pb-16 pt-28">
      <header className="mb-8 text-center">
        <p className="text-xs tracking-[0.5em] text-moon">✦ 岛屿</p>
        <h1 className="gradient-text mt-3 text-3xl font-bold">
          {me ? `${me.name} 的小岛` : "你的专属小岛"}
        </h1>
      </header>

      {!authReady() ? (
        <section className="glass rounded-3xl p-8 text-center">
          <p className="text-sm leading-relaxed text-moon">
            登陆系统正在铺设中。<br />开通后，你可以用 GitHub 账号上岛、一键点赞、原地评论。
          </p>
        </section>
      ) : !me ? (
        <section className="glass rounded-3xl p-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/floating-island.svg"
            alt=""
            className="mx-auto h-32 w-32 animate-float-slow"
          />
          <p className="mt-4 text-sm leading-relaxed text-moon">
            你还没有登陆上岛。<br />登陆后可以一键点赞、原地评论，并拥有这座专属小岛。
          </p>
          <div className="mt-6">
            <LoginPanel />
          </div>
        </section>
      ) : (
        <>
          {/* 身份卡 */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass float-isle rounded-3xl p-6 text-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={me.avatar}
              alt=""
              className="mx-auto h-20 w-20 rounded-full ring-2 ring-aurora/40"
            />
            <h2 className="mt-3 text-lg font-semibold text-star">{me.name}</h2>
            <p className="mt-1 text-xs text-moon">
              @{me.login} · {joinedAt() || "刚刚"} 登岛上岛
            </p>
            <button
              onClick={logout}
              className="mt-3 text-xs text-moon/70 underline-offset-2 hover:text-star hover:underline"
            >
              退出登陆
            </button>
          </motion.section>

          {/* 岛上来客 */}
          <IslandVisitors login={me.login} />

          {/* 创作者入口：白名单内的用户可见 */}
          {CREATORS.some((c) => c.toLowerCase() === me.login.toLowerCase()) && (
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass mt-6 rounded-3xl p-5 text-center"
            >
              <p className="text-[10px] tracking-[0.4em] text-gold">CREATOR · 创作者</p>
              <p className="mt-2 text-sm text-moon">
                你有创作权限——发布动态，或将珍视之物入藏宝库。
              </p>
              <Link
                href="/publish"
                className="mt-4 inline-block rounded-full bg-gold/90 px-6 py-2 text-sm font-semibold text-[#0a0e1f] transition hover:bg-gold"
              >
                ✦ 去发布
              </Link>
            </motion.section>
          )}

          {/* 专属小岛装修 */}
          <IslandStudio key={me.login} seed={me.login} />

          {/* 星海垂钓入口 */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass mt-6 rounded-3xl p-5 text-center"
          >
            <p className="text-[10px] tracking-[0.4em] text-aurora">STAR SEA · ANGLING</p>
            <p className="mt-2 text-sm leading-6 text-moon">
              星海退潮时，把鱼竿抛进夜色里。钓到的星鱼会住进你的图鉴。
            </p>
            <Link
              href="/star-sea"
              className="mt-4 inline-block rounded-full bg-aurora px-6 py-2 text-sm font-semibold text-void shadow-[0_0_24px_-8px_rgba(142,162,255,0.8)] transition hover:brightness-110"
            >
              ✦ 去星海垂钓
            </Link>
          </motion.section>

          {/* 我赞过的 */}
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold tracking-widest text-star">✦ 我赞过的</h2>
            {likes.length === 0 ? (
              <p className="glass rounded-2xl p-4 text-xs text-moon/70">
                还没有点亮过动态，去 <Link href="/moments" className="text-aurora">动态页</Link> 逛逛吧
              </p>
            ) : (
              <ul className="space-y-2">
                {likes
                  .map((id) => posts.find((p) => p.id === id))
                  .filter((p): p is Post => Boolean(p))
                  .map((p) => (
                    <li key={p.id}>
                      <Link
                        href="/moments"
                        className="glass card-glow flex items-center justify-between rounded-2xl px-4 py-3 text-sm"
                      >
                        <span className="truncate text-star/90">❤️ {p.text.slice(0, 26)}</span>
                        <span className="ml-3 shrink-0 text-xs text-moon/70">{p.createdAt}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </section>

          {/* 我的评论：本地即时记录 + 每小时同步回来的 GitHub 评论，去重后展示 */}
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold tracking-widest text-star">✦ 我的评论</h2>
            {(() => {
              const synced = Object.values(threads)
                .flatMap((t) => t.comments)
                .filter((c) => c.login.toLowerCase() === me.login.toLowerCase());
              const local = getMyComments().filter(
                (lc) =>
                  !synced.some(
                    (c) => c.body === lc.body && c.createdAt.slice(0, 10) === lc.createdAt
                  )
              );
              const mine = [
                ...local.map((c) => ({ key: `local-${c.postId}-${c.createdAt}-${c.body.length}`, body: c.body, createdAt: c.createdAt })),
                ...synced.map((c, i) => ({ key: `synced-${i}-${c.createdAt}`, body: c.body, createdAt: c.createdAt })),
              ];
              return mine.length === 0 ? (
                <p className="glass rounded-2xl p-4 text-xs text-moon/70">
                  还没有留下评论，去动态里打个招呼吧
                </p>
              ) : (
                <ul className="space-y-2">
                  {mine.map((c) => (
                    <li key={c.key} className="glass rounded-2xl px-4 py-3 text-sm text-star/85">
                      {c.body.slice(0, 60)}
                      <span className="mt-1 block text-xs text-moon/70">{c.createdAt}</span>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </section>
        </>
      )}
    </div>
  );
}
