"use client";

import { useStars } from "@/lib/use-stars";

// 作品详情页的献星按钮：与宝库灯箱共用同一份 D1 计数与本地已献星记录
export default function WorkStar({ slug }: { slug: string }) {
  const { stars, mine, giveStar } = useStars([slug]);
  const count = stars[slug] || 0;
  const given = mine.has(slug);

  return (
    <div className="flex shrink-0 flex-col items-center gap-2 border-white/10 pt-1 sm:border-l sm:pl-5">
      <button
        onClick={() => !given && giveStar(slug)}
        aria-label={given ? "已献星" : "献上一颗星"}
        className={`flex flex-col items-center gap-1 rounded-2xl px-5 py-3 transition ${
          given
            ? "bg-gold/15 text-gold ring-1 ring-gold/40"
            : "bg-white/5 text-moon ring-1 ring-white/15 hover:bg-gold/10 hover:text-gold"
        }`}
      >
        <span className={`text-2xl ${given ? "animate-pulse" : ""}`}>✦</span>
        <span className="text-xs">{given ? "已献星" : "献星"}</span>
      </button>
      <span className="text-xs text-moon/60">被献星 {count} 次</span>
    </div>
  );
}
