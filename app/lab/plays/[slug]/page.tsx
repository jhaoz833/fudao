import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import playsData from "@/data/community_plays.json";
import assetsData from "@/data/community_plays_assets.json";
import { REPO_FULL, SITE_URL } from "@/lib/site";

type CommunityPlay = {
  slug: string;
  title: string;
  summary: string;
  author: { github: string; display: string };
  tags: string[];
  controls: string;
  license: string;
  palette: string[];
  source?: { skill?: string; module?: string; inspiration?: string };
  remix_of: string | null;
  remixes?: string[];
  featured?: boolean;
  created_with: string;
  size: number;
  verify: { playable: boolean; passed: number; total: number; sha256: string; at: string };
};

const PLAYS = (playsData as { plays: CommunityPlay[] }).plays;
const ASSETS = assetsData as Record<string, string>;

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAYS.map((play) => ({ slug: play.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const play = PLAYS.find((item) => item.slug === slug);
  if (!play) return {};
  const title = `${play.title} · 岛民作品`;
  return {
    title,
    description: play.summary,
    alternates: { canonical: `/lab/plays/${play.slug}` },
    openGraph: {
      type: "article",
      title,
      description: play.summary,
      url: `${SITE_URL}/lab/plays/${play.slug}`,
      images: [{ url: "/images/invite-cover.jpg", width: 2560, height: 1440, alt: "浮岛 · 灵感实验室" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: play.summary,
      images: ["/images/invite-cover.jpg"],
    },
  };
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const play = PLAYS.find((item) => item.slug === slug);
  const html = ASSETS[play?.slug ?? ""];
  if (!play || !html) notFound();

  const source = play.source?.module || play.source?.skill || "灵感实验室";
  const github = play.author.github;
  const author = github ? `@${github}` : "岛民";
  const original = play.remix_of ? PLAYS.find((item) => item.slug === play.remix_of) ?? null : null;
  const remixes = PLAYS.filter((item) => item.remix_of === play.slug);
  // 深链：本机 Zgent 的灵感实验室（/lab?import=<slug> 会自动从浮岛导入这件作品并回工作台预填改编提示）
  const zgentImportUrl = `http://127.0.0.1:8765/lab?import=${play.slug}`;

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">
            <span aria-hidden>✦</span> Z·LAB · 岛民作品
          </p>
          <h1 className="section-title mt-2 text-3xl sm:text-4xl">{play.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-moon/85">{play.summary}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-moon/60">
            {github ? (
              <Link
                href={`/lab/creators/${github}`}
                className="text-aurora underline-offset-2 hover:underline"
                title={`看 @${github} 的全部作品`}
              >
                @{github}
              </Link>
            ) : (
              <span>{author}</span>
            )}
            <span>· {play.author.display}</span>
            {play.featured ? <span className="text-gold">· ✦ 精选</span> : null}
            {play.remix_of ? <span className="text-nebula">· 二创</span> : null}
          </p>
        </div>
        <Link href="/lab#community" className="btn-secondary shrink-0 px-5 py-2.5 text-xs">
          ← 回灵感实验室
        </Link>
      </header>

      <div className="glass overflow-hidden rounded-3xl p-2 shadow-[0_0_80px_-24px_rgba(142,162,255,0.45)] sm:p-3">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-void">
          {/* 沙箱 iframe（无 allow-same-origin）：原型在独立 opaque origin 里跑，读不到浮岛的 localStorage / 登录态 */}
          <iframe
            title={`${play.title} · 试玩`}
            sandbox="allow-scripts"
            srcDoc={html}
            className="block h-[min(72vh,640px)] min-h-[420px] w-full border-0 bg-void"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-moon/65">
        <span className="chip border-gold/30 bg-gold/10 text-gold">
          ✦ Zgent 验收 {play.verify.passed}/{play.verify.total} 通过
        </span>
        <span className="chip border-white/10 bg-white/4">沙箱 iframe · 无同源权限</span>
        <span className="chip border-white/10 bg-white/4">单文件 {(play.size / 1024).toFixed(1)} KB</span>
        <span className="chip border-white/10 bg-white/4">许可 {play.license}</span>
        {play.controls ? (
          <span className="chip border-white/10 bg-white/4">怎么玩：{play.controls}</span>
        ) : null}
      </div>

      <section className="mt-8 grid gap-5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <article className="glass rounded-3xl p-5 sm:p-6">
          <p className="eyebrow">ABOUT THIS PLAY</p>
          <h2 className="section-title mt-2 text-xl">它是什么</h2>
          <p className="mt-3 text-sm leading-7 text-moon/85">{play.summary}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(play.tags || []).map((tag) => (
              <span key={tag} className="chip border-white/10 bg-white/4 text-[11px] text-moon/80">
                {tag}
              </span>
            ))}
          </div>
          <dl className="mt-5 grid gap-2.5 text-xs leading-6 text-moon/75 sm:grid-cols-2">
            <div>
              <dt className="text-moon/50">作者</dt>
              <dd>
                {github ? (
                  <Link
                    href={`/lab/creators/${github}`}
                    className="text-aurora underline-offset-2 hover:underline"
                  >
                    @{github}
                  </Link>
                ) : (
                  author
                )}
                （{play.author.display}）
              </dd>
            </div>
            <div>
              <dt className="text-moon/50">开发工具</dt>
              <dd>{play.created_with || "Zgent"}</dd>
            </div>
            <div>
              <dt className="text-moon/50">灵感来源</dt>
              <dd>
                {source}
                {play.source?.inspiration ? ` · ${play.source.inspiration}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-moon/50">验收时间</dt>
              <dd>{play.verify.at || "—"}</dd>
            </div>
          </dl>
          {(original || play.remix_of || remixes.length > 0) && (
            <div className="mt-4 space-y-1.5 text-xs leading-6 text-moon/65">
              {original ? (
                <p>
                  改编自{" "}
                  <Link
                    className="text-aurora underline-offset-2 hover:underline"
                    href={`/lab/plays/${original.slug}`}
                  >
                    《{original.title}》
                  </Link>
                  {original.author.github ? ` · @${original.author.github}` : ""}
                </p>
              ) : play.remix_of ? (
                <p>
                  改编自作品{" "}
                  <Link
                    className="text-aurora underline-offset-2 hover:underline"
                    href={`/lab/plays/${play.remix_of}`}
                  >
                    {play.remix_of}
                  </Link>
                </p>
              ) : null}
              {remixes.length > 0 ? (
                <p>
                  被改编 {remixes.length} 次：
                  {remixes.map((item, index) => (
                    <span key={item.slug}>
                      {index > 0 ? "、" : ""}
                      <Link
                        className="text-aurora underline-offset-2 hover:underline"
                        href={`/lab/plays/${item.slug}`}
                      >
                        《{item.title}》
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          )}
        </article>

        <aside className="rounded-3xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <p className="eyebrow">MAKE YOUR OWN</p>
          <h2 className="section-title mt-2 text-xl">用 Zgent 改一改</h2>
          <p className="mt-3 text-sm leading-7 text-moon/80">
            在浮岛看到喜欢的作品，就把源码带回本机 Zgent：导入后会复检哈希并存进工作区 <code>lab/</code>，
            你只要告诉 Agent 想改什么，改完再「上架浮岛」——原创作者会自动收到署名。
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href={zgentImportUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-primary px-5 py-2.5 text-sm"
            >
              用 Zgent 改一改 ↗
            </a>
            <a
              href="https://github.com/jhaoz833/Zgent"
              target="_blank"
              rel="noreferrer noopener"
              className="btn-secondary px-5 py-2.5 text-sm"
            >
              安装 / 了解 Zgent
            </a>
            <Link href="/lab#community" className="btn-secondary px-5 py-2.5 text-sm">
              更多岛民作品
            </Link>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-moon/55">
            需要本机已启动 Zgent（默认 127.0.0.1:8765，双击 start-web-dev.bat）；打开链接会自动导入这件作品，
            回到工作台时输入框已填好改编提示。
          </p>
          <p className="mt-4 text-[11px] leading-5 text-moon/50">
            作品跑在不带同源权限的沙箱 iframe 里（opaque origin），读不到浮岛的 localStorage 与登录凭据；
            上岛包也经过零外链校验。
          </p>
          <a
            href={`https://github.com/${REPO_FULL}/discussions`}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-4 inline-block text-xs text-aurora underline-offset-2 hover:underline"
          >
            对作品有想法？去浮岛讨论区留言 ↗
          </a>
        </aside>
      </section>
    </div>
  );
}
