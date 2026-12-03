"use client";
/* eslint-disable @next/next/no-img-element -- 动态图片支持本地与任意外链，使用原生 img 保持静态导出兼容 */

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { Post, PostComment, PostThread } from "@/lib/types";
import { REPO_FULL } from "@/lib/site";
import {
  authReady,
  getAuthServerSnapshot,
  getAuthSnapshot,
  getMyLikes,
  recordMyComment,
  recordMyLike,
  subscribeAuth,
  unrecordMyLike,
} from "@/lib/gh-auth";
import IslandBadge from "@/components/IslandBadge";
import { postComment, setHeart } from "@/lib/gh-api";
import { cheerIsland } from "@/lib/island-events";
import { addPending, pendingFor, removePending } from "@/lib/pending";
import {
  POST_ANIMATIONS,
  cardVariants,
  resolveAnimation,
  textCharVariants,
} from "@/lib/animations";

function PostImages({ images, alt }: { images: string[]; alt: string }) {
  if (images.length === 0) return null;
  const visible = images.slice(0, 3);

  if (visible.length === 1) {
    return (
      <div className="relative">
        
        <img
          src={visible[0]}
          alt={alt}
          className="h-52 w-full object-cover sm:h-64"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-mist/55 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-0.5 bg-white/5">
      {visible.map((src, index) => (
        <div
          key={`${src}-${index}`}
          className={`relative overflow-hidden ${index === 0 && visible.length > 2 ? "col-span-2 h-52 sm:h-64" : "h-36 sm:h-44"}`}
        >
          
          <img
            src={src}
            alt={`${alt} · 图片 ${index + 1}`}
            loading={index === 0 ? "eager" : "lazy"}
            className="h-full w-full object-cover"
          />
        </div>
      ))}
    </div>
  );
}

export default function PostCard({
  post,
  thread,
}: {
  post: Post;
  thread?: PostThread;
}) {
  const anim = resolveAnimation(post.animation);
  const [spark, setSpark] = useState(0);
  const [open, setOpen] = useState(false);
  const [likeDelta, setLikeDelta] = useState(0);
  const [likeBusy, setLikeBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [extra, setExtra] = useState<PostComment[]>([]);
  const [likeError, setLikeError] = useState("");
  const auth = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthServerSnapshot);
  const router = useRouter();
  const loggedIn = authReady() && Boolean(auth.token);

  // 真实点赞数 = 数据基线 + 讨论帖表情数（每小时同步）+ 本次会话的即时变化
  const likeCount = post.likes + (thread?.likes ?? 0) + likeDelta;
  const likeUrl = thread
    ? `https://github.com/${REPO_FULL}/discussions/${thread.number}`
    : `https://github.com/${REPO_FULL}/discussions`;

  // 待同步队列补交：网络恢复后每次打开页面自动重试
  useEffect(() => {
    if (!auth.token || !thread?.nodeId) return;
    const ops = pendingFor(post.id);
    if (!ops.length) return;
    let cancelled = false;
    (async () => {
      for (const op of ops) {
        try {
          if (op.kind === "comment" && op.nodeId && op.body) {
            const c = await postComment(auth.token, op.nodeId, op.body);
            recordMyComment(op.postId, op.body);
            if (!cancelled) {
              setExtra((prev) => [c, ...prev]);
              cheerIsland();
            }
          } else if (op.kind !== "comment") {
            await setHeart(auth.token, op.number, op.login, op.kind);
          }
          removePending(op.key);
        } catch {
          break; // 本轮网络仍不佳，下次打开再试
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.token, thread?.nodeId]);

  // 合并"已同步评论"与"本会话新发评论"，去重（补交成功后同步数据会回来）
  const synced = thread?.comments ?? [];
  const extraFresh = extra.filter(
    (e) => !synced.some((s) => s.login === e.login && s.body === e.body)
  );
  const allComments = [...extraFresh, ...synced];

  const onLike = async () => {
    setSpark((v) => v + 1);
    if (!authReady() || !thread?.nodeId) {
      window.open(likeUrl, "_blank");
      return;
    }
    if (!auth.token) {
      router.push("/island");
      return;
    }
    if (likeBusy) return;
    setLikeBusy(true);
    setLikeError("");

    // 以本地记录为准决定意图，先乐观更新
    const liked = getMyLikes().includes(post.id);
    const want = liked ? "unlike" : "like";
    if (want === "like") {
      setLikeDelta((v) => v + 1);
      recordMyLike(post.id);
    } else {
      setLikeDelta((v) => v - 1);
      unrecordMyLike(post.id);
    }

    try {
      await setHeart(auth.token, thread.number, auth.me?.login ?? "", want);
      if (want === "like") cheerIsland(); // 点亮成功 → 跟随小岛欢呼
    } catch (e) {
      // 网络不佳：回滚乐观更新，把意图记入本地队列，之后自动补交
      if (want === "like") {
        setLikeDelta((v) => v - 1);
        unrecordMyLike(post.id);
      } else {
        setLikeDelta((v) => v + 1);
        recordMyLike(post.id);
      }
      addPending({
        postId: post.id,
        kind: want,
        number: thread.number,
        login: auth.me?.login ?? "",
      });
      setLikeError(
        (e instanceof Error ? e.message : "点赞失败") +
          "（已记住这次操作，网络恢复后打开页面会自动补上）"
      );
    } finally {
      setLikeBusy(false);
    }
  };

  const submitComment = async () => {
    const body = draft.trim();
    if (!body || !thread?.nodeId || posting || !auth.token) return;
    setPosting(true);
    try {
      const c = await postComment(auth.token, thread.nodeId, body);
      recordMyComment(post.id, body);
      setExtra((prev) => [c, ...prev]);
      setDraft("");
      setLikeError("");
      cheerIsland();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "评论失败";
      if (msg.includes("scope") || msg.includes("granted")) {
        // 权限问题重试也没用，明确指路
        setLikeError(
          msg + "（令牌缺少互动权限：去 github.com/settings/tokens 给它勾上 public_repo）"
        );
      } else {
        // 网络问题：记入队列，之后自动补交
        addPending({
          postId: post.id,
          kind: "comment",
          number: thread.number,
          nodeId: thread.nodeId,
          login: auth.me?.login ?? "",
          body,
        });
        setLikeError(msg + "（已记住这条评论，网络恢复后打开页面会自动补发）");
      }
    } finally {
      setPosting(false);
    }
  };

  return (
    <motion.article
      variants={cardVariants[anim]}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
    >
      <div className="glass card-glow float-isle overflow-hidden rounded-2xl">
      <PostImages images={post.images} alt={post.text.slice(0, 40) || "动态配图"} />

      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            {post.authorAvatar ? (
              <img
                src={post.authorAvatar}
                alt=""
                className="h-7 w-7 rounded-full ring-1 ring-white/15"
              />
            ) : (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-aurora/20 text-xs text-aurora ring-1 ring-aurora/30">
                ✦
              </span>
            )}
            <span className="text-star/90">{post.author}</span>
            <Link
              href={`/moments/${post.id}`}
              title="打开这条动态的永久链接"
              className="text-moon/70 transition hover:text-aurora hover:underline"
            >
              · {post.createdAt}
            </Link>
          </div>
          <span
            className="shrink-0 rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-moon ring-1 ring-white/10"
            title="发布者选定的入场动画"
          >
            ✦ {POST_ANIMATIONS[anim].label}
          </span>
        </div>

        {anim === "typewriter" ? (
          <motion.p
            className="mt-3 leading-relaxed text-star/90"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}
          >
            {post.text.split("").map((ch, i) => (
              <motion.span key={i} variants={textCharVariants} className="inline-block whitespace-pre">
                {ch}
              </motion.span>
            ))}
          </motion.p>
        ) : (
          <p className="mt-3 whitespace-pre-wrap break-words leading-7 text-star/90">{post.text}</p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span key={tag} className="chip">
                #{tag}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-moon">
            <button
              type="button"
              onClick={onLike}
              disabled={likeBusy}
              className="relative flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-3 py-1.5 transition hover:border-gold/25 hover:bg-gold/8 hover:text-gold disabled:opacity-60"
              title={loggedIn ? "点亮 / 取消 ❤️" : "登陆后可一键点亮"}
              aria-label="点赞"
            >
              {spark > 0 && (
                <motion.span
                  key={spark}
                  className="pointer-events-none absolute -top-2 left-1/2"
                  initial={{ opacity: 1 }}
                >
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="absolute text-[10px] text-gold"
                      initial={{ x: 0, y: 0, opacity: 1 }}
                      animate={{
                        x: Math.cos((i / 6) * Math.PI * 2) * 24,
                        y: Math.sin((i / 6) * Math.PI * 2) * 24,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                    >
                      ✦
                    </motion.span>
                  ))}
                </motion.span>
              )}
              <span className="text-sm">♡</span>
              <span className="tabular-nums">{likeCount}</span>
            </button>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-3 py-1.5 transition hover:border-aurora/25 hover:bg-aurora/8 hover:text-aurora"
              aria-expanded={open}
            >
              <span aria-hidden>💬</span>
              <span className="tabular-nums">{allComments.length || post.comments}</span>
            </button>
          </div>
        </div>
        {open && (
          <div className="mt-4 border-t border-white/10 pt-4">
            {likeError && (
              <p className="mb-3 rounded-xl bg-red-500/10 p-3 text-xs leading-relaxed text-red-300 ring-1 ring-red-400/30">
                ⚠ {likeError}
              </p>
            )}
            <p className="mb-3 text-xs text-moon">
              ✦ 评论{allComments.length ? ` · ${allComments.length} 条` : ""}
            </p>
            {/* 登录后可原地评论 */}
            {loggedIn && thread?.nodeId ? (
              <div className="mb-4 flex gap-2">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={2}
                  placeholder={`以 ${auth.me?.name ?? "岛民"} 的身份说点什么…`}
                  className="flex-1 resize-none rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-star placeholder:text-moon/50 focus:border-aurora/50 focus:outline-none"
                />
                <button
                  onClick={submitComment}
                  disabled={posting || !draft.trim()}
                  className="self-end rounded-full bg-aurora px-4 py-2 text-xs font-medium text-void disabled:opacity-50"
                >
                  {posting ? "发送中…" : "发表"}
                </button>
              </div>
            ) : (
              <p className="mb-4 text-xs text-moon/70">
                {authReady() ? (
                  <>
                    <a href="/island" className="text-aurora underline underline-offset-2">
                      登陆上岛
                    </a>{" "}
                    后可以直接在这里评论、一键点赞
                  </>
                ) : (
                  <a
                    href={likeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-aurora underline underline-offset-2"
                  >
                    去 GitHub 评论 →
                  </a>
                )}
              </p>
            )}
            {allComments.length > 0 ? (
              <ul className="space-y-3">
                {allComments.map((c, i) => (
                  <li key={i} className="flex gap-2.5">
                          {c.avatar ? (
                      <img
                        src={c.avatar}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-full ring-1 ring-white/15"
                      />
                    ) : (
                      <span className="h-7 w-7 shrink-0 rounded-full bg-aurora/20 ring-1 ring-aurora/30" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-moon">
                        <span className="text-star/90">{c.login}</span>
                        <Link
                          href={`/island?u=${encodeURIComponent(c.login)}`}
                          title={`去 ${c.login} 的岛`}
                          aria-label={`去 ${c.login} 的岛`}
                          className="mx-1 inline-flex align-middle opacity-75 transition hover:opacity-100"
                        >
                          <IslandBadge key={c.login} login={c.login} size={20} />
                        </Link>
                        · {c.createdAt}
                        {c.likes > 0 && <span className="ml-1.5">❤ {c.likes}</span>}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-star/85">
                        {c.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-moon/60">还没有评论，来抢沙发～</p>
            )}
            <p className="mt-4 text-[11px] text-moon/45">
              评论每小时从 GitHub Discussions 同步；{" "}
              <a
                href={likeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-aurora underline-offset-2 hover:underline"
              >
                在 GitHub 查看完整讨论 →
              </a>
            </p>
          </div>
        )}
      </div>
      </div>
    </motion.article>
  );
}
