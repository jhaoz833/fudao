import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostCard from "@/components/PostCard";
import postsData from "@/data/posts.json";
import communityData from "@/data/community.json";
import commentsData from "@/data/comments.json";
import type { Post, PostThread } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

const posts = postsData as Post[];
const community = communityData as Post[];
const allPosts = [...posts, ...community];
const threads = commentsData as Record<string, PostThread>;

export const dynamicParams = false;

export function generateStaticParams() {
  return allPosts.map((post) => ({ id: post.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = allPosts.find((item) => item.id === id);
  if (!post) return {};

  const plain = post.text.replace(/\s+/g, " ").trim();
  const title = plain.slice(0, 28) || "岛上的动态";
  const description = plain.slice(0, 80) || "浮岛上的动态";
  const image = post.images[0] ?? "/images/invite-cover.jpg";

  return {
    title,
    description,
    alternates: { canonical: `/moments/${post.id}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/moments/${post.id}`,
      publishedTime: post.createdAt,
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function MomentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = allPosts.find((item) => item.id === id);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-28">
      <header className="mb-6 text-center">
        <p className="eyebrow justify-center">MOMENT · PERMALINK</p>
        <h1 className="section-title mt-2 text-2xl sm:text-3xl">一条岛上的动态</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-moon/70">
          这是这条动态的永久链接，可以直接分享给朋友。
        </p>
      </header>

      <PostCard post={post} thread={threads[post.id]} />

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
        <Link href="/moments" className="btn-secondary px-5 py-2.5 text-xs">
          ← 回到动态
        </Link>
        <Link href="/" className="text-moon transition hover:text-aurora">
          回首页
        </Link>
      </div>
    </div>
  );
}
