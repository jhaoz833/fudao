import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import worksData from "@/data/works.json";
import type { Work } from "@/lib/types";
import { SITE_URL } from "@/lib/site";
import WorkStar from "@/components/WorkStar";

const works = worksData as Work[];

export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((item) => item.slug === slug);
  if (!work) return {};

  return {
    title: work.title,
    description: work.description,
    alternates: { canonical: `/works/${work.slug}` },
    openGraph: {
      type: "article",
      title: `${work.title} · 宝库`,
      description: work.description,
      url: `${SITE_URL}/works/${work.slug}`,
      images: [{ url: work.image, alt: work.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${work.title} · 宝库`,
      description: work.description,
      images: [work.image],
    },
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = works.find((item) => item.slug === slug);
  if (!work) notFound();

  return (
    <div className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">TREASURY · PIECE</p>
          <h1 className="section-title mt-2 text-3xl sm:text-4xl">{work.title}</h1>
        </div>
        <Link href="/works" className="btn-secondary px-5 py-2.5 text-xs">
          ← 回到宝库
        </Link>
      </header>

      <article className="glass overflow-hidden rounded-3xl shadow-[0_0_80px_-20px_rgba(142,162,255,0.35)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={work.image}
          alt={work.title}
          className="max-h-[60vh] w-full object-cover"
        />
        <div className="flex flex-wrap items-start justify-between gap-4 p-6 sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-semibold text-star">{work.title}</h2>
              <span className="shrink-0 text-sm text-moon/70">{work.year}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {work.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-aurora/10 px-2.5 py-1 text-[11px] text-aurora ring-1 ring-aurora/20"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-4 leading-relaxed text-moon">{work.description}</p>
            {work.acquired && (
              <p className="mt-3 text-[11px] tracking-widest text-moon/50">
                入藏于 {work.acquired}
              </p>
            )}
          </div>
          <WorkStar slug={work.slug} />
        </div>
      </article>

      <p className="mt-8 text-center text-xs text-moon/50">
        这是这件藏品的永久链接，可以直接分享。
      </p>
    </div>
  );
}
