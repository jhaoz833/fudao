import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import playsData from "@/data/community_plays.json";
import { SITE_URL } from "@/lib/site";

type CommunityPlay = {
  slug: string;
  title: string;
  summary: string;
  author: { github: string; display: string };
  tags: string[];
  palette: string[];
  remix_of: string | null;
  remixes?: string[];
  featured?: boolean;
  verify: { passed: number; total: number };
};

const PLAYS = (playsData as { plays: CommunityPlay[] }).plays;

export const dynamicParams = false;

export function generateStaticParams() {
  const logins = new Set(PLAYS.map((play) => play.author.github).filter(Boolean));
  return Array.from(logins).map((login) => ({ login }));
}

function playsBy(login: string): CommunityPlay[] {
  return PLAYS.filter((play) => play.author.github === login).sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ login: string }>;
}): Promise<Metadata> {
  const { login } = await params;
  const own = playsBy(login);
  const display = own[0]?.author.display || login;
  const title = own.length ? `${display} (@${login}) · 岛民创作者` : `@${login} · 岛民创作者`;
  const description = `岛民创作者 @${login} 在浮岛灵感实验室上架的 ${own.length} 件作品：全部由 Zgent 验收，单文件、零外链、打开就能玩。`;
  return {
    title,
    description,
    alternates: { canonical: `/lab/creators/${login}` },
    openGraph: {
      type: "profile",
      title,
      description,
      url: `${SITE_URL}/lab/creators/${login}`,
      images: [{ url: "/images/invite-cover.jpg", width: 2560, height: 1440, alt: "浮岛 · 岛民创作者" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/invite-cover.jpg"],
    },
  };
}

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ login: string }>;
}) {
  const { login } = await params;
  const own = playsBy(login);
  if (!own.length) notFound();

  const display = own[0].author.display;
  const remixed = own.reduce((sum, play) => sum + (play.remixes?.length ?? 0), 0);

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8">
      <Link href="/lab#community" className="btn-secondary shrink-0 px-5 py-2.5 text-xs">
        ← 回灵感实验室
      </Link>

      <header className="mt-7 flex flex-wrap items-center gap-5">
        <span
          aria-hidden
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-gold/30 bg-gradient-to-br from-aurora/25 to-gold/15 font-display text-2xl font-black text-gold"
        >
          {display.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="eyebrow">
            <span aria-hidden>✦</span> ISLAND CREATOR
          </p>
          <h1 className="section-title mt-1 text-3xl sm:text-4xl">
            {display} <span className="text-lg font-semibold text-moon/65">@{login}</span>
          </h1>
          <p className="mt-2 text-xs leading-6 text-moon/70">
            {own.length} 件作品在浮岛灵感实验室上架
            {remixed > 0 ? ` · 被改编 ${remixed} 次` : ""} · 全部由 Zgent 验收
            <a
              href={`https://github.com/${login}`}
              target="_blank"
              rel="noreferrer noopener"
              className="ml-2 text-aurora underline-offset-2 hover:underline"
            >
              GitHub ↗
            </a>
          </p>
        </div>
      </header>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {own.map((play) => {
          const dark = play.palette[0] ?? "#0b1026";
          const accent = play.palette[1] ?? "#f5d9a0";
          return (
            <Link
              key={play.slug}
              href={`/lab/plays/${play.slug}`}
              className="glass group flex h-full flex-col overflow-hidden rounded-3xl p-4 transition duration-200 hover:-translate-y-1 hover:border-aurora/35"
            >
              <div
                className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10"
                style={{
                  background: `radial-gradient(120% 110% at 78% 8%, ${accent}66, transparent 58%), linear-gradient(155deg, ${dark}, #04050d 82%)`,
                }}
              >
                <span
                  aria-hidden
                  className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, #ffffff, ${accent} 46%, transparent 72%)`,
                  }}
                />
                <span className="absolute bottom-3 left-3">
                  <span className="chip border-gold/30 bg-void/55 text-gold backdrop-blur-sm">
                    ✦ 验收 {play.verify.passed}/{play.verify.total}
                  </span>
                </span>
                {(play.featured || play.remix_of) && (
                  <span className="absolute right-3 top-3 flex gap-1.5">
                    {play.featured && (
                      <span className="chip border-gold/30 bg-void/60 text-gold backdrop-blur-sm">✦ 精选</span>
                    )}
                    {play.remix_of && (
                      <span className="chip border-aurora/30 bg-void/60 text-aurora backdrop-blur-sm">二创</span>
                    )}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                <h2 className="font-display text-lg font-black tracking-wide text-star transition group-hover:text-gold">
                  {play.title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-moon/85">{play.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {play.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="chip border-white/10 bg-white/4 text-[11px] text-moon/80">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-moon/60">
                  <span>{play.remix_of ? `改编自 ${play.remix_of}` : "原创"}</span>
                  <span className="text-aurora transition group-hover:translate-x-0.5">试玩 →</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
