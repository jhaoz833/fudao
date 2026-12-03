import Image from "next/image";
import Link from "next/link";
import Announcements from "@/components/Announcements";

const SKILLS = ["平面设计", "插画", "摄影", "调色"];
const PLANS = ["音乐播放", "短视频动态", "岛民名录"];
const SOCIALS = [
  { label: "GitHub", href: "https://github.com/jhaoz833", hint: "代码与开源", disabled: false },
  { label: "哔哩哔哩", href: "", hint: "即将入驻", disabled: true },
  { label: "小红书", href: "", hint: "即将入驻", disabled: true },
  { label: "邮箱", href: "mailto:hi@example.com", hint: "联系岛主", disabled: false },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 pb-12 pt-28 sm:px-8 sm:pt-32">
      <Announcements />

      <section className="glass mt-5 overflow-hidden rounded-[2rem]">
        <div className="relative h-48 overflow-hidden sm:h-60">
          <Image
            src="/images/invite-cover.jpg"
            alt="星海中漂浮的浮岛"
            fill
            sizes="(max-width: 768px) 100vw, 896px"
            className="object-cover opacity-80"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e1f] via-[#0a0e1f]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-gold">CREATOR PROFILE</p>
              <h1 className="font-display mt-2 text-3xl font-black tracking-[0.08em] text-star sm:text-4xl">浮岛站长</h1>
              <p className="mt-2 text-sm text-moon/85">设计师 / 创作者 · 岛主</p>
            </div>
            <div className="flex gap-2">
              <Link href="/works" className="btn-secondary px-4 py-2.5 text-xs">看看作品</Link>
              <Link href="/moments" className="btn-primary px-4 py-2.5 text-xs">去动态逛逛</Link>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:p-7">
          <div className="relative -mt-16 h-24 w-24 overflow-hidden rounded-3xl border-2 border-aurora/30 bg-abyss shadow-[0_18px_50px_-18px_rgba(0,0,0,0.8)] sm:-mt-20 sm:h-28 sm:w-28">
            <Image src="/images/avatar.svg" alt="浮岛站长头像" fill sizes="112px" className="object-cover" />
          </div>
          <div className="pt-1">
            <p className="font-display text-xl font-bold text-star">白天做设计，晚上收集星光。</p>
            <div className="mt-3 space-y-3 text-sm leading-7 text-moon/80">
              <p>
                浮岛是我给自己搭的小角落：把喜欢的图片、随手写下的文字说说都放在这座岛上。
                以后还想把常听的歌、拍的小视频也搬进来。
              </p>
              <p>如果你刚好路过这座岛，欢迎在动态下面留下一颗星星。</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section className="glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="section-title text-xl">正在做</h2>
            <span className="text-xs text-moon/40">01 / SKILLS</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {SKILLS.map((skill) => (
              <span key={skill} className="rounded-xl border border-aurora/15 bg-aurora/8 px-3.5 py-2 text-sm text-aurora/90">
                {skill}
              </span>
            ))}
          </div>
        </section>

        <section className="glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="section-title text-xl">施工计划</h2>
            <span className="text-xs text-moon/40">02 / ROADMAP</span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {PLANS.map((plan, index) => (
              <li key={plan} className="flex items-center gap-3 rounded-xl border border-white/6 bg-white/3 px-3.5 py-2.5 text-sm text-moon/80">
                <span className="grid h-6 w-6 place-items-center rounded-full border border-white/10 bg-white/5 text-[10px] tabular-nums text-gold/75">
                  {index + 1}
                </span>
                {plan}
                <span className="ml-auto text-[10px] tracking-wider text-moon/35">PLANNED</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="glass mt-5 rounded-3xl p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-xl">找到我</h2>
          <span className="text-xs text-moon/40">03 / CONNECT</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SOCIALS.map((social) => {
            const className = `group rounded-2xl border px-4 py-4 text-left transition ${
              social.disabled
                ? "cursor-default border-white/6 bg-white/2 opacity-55"
                : "border-white/8 bg-white/4 hover:-translate-y-0.5 hover:border-aurora/25 hover:bg-aurora/8"
            }`;
            const content = (
              <>
                <span className="flex items-center justify-between text-sm text-star/90">
                  {social.label}
                  {!social.disabled && <span className="text-moon/35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-aurora" aria-hidden>↗</span>}
                </span>
                <span className="mt-1.5 block text-[11px] text-moon/50">{social.hint}</span>
              </>
            );

            return social.disabled ? (
              <div key={social.label} className={className} aria-disabled="true">{content}</div>
            ) : (
              <a key={social.label} href={social.href} target={social.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={className}>
                {content}
              </a>
            );
          })}
        </div>
      </section>

      <div className="mt-10 text-center">
        <Link href="/moments" className="link-arrow text-sm text-moon transition hover:text-aurora">
          去动态里打个招呼 <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
