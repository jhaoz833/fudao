import postsData from "@/data/posts.json";
import communityData from "@/data/community.json";
import type { Post } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function pubDate(value: string): string {
  const date = new Date(`${value}T00:00:00+08:00`);
  return Number.isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}

export function GET() {
  const posts = [...(postsData as Post[]), ...(communityData as Post[])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 40);

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/moments/${post.id}`;
      const title = post.text.replace(/\s+/g, " ").trim().slice(0, 60) || "岛上的动态";
      const description = post.text.replace(/\s+/g, " ").trim().slice(0, 200);
      return [
        "<item>",
        `<title>${escapeXml(title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${pubDate(post.createdAt)}</pubDate>`,
        `<description>${escapeXml(description)}</description>`,
        "</item>",
      ].join("");
    })
    .join("");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    "<title>浮岛 · 动态</title>",
    `<link>${SITE_URL}/moments</link>`,
    `<description>漂浮在星海里的个人小岛——收藏图片、文字与心情。</description>`,
    "<language>zh-CN</language>",
    `<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    `<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>`,
    items,
    "</channel>",
    "</rss>",
  ].join("");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
