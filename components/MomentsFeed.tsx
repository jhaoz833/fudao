"use client";

import { useMemo, useState } from "react";
import PostCard from "@/components/PostCard";
import postsData from "@/data/posts.json";
import communityData from "@/data/community.json";
import commentsJson from "@/data/comments.json";
import type { Post, PostThread } from "@/lib/types";

const posts = postsData as Post[];
const community = communityData as Post[];
const commentsData = commentsJson as Record<string, PostThread>;

// 官方动态 + 社区动态，按日期混排
const feed = [...posts, ...community].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const ALL_TAGS = ["全部", ...Array.from(new Set(feed.flatMap((post) => post.tags)))];
const ALL_YEARS = [
  "全部",
  ...Array.from(new Set(feed.map((post) => post.createdAt.slice(0, 4)))).sort((a, b) =>
    b.localeCompare(a)
  ),
];

export default function MomentsFeed() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("全部");
  const [year, setYear] = useState("全部");

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return feed.filter((post) => {
      if (tag !== "全部" && !post.tags.includes(tag)) return false;
      if (year !== "全部" && !post.createdAt.startsWith(year)) return false;
      if (!keyword) return true;
      return `${post.text} ${post.author} ${post.tags.join(" ")}`.toLowerCase().includes(keyword);
    });
  }, [query, tag, year]);

  return (
    <div>
      <div className="glass mb-6 rounded-2xl p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">搜索动态</span>
            <span
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-moon/45"
            >
              ⌕
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索动态、作者或标签…"
              className="w-full rounded-full border border-white/12 bg-white/5 py-2.5 pl-9 pr-4 text-sm text-star placeholder:text-moon/45 focus:border-aurora/50 focus:outline-none"
            />
          </label>
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            aria-label="按年份筛选动态"
            className="rounded-full border border-white/12 bg-abyss px-4 py-2.5 text-sm text-star focus:border-aurora/50 focus:outline-none"
          >
            {ALL_YEARS.map((item) => (
              <option key={item} value={item}>
                {item === "全部" ? "全部年份" : `${item} 年`}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {ALL_TAGS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTag(item)}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                tag === item
                  ? "bg-gold/90 font-medium text-[#0a0e1f]"
                  : "bg-white/5 text-moon ring-1 ring-white/10 hover:text-star"
              }`}
            >
              {item === "全部" ? "全部" : `#${item}`}
            </button>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-moon/55">
          找到 <span className="tabular-nums text-star/80">{filtered.length}</span> 条动态
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="glass rounded-2xl p-10 text-center text-sm text-moon/60">
          没有找到这条星轨，换个关键词试试 ✦
        </p>
      ) : (
        <div className="space-y-6 [perspective:1200px]">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} thread={commentsData[post.id]} />
          ))}
        </div>
      )}
    </div>
  );
}
