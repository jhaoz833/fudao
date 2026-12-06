import type { Metadata } from "next";
import GalaxyScene from "@/components/GalaxyScene";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "银河漫游",
  description:
    "浏览器里的微缩银河：星轨长曝光般环绕银心，七颗行星沿轨道公转与自转。拖拽改变视角，点击行星读一段故事。",
  alternates: { canonical: "/lab/galaxy" },
  openGraph: {
    type: "website",
    title: "银河漫游 · 浮岛",
    description: "星轨环绕银心，七颗行星公转与自转——一座可以拖拽视角的微缩银河。",
    url: `${SITE_URL}/lab/galaxy`,
    images: [{ url: "/images/invite-cover.jpg", width: 2560, height: 1440, alt: "银河漫游" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "银河漫游 · 浮岛",
    description: "星轨环绕银心，七颗行星公转与自转——一座可以拖拽视角的微缩银河。",
    images: ["/images/invite-cover.jpg"],
  },
};

export default function GalaxyPage() {
  return <GalaxyScene />;
}