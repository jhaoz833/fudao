import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import postsData from "@/data/posts.json";
import communityData from "@/data/community.json";
import worksData from "@/data/works.json";
import communityPlaysData from "@/data/community_plays.json";
import type { Post, Work } from "@/lib/types";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  const routes = ["", "/moments", "/works", "/star-sea", "/island", "/about"];

  const pages = routes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: r === "" ? 1 : 0.7,
  }));

  const posts = [...(postsData as Post[]), ...(communityData as Post[])];
  const postPages = posts.map((post) => ({
    url: `${base}/moments/${post.id}`,
    lastModified: new Date(`${post.createdAt}T00:00:00`),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const workPages = (worksData as Work[]).map((work) => ({
    url: `${base}/works/${work.slug}`,
    lastModified: work.acquired
      ? new Date(`${work.acquired}T00:00:00`)
      : new Date(`${work.year}-01-01T00:00:00`),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const communityPlays = (
    communityPlaysData as {
      plays: { slug: string; author: { github: string; display: string } }[];
    }
  ).plays;
  const playPages = communityPlays.map((play) => ({
    url: `${base}/lab/plays/${play.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.72,
  }));

  const creatorLogins = Array.from(
    new Set(communityPlays.map((play) => play.author.github).filter(Boolean))
  );
  const creatorPages = creatorLogins.map((login) => ({
    url: `${base}/lab/creators/${login}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.55,
  }));

  return [...pages, ...postPages, ...workPages, ...playPages, ...creatorPages];
}
