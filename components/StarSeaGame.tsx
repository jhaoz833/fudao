"use client";
/* eslint-disable react-hooks/set-state-in-effect -- 登录态、本地收藏与星海时段需要在客户端挂载后同步 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ACHIEVEMENTS,
  FISH,
  RARITY_LABEL,
  applyCatch,
  emptyCollection,
  loadFishingCollection,
  markerSpeed,
  pickFish,
  rodUpgradeCost,
  saveFishingCollection,
  todayKey,
  uniqueCount,
  upgradeRod,
  zoneWidth,
  type Fish,
  type FishRarity,
  type FishingCollection,
} from "@/lib/fishing";
import { getAuthServerSnapshot, getAuthSnapshot, subscribeAuth } from "@/lib/gh-auth";
import { isMeteorNight, isNightHour, meteorShowerName } from "@/lib/meteor";
import { onIslandMusicState } from "@/lib/island-events";

type Phase = "idle" | "casting" | "waiting" | "bite" | "reeling" | "caught" | "escaped";
type CatchInfo = { fish: Fish; isNew: boolean; stardust: number; dailyBonus: number };

const RARITY_STYLE: Record<FishRarity, string> = {
  common: "border-white/10 bg-white/5 text-moon",
  rare: "border-aurora/30 bg-aurora/10 text-aurora",
  legendary: "border-gold/30 bg-gold/10 text-gold",
};

const SCENE_STARS = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 37 + 13) % 100}%`,
  top: `${(i * 53 + 9) % 64}%`,
  size: 1 + (i % 3) * 0.7,
  delay: `${(i % 6) * 0.35}s`,
}));

function FishArt({ fish, size = 96 }: { fish: Fish; size?: number }) {
  const gradientId = `fish-${fish.id}`;
  return (
    <svg
      width={size}
      height={size * 0.62}
      viewBox="0 0 120 74"
      role="img"
      aria-label={fish.name}
      className="drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={fish.color} stopOpacity="0.95" />
          <stop offset="1" stopColor={fish.accent} stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <path
        d="M18 38 C30 14, 78 14, 96 34 C104 42, 104 46, 96 50 C78 66, 30 62, 18 38 Z"
        fill={`url(#${gradientId})`}
      />
      <path d="M96 36 L114 24 L110 38 L114 52 L96 44 Z" fill={fish.accent} opacity="0.85" />
      <path
        d="M54 20 C62 12, 72 14, 76 22"
        fill="none"
        stroke={fish.accent}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.65"
      />
      <circle cx="36" cy="34" r="2.6" fill="#04050d" />
      <circle cx="35" cy="33" r="0.9" fill="#ffffff" />
      <circle cx="18" cy="22" r="1.2" fill={fish.accent} opacity="0.8" />
      <circle cx="30" cy="52" r="1" fill={fish.accent} opacity="0.55" />
      <circle cx="88" cy="22" r="1.1" fill={fish.accent} opacity="0.7" />
    </svg>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/4 px-3 py-2.5">
      <p className="text-[10px] tracking-widest text-moon/55">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-star">{value}</p>
    </div>
  );
}

export default function StarSeaGame() {
  const auth = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthServerSnapshot);
  const login = auth.me?.login ?? null;

  const reduceMotion = Boolean(useReducedMotion());
  const [collection, setCollection] = useState<FishingCollection | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [caught, setCaught] = useState<CatchInfo | null>(null);
  const [marker, setMarker] = useState(0.5);
  const [zone, setZone] = useState({ center: 0.5, width: zoneWidth(1) });
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [night, setNight] = useState(false);
  const [meteor, setMeteor] = useState(false);
  const [showerName, setShowerName] = useState<string | null>(null);

  const timers = useRef<number[]>([]);
  const markerRef = useRef(0.5);
  const dirRef = useRef(1);
  const phaseRef = useRef<Phase>("idle");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    setCollection(loadFishingCollection(login));
  }, [login]);

  useEffect(() => onIslandMusicState((state) => setMusicOn(state.playing)), []);

  useEffect(() => {
    const update = () => {
      setNight(isNightHour());
      setMeteor(isMeteorNight());
      setShowerName(meteorShowerName());
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    []
  );

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  const stats = collection ?? emptyCollection();
  const unique = uniqueCount(stats);
  const rodCost = rodUpgradeCost(stats.rodLevel);

  const makeZone = useCallback((level: number, hitCount: number) => {
    const width = Math.max(0.12, zoneWidth(level) - hitCount * 0.015);
    const half = width / 2;
    const center = half + 0.05 + Math.random() * Math.max(0.01, 0.9 - width);
    return { center, width };
  }, []);

  // 收线阶段：光标在区间内往返
  useEffect(() => {
    if (phase !== "reeling") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let next = markerRef.current + dirRef.current * markerSpeed(hits) * dt;
      if (next >= 1) {
        next = 1;
        dirRef.current = -1;
      } else if (next <= 0) {
        next = 0;
        dirRef.current = 1;
      }
      markerRef.current = next;
      setMarker(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, hits]);

  const finishCatch = () => {
    if (!collection) return;
    phaseRef.current = "caught";
    const fish = pickFish({
      rodLevel: collection.rodLevel,
      night,
      meteor,
      music: musicOn,
    });
    const result = applyCatch(collection, fish, { today: todayKey(), meteor: meteor && night });
    setCollection(result.next);
    saveFishingCollection(login, result.next);
    setCaught({
      fish,
      isNew: result.isNew,
      stardust: result.stardust,
      dailyBonus: result.dailyBonus,
    });
    setMessage("");
    setPhase("caught");
  };

  const cast = () => {
    if (!collection) return;
    const current = phaseRef.current;
    if (current !== "idle" && current !== "caught" && current !== "escaped") return;
    phaseRef.current = "casting";
    setCaught(null);
    setMessage("");
    setHits(0);
    setMisses(0);
    setPhase("casting");

    later(() => {
      phaseRef.current = "waiting";
      setPhase("waiting");
      later(
        () => {
          phaseRef.current = "bite";
          setPhase("bite");
          later(() => {
            if (phaseRef.current !== "bite") return;
            phaseRef.current = "escaped";
            setMessage("鱼咬了一口就跑掉了…下次快一点");
            setPhase("escaped");
          }, 2400);
        },
        2200 + Math.random() * 2600
      );
    }, 550);
  };

  const startReel = () => {
    if (phaseRef.current !== "bite" || !collection) return;
    phaseRef.current = "reeling";
    setHits(0);
    setMisses(0);
    setZone(makeZone(collection.rodLevel, 0));
    markerRef.current = 0.5;
    dirRef.current = 1;
    setMarker(0.5);
    setMessage("把光标停在亮区里，连收三次");
    setPhase("reeling");
  };

  const reel = () => {
    if (phaseRef.current !== "reeling" || !collection) return;
    const half = zone.width / 2;
    const hit = markerRef.current >= zone.center - half && markerRef.current <= zone.center + half;

    if (hit) {
      const nextHits = hits + 1;
      if (nextHits >= 3) {
        finishCatch();
        return;
      }
      setHits(nextHits);
      setZone(makeZone(collection.rodLevel, nextHits));
      setMessage(`收线成功 ${nextHits}/3`);
    } else {
      const nextMisses = misses + 1;
      if (nextMisses >= 2) {
        phaseRef.current = "escaped";
        setMessage("线松了，鱼跑掉了…");
        setPhase("escaped");
        return;
      }
      setMisses(nextMisses);
      setZone(makeZone(collection.rodLevel, hits));
      setMessage(`鱼挣扎了一下 ${nextMisses}/2`);
    }
  };

  const again = () => {
    phaseRef.current = "idle";
    setPhase("idle");
    setCaught(null);
    setMessage("");
  };

  const upgrade = () => {
    if (!collection) return;
    const next = upgradeRod(collection);
    if (!next) {
      setMessage("星屑还不够，先去多钓几竿吧");
      return;
    }
    setCollection(next);
    saveFishingCollection(login, next);
    setMessage(`鱼竿升到 Lv.${next.rodLevel} 了，亮区更宽了一点`);
  };

  const bobberAnimate = reduceMotion
    ? undefined
    : phase === "bite"
      ? { y: [0, -9, 0] }
      : phase === "waiting" || phase === "reeling"
        ? { y: [0, -5, 0] }
        : { y: 0 };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8">
      <header className="text-center">
        <p className="eyebrow justify-center">STAR SEA · ANGLING</p>
        <h1 className="section-title mt-3 text-4xl sm:text-5xl">星海垂钓</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-moon/75">
          把鱼竿抛进夜色里。等浮标沉下去，再轻轻收线——星海会把藏起来的鱼还给你。
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <span className="chip">✦ {unique}/{FISH.length} 图鉴</span>
          {night && <span className="chip">🌙 夜钓加成</span>}
          {meteor && <span className="chip">☄ {showerName ?? "流星雨"}加成</span>}
          {musicOn && <span className="chip">♪ 伴钓加成</span>}
        </div>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="glass rounded-[2rem] p-3 sm:p-5">
          <div className="relative h-[390px] overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_50%_115%,rgba(142,162,255,0.26),transparent_44%),radial-gradient(circle_at_50%_12%,rgba(179,157,255,0.13),transparent_38%),linear-gradient(180deg,#050818_0%,#080d24_55%,#04050d_100%)] sm:h-[460px]">
            {SCENE_STARS.map((star, index) => (
              <span
                key={index}
                aria-hidden
                className="absolute animate-pulse rounded-full bg-star/80"
                style={{
                  left: star.left,
                  top: star.top,
                  width: star.size,
                  height: star.size,
                  animationDelay: star.delay,
                }}
              />
            ))}

            <div aria-hidden className="absolute left-1/2 top-12 h-28 w-28 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />

            <svg
              aria-hidden
              viewBox="0 0 800 190"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 h-44 w-full"
            >
              <defs>
                <linearGradient id="sea-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8ea2ff" stopOpacity="0.18" />
                  <stop offset="1" stopColor="#04050d" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <ellipse cx="400" cy="168" rx="330" ry="42" fill="#8ea2ff" fillOpacity="0.08" />
              <path d="M0 132 Q160 108 320 126 T640 118 T800 128 L800 190 L0 190 Z" fill="url(#sea-glow)" />
              <path d="M250 132 Q400 92 550 132 Q470 152 400 152 Q330 152 250 132 Z" fill="#0b1230" />
              <path d="M398 118 L398 82" stroke="#8ea2ff" strokeOpacity="0.55" strokeWidth="2" />
              <circle cx="398" cy="78" r="9" fill="#f5d9a0" fillOpacity="0.8" />
              <circle cx="398" cy="78" r="18" fill="#f5d9a0" fillOpacity="0.1" />
            </svg>

            {(phase === "waiting" || phase === "bite" || phase === "reeling") && (
              <>
                <div className="absolute left-1/2 top-[20%] h-[36%] w-px -translate-x-1/2 bg-gradient-to-b from-star/5 via-star/35 to-aurora/70" />
                <motion.div
                  aria-hidden
                  className="absolute left-1/2 top-[56%] z-10 -translate-x-1/2"
                  animate={bobberAnimate}
                  transition={
                    phase === "bite"
                      ? { duration: 0.28, repeat: Infinity, ease: "easeInOut" }
                      : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <div className="h-3 w-3 rounded-full bg-gold shadow-[0_0_18px_rgba(245,217,160,0.9)]" />
                  <div className="mx-auto mt-1 h-4 w-px bg-gold/50" />
                </motion.div>
                <motion.div
                  aria-hidden
                  className="absolute left-1/2 top-[56%] h-12 w-12 -translate-x-1/2 rounded-full border border-aurora/35"
                  animate={reduceMotion ? undefined : { scale: [0.55, 2.1], opacity: [0.5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                />
              </>
            )}

            <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 bg-gradient-to-t from-void/95 via-void/60 to-transparent px-5 pb-6 pt-16 text-center">
              {phase === "idle" && (
                <>
                  <p className="text-sm text-moon/80">海面很安静，要不要把竿抛出去？</p>
                  <button
                    onClick={cast}
                    disabled={!collection}
                    className="btn-primary px-8 py-3"
                  >
                    ✦ 抛竿
                  </button>
                </>
              )}

              {phase === "casting" && <p className="text-sm text-moon">抛竿中…</p>}

              {phase === "waiting" && (
                <p className="text-sm text-moon">浮标在星海上轻轻晃…等它沉下去</p>
              )}

              {phase === "bite" && (
                <>
                  <p className="text-sm font-semibold text-gold">咬钩了！</p>
                  <button
                    onClick={startReel}
                    className="animate-pulse rounded-full bg-gold px-8 py-3 text-sm font-bold text-[#0a0e1f] shadow-[0_0_30px_-6px_rgba(245,217,160,0.9)]"
                  >
                    收线！
                  </button>
                </>
              )}

              {phase === "reeling" && (
                <div className="w-full max-w-md">
                  <div className="mb-2 flex justify-between text-xs text-moon">
                    <span>收线 {hits}/3</span>
                    <span>脱钩 {misses}/2</span>
                  </div>
                  <div className="relative h-5 rounded-full border border-white/10 bg-white/10">
                    <div
                      className="absolute inset-y-0 rounded-full bg-gold/25 ring-1 ring-gold/40"
                      style={{
                        left: `${(zone.center - zone.width / 2) * 100}%`,
                        width: `${zone.width * 100}%`,
                      }}
                    />
                    <div
                      className="absolute top-1/2 h-7 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-star shadow-[0_0_12px_rgba(233,236,255,0.9)]"
                      style={{ left: `${marker * 100}%` }}
                    />
                  </div>
                  <button
                    onClick={reel}
                    className="mt-4 w-full rounded-full bg-aurora py-3 text-sm font-semibold text-void shadow-[0_0_24px_-8px_rgba(142,162,255,0.8)]"
                  >
                    收线！
                  </button>
                </div>
              )}

              {phase === "escaped" && (
                <>
                  <p className="text-sm text-moon">{message || "鱼跑掉了…"}</p>
                  <button onClick={again} className="btn-secondary px-7 py-2.5">
                    再来一竿
                  </button>
                </>
              )}

              {phase === "caught" && <p className="text-sm text-gold">收获已经收入图鉴 ✦</p>}

              <p aria-live="polite" className="min-h-4 text-xs text-moon/65">
                {phase === "reeling" ? message : ""}
              </p>
            </div>

            <AnimatePresence>
              {phase === "caught" && caught && (
                <motion.div
                  key="catch"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-30 grid place-items-center bg-void/75 p-4 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 16, scale: 0.97 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="glass max-h-[calc(100%-1rem)] w-full max-w-sm overflow-y-auto rounded-3xl p-6 text-center"
                  >
                    <p className="text-[10px] tracking-[0.4em] text-gold">
                      CATCH · {RARITY_LABEL[caught.fish.rarity]}
                    </p>
                    <div className="mt-3 flex justify-center">
                      <FishArt fish={caught.fish} size={150} />
                    </div>
                    <h2 className="mt-2 text-2xl font-bold text-star">{caught.fish.name}</h2>
                    <p className="text-xs tracking-widest text-moon/55">{caught.fish.en}</p>
                    <p className="mt-3 text-sm leading-6 text-moon/85">{caught.fish.desc}</p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
                      <span className={`rounded-full border px-2.5 py-1 ${RARITY_STYLE[caught.fish.rarity]}`}>
                        {RARITY_LABEL[caught.fish.rarity]}
                      </span>
                      <span className="chip">✦ +{caught.stardust} 星屑</span>
                      {caught.isNew && <span className="chip text-gold">新发现</span>}
                      {caught.dailyBonus > 0 && (
                        <span className="chip">今日首钓 +{caught.dailyBonus}</span>
                      )}
                    </div>
                    <button onClick={again} className="btn-primary mt-5 w-full py-2.5">
                      收入图鉴
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="mx-auto mt-3 max-w-md text-center text-[11px] leading-5 text-moon/55">
            抛竿后等浮标下沉，咬钩时点「收线」；收线阶段把光标停在亮区里，成功收线三次就能把鱼拉上来（脱钩两次鱼会跑掉）。
          </p>
        </section>

        <aside className="space-y-5">
          <section className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-widest text-star">✦ 渔获</h2>
              <span className="text-[10px] tracking-[0.24em] text-moon/45">STAR SEA</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="星屑" value={`✦ ${stats.stardust}`} />
              <Stat label="总渔获" value={stats.total} />
              <Stat label="图鉴" value={`${unique}/${FISH.length}`} />
              <Stat label="鱼竿" value={`Lv.${stats.rodLevel}`} />
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-[11px] text-moon/60">
                <span>鱼竿熟练度</span>
                <span>{stats.rodLevel}/3</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-aurora to-gold transition-all"
                  style={{ width: `${(stats.rodLevel / 3) * 100}%` }}
                />
              </div>
              <button
                onClick={upgrade}
                disabled={!rodCost || stats.stardust < rodCost}
                className="mt-3 w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-star transition hover:border-aurora/35 hover:bg-aurora/10 disabled:cursor-default disabled:opacity-45"
              >
                {rodCost ? `升级鱼竿 · ${rodCost} ✦` : "鱼竿已满级"}
              </button>
              {rodCost && stats.stardust < rodCost && (
                <p className="mt-2 text-center text-[10px] text-moon/50">
                  还差 {rodCost - stats.stardust} 星屑
                </p>
              )}
            </div>
          </section>

          <section className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-widest text-star">✦ 星鱼图鉴</h2>
              <span className="text-xs tabular-nums text-moon/55">
                {unique}/{FISH.length}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {FISH.map((fish) => {
                const count = stats.caught[fish.id] ?? 0;
                return (
                  <div
                    key={fish.id}
                    title={count ? fish.desc : "尚未发现"}
                    className={`rounded-2xl border p-2 text-center transition ${
                      count ? RARITY_STYLE[fish.rarity] : "border-white/6 bg-white/3 opacity-45"
                    }`}
                  >
                    <div className="flex h-14 items-end justify-center">
                      {count ? (
                        <FishArt fish={fish} size={64} />
                      ) : (
                        <span className="pb-2 text-xl text-moon/25">?</span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[10px]">{count ? fish.name : "未发现"}</p>
                    <p className="text-[9px] text-moon/50">
                      {count ? `×${count}` : RARITY_LABEL[fish.rarity]}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-widest text-star">✦ 岛屿成就</h2>
              <span className="text-[10px] tracking-[0.24em] text-moon/45">
                {ACHIEVEMENTS.filter((a) => a.test(stats)).length}/{ACHIEVEMENTS.length}
              </span>
            </div>
            <ul className="mt-4 space-y-2">
              {ACHIEVEMENTS.map((achievement) => {
                const done = achievement.test(stats);
                return (
                  <li
                    key={achievement.id}
                    className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 ${
                      done
                        ? "border-gold/25 bg-gold/8"
                        : "border-white/6 bg-white/3 opacity-55"
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                        done ? "bg-gold/15 text-gold" : "bg-white/5 text-moon/40"
                      }`}
                    >
                      {done ? "✦" : "·"}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-star/90">{achievement.name}</p>
                      <p className="text-[10px] text-moon/60">{achievement.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
