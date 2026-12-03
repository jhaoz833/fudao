import type { Metadata } from "next";
import StarSeaGame from "@/components/StarSeaGame";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "星海垂钓",
  description: "把鱼竿抛进星海，收集属于浮岛的星鱼图鉴。夜钓、流星雨与正在播放的歌，都会改变你钓到的东西。",
  alternates: { canonical: "/star-sea" },
  openGraph: {
    type: "website",
    title: "星海垂钓 · 浮岛",
    description: "把鱼竿抛进星海，收集属于浮岛的星鱼图鉴。",
    url: `${SITE_URL}/star-sea`,
    images: [{ url: "/images/invite-cover.jpg", width: 2560, height: 1440, alt: "星海垂钓" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "星海垂钓 · 浮岛",
    description: "把鱼竿抛进星海，收集属于浮岛的星鱼图鉴。",
    images: ["/images/invite-cover.jpg"],
  },
};

export default function StarSeaPage() {
  return <StarSeaGame />;
}
