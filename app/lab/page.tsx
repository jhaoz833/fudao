import type { Metadata } from "next";
import LabHub from "@/components/LabHub";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "灵感实验室",
  description:
    "一个用来快速实现灵感的高级玩法容器：银河漫游已上线，更多可以玩的实验正在这里生长。",
  alternates: { canonical: "/lab" },
  openGraph: {
    type: "website",
    title: "灵感实验室 · 浮岛",
    description: "一个用来快速实现灵感的高级玩法容器。",
    url: `${SITE_URL}/lab`,
    images: [{ url: "/images/invite-cover.jpg", width: 2560, height: 1440, alt: "灵感实验室" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "灵感实验室 · 浮岛",
    description: "一个用来快速实现灵感的高级玩法容器。",
    images: ["/images/invite-cover.jpg"],
  },
};

export default function LabPage() {
  return <LabHub />;
}