import Link from "next/link";
import MomentsFeed from "@/components/MomentsFeed";
import PostComposer from "@/components/PostComposer";

export default function MomentsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-10 pt-28">
      <header className="mb-8 text-center">
        <p className="eyebrow justify-center">MOMENTS · ISLAND FEED</p>
        <h1 className="section-title mt-3 text-3xl sm:text-4xl">岛上的最近更新</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-moon/75">
          岛主的动态与岛民们的社区动态都在这里，每小时与 GitHub 同步
        </p>
      </header>
      <PostComposer />
      <MomentsFeed />
      <p className="mt-10 text-center text-sm text-moon/70">
        评论与点赞已接入 GitHub Discussions（每小时自动同步到页面）
      </p>
      <div className="mt-6 text-center">
        <Link href="/" className="text-sm text-moon transition hover:text-aurora">
          ← 回到首页
        </Link>
      </div>
    </div>
  );
}
