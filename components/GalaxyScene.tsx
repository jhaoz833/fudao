"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

type PlanetSpec = {
  id: string;
  name: string;
  en: string;
  type: string;
  /** 轨道半径（相对单位半径的比例） */
  orbit: number;
  /** 星球半径 px（标准缩放下） */
  size: number;
  /** 公转角速度 rad/s */
  speed: number;
  phase: number;
  /** 主色 "r,g,b" */
  color: string;
  /** 高光色 "r,g,b" */
  accent: string;
  desc: string;
  radiusLabel: string;
  periodLabel: string;
  ring?: boolean;
  moon?: boolean;
  /** 自转角速度 rad/s，正负决定方向 */
  spin: number;
  /** 外发光强度系数：烬核更烈，暗域更敛 */
  glowK?: number;
  /** 星宿系：环绕行星的小卫星群，缩放深入后展开 */
  system?: { count: number; dist: [number, number]; speed: number; colors: string[] };
};

const PLANETS: PlanetSpec[] = [
  {
    id: "zhulong",
    name: "烛龙",
    en: "EMBER",
    type: "烬核矮星",
    orbit: 0.22,
    size: 5,
    speed: 0.5,
    phase: 2.1,
    spin: 0.5,
    glowK: 1.3,
    system: { count: 3, dist: [2.1, 4.0], speed: 1.15, colors: ["255,176,84", "255,120,40", "233,236,255"] },
    color: "255,154,98",
    accent: "255,217,160",
    desc: "银河里被点亮的第二束光，是星海边缘一枚不肯熄灭的余烬。它跑得最快，像怕错过某个约定。",
    radiusLabel: "0.22 AU · 岛际",
    periodLabel: "88 岛日",
  },
  {
    id: "jinshu",
    name: "金枢",
    en: "AURUM",
    type: "鎏金枢纽",
    orbit: 0.33,
    size: 7.5,
    speed: 0.34,
    phase: 4.6,
    spin: -0.38,
    glowK: 1.1,
    system: { count: 3, dist: [2.3, 4.2], speed: 0.9, colors: ["245,217,160", "255,246,214", "233,236,255"] },
    color: "245,217,160",
    accent: "255,243,214",
    desc: "银河的金枢。每一圈轨道都是一首未写完的诗，星光是它悬而未落的标点。",
    radiusLabel: "0.33 AU · 岛际",
    periodLabel: "146 岛日",
  },
  {
    id: "canglan",
    name: "沧澜",
    en: "AZURE",
    type: "蔚蓝行星",
    orbit: 0.45,
    size: 9.5,
    speed: 0.24,
    phase: 0.6,
    spin: 0.3,
    glowK: 1.0,
    system: { count: 2, dist: [3.0, 4.5], speed: 0.8, colors: ["233,236,255", "178,194,255"] },
    color: "142,162,255",
    accent: "195,205,255",
    desc: "一颗永不入睡的蓝色星球。它的小月亮是唯一写给夜空的信，每晚按时寄出。",
    radiusLabel: "0.45 AU · 岛际",
    periodLabel: "213 岛日",
    moon: true,
  },
  {
    id: "ziyao",
    name: "紫曜",
    en: "VIOLET",
    type: "星云凝结体",
    orbit: 0.58,
    size: 8.5,
    speed: 0.175,
    phase: 3.4,
    spin: -0.26,
    glowK: 1.15,
    system: { count: 3, dist: [2.2, 3.9], speed: 1.0, colors: ["179,157,255", "130,255,200", "233,236,255"] },
    color: "179,157,255",
    accent: "217,204,255",
    desc: "由紫色星云凝结而成的行星。它的梦比夜更深一层，那里的极光从不落幕。",
    radiusLabel: "0.58 AU · 岛际",
    periodLabel: "306 岛日",
  },
  {
    id: "peihuan",
    name: "环佩",
    en: "ORBITA",
    type: "光环巨行星",
    orbit: 0.71,
    size: 11.5,
    speed: 0.125,
    phase: 5.3,
    spin: 0.34,
    glowK: 1.0,
    system: { count: 3, dist: [2.5, 4.1], speed: 0.85, colors: ["232,217,176", "154,216,207", "233,236,255"] },
    color: "232,217,176",
    accent: "154,216,207",
    desc: "戴着一圈星尘戒指，像银河忘了取下的一件佩饰。光穿过环时，会留下温柔的影子。",
    radiusLabel: "0.71 AU · 岛际",
    periodLabel: "428 岛日",
    ring: true,
  },
  {
    id: "wangshu",
    name: "望舒",
    en: "LUNA",
    type: "银月驭者",
    orbit: 0.84,
    size: 7.5,
    speed: 0.09,
    phase: 1.4,
    spin: 0.14,
    glowK: 0.85,
    system: { count: 2, dist: [2.7, 4.1], speed: 0.7, colors: ["233,236,255", "198,204,222"] },
    color: "223,230,255",
    accent: "245,248,255",
    desc: "月之银驭者。它跑得很慢，负责陪每一个晚归的人走完最后一段路。",
    radiusLabel: "0.84 AU · 岛际",
    periodLabel: "572 岛日",
  },
  {
    id: "xuanming",
    name: "玄冥",
    en: "UMBRA",
    type: "外缘守望者",
    orbit: 0.97,
    size: 5.5,
    speed: 0.062,
    phase: 4.0,
    spin: -0.22,
    glowK: 0.5,
    system: { count: 1, dist: [3.3, 3.3], speed: 0.5, colors: ["160,180,255"] },
    color: "111,134,217",
    accent: "160,180,255",
    desc: "外缘的守望者，银河尽处最后一批星光。用最慢的轨道，守着尚未被命名的黑暗。",
    radiusLabel: "0.97 AU · 岛际",
    periodLabel: "749 岛日",
  },
];

const SPEED_STEPS = [0.25, 0.5, 1, 2, 4];
const TAU = Math.PI * 2;

/** 星宿演化阶段（参考星系发展史：凝聚 → 点火 → 分离 → 成长 → 暮年 → 消散），单位：模拟秒 */
type LifeStage = "condense" | "ignite" | "separate" | "grow" | "age" | "dispersal";
const STAGE_DUR: Record<LifeStage, number> = {
  condense: 30,
  ignite: 8,
  separate: 36,
  grow: 60,
  age: 48,
  dispersal: 18,
};
const STAGE_LABEL: Record<LifeStage, string> = {
  condense: "星云凝聚",
  ignite: "恒星点火",
  separate: "脱离母云",
  grow: "引力吸积",
  age: "红巨暮年",
  dispersal: "星尘归虚",
};

/** 大行星演化阶段：凝形 → 壮年 → 暮年 → 消散，一轮生命周期漫长，名字随生灭流转 */
type PlanetStage = "form" | "mature" | "senescent" | "fade";
const PLANET_STAGE_DUR: Record<PlanetStage, number> = {
  form: 120,
  mature: 600,
  senescent: 180,
  fade: 60,
};
const PLANET_STAGE_LABEL: Record<PlanetStage, string> = {
  form: "凝形",
  mature: "壮年",
  senescent: "暮年",
  fade: "消散",
};
/** 生命条填充配色：随当前寿命阶段变化 */
const PLANET_STAGE_BAR: Record<PlanetStage, string> = {
  form: "from-aurora/80 to-aurora/30",
  mature: "from-gold/80 to-gold/35",
  senescent: "from-[#e0785a]/85 to-[#e0785a]/35",
  fade: "from-white/35 to-white/10",
};
const PLANET_STAGE_ORDER: PlanetStage[] = ["form", "mature", "senescent", "fade"];
/** 一轮完整生命周期的总时长，以及每个阶段在全周期中的起始偏移 */
const PLANET_LIFE_TOTAL = PLANET_STAGE_ORDER.reduce((s, st) => s + PLANET_STAGE_DUR[st], 0);
const PLANET_STAGE_OFFSET = Object.fromEntries(
  PLANET_STAGE_ORDER.map((st, i) => [
    st,
    PLANET_STAGE_ORDER.slice(0, i).reduce((s, prev) => s + PLANET_STAGE_DUR[prev], 0),
  ]),
) as Record<PlanetStage, number>;
/** 当前阶段 + 阶段内已耗时 → 全生命周期进度 0~1 */
const planetLifeProgress = (stage: PlanetStage, stageT: number) =>
  Math.min(1, (PLANET_STAGE_OFFSET[stage] + stageT) / PLANET_LIFE_TOTAL);

/**
 * 名字库：行星每经历一轮「消散 → 重生」，就从库里接过下一个名字，
 * 名字与它的小传一起不断流转、投胎、再来。
 */
const NAME_LIBRARY: { name: string; desc: string }[] = [
  { name: "烛龙", desc: "银河里被点亮的第二束光，是星海边缘一枚不肯熄灭的余烬。它跑得最快，像怕错过某个约定。" },
  { name: "金枢", desc: "银河的金枢。每一圈轨道都是一首未写完的诗，星光是它悬而未落的标点。" },
  { name: "沧澜", desc: "一颗永不入睡的蓝色星球。它的小月亮是唯一写给夜空的信，每晚按时寄出。" },
  { name: "紫曜", desc: "由紫色星云凝结而成的行星。它的梦比夜更深一层，那里的极光从不落幕。" },
  { name: "环佩", desc: "戴着一圈星尘戒指，像银河忘了取下的一件佩饰。光穿过环时，会留下温柔的影子。" },
  { name: "望舒", desc: "月之银驭者。它跑得很慢，负责陪每一个晚归的人走完最后一段路。" },
  { name: "玄冥", desc: "外缘的守望者，银河尽处最后一批星光。用最慢的轨道，守着尚未被命名的黑暗。" },
  { name: "拾光", desc: "在银河的褶皱里拾取光的孩子。它把每一粒星尘都当成别人遗落的梦，小心收好。" },
  { name: "沉星", desc: "一颗沉静的星，不争亮度，只做夜里最稳的坐标，替迷路的微光指认方向。" },
  { name: "浮槎", desc: "乘着一片旧星屑渡河的旅人。它路过之处，轨道上会留下淡淡的水痕。" },
  { name: "栖梧", desc: "引来了星雀栖息的温床。它的表面总覆着一层薄薄的暖光，像傍晚未熄的窗。" },
  { name: "既白", desc: "长夜走到尽头的那一点白。它出现时，最暗的轨道也会泛起鱼肚色。" },
  { name: "望陲", desc: "站在星系边境眺望的人。它把一半的光留给来路，一半的光留给未至的远方。" },
  { name: "折枝", desc: "折下一段星轨当作书签。它记得每一个从身边经过的名字，替银河保管。" },
  { name: "未名", desc: "还没有被命名的星。它不着急，慢慢等一个配得上自己的称呼，等风把它带来。" },
];

const DEFAULT_VIEW = { yaw: 0, tilt: 0.42, zoom: 1 };

type Star = {
  r: number;
  a0: number;
  size: number;
  color: string;
  base: number;
  phase: number;
  tw: number;
  glow: boolean;
};

type Meteor = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number };

/** 确定性伪随机，保证重建时星空布局稳定 */
function rand(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

export default function GalaxyScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lifeLabelRef = useRef<HTMLParagraphElement>(null);
  const viewRef = useRef({ ...DEFAULT_VIEW });
  const hitRef = useRef<{ id: string; x: number; y: number; r: number }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [speedIdx, setSpeedIdx] = useState(2);
  const [paused, setPaused] = useState(false);
  // 各行星当前的演化快照（阶段 / 名字库索引 / 世代 / 生命进度），生灭节点即时同步，进度按节流推送驱动生命条
  const [lifeInfos, setLifeInfos] = useState<
    { stage: PlanetStage; nameIdx: number; gen: number; prog: number }[]
  >(() => PLANETS.map((_, i) => ({ stage: "mature" as PlanetStage, nameIdx: i, gen: 0, prog: planetLifeProgress("mature", 540 - i * 40) })));

  // 重生闪光：某颗行星完成「消散→重生」时递增 key，驱动生命条上的一次扫光
  const [rebirthFlash, setRebirthFlash] = useState<{ idx: number; key: number } | null>(null);

  const selectedRef = useRef<string | null>(null);
  const speedRef = useRef(SPEED_STEPS[2]);
  const pausedRef = useRef(false);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    speedRef.current = SPEED_STEPS[speedIdx];
  }, [speedIdx]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let W = 0;
    let H = 0;
    let unit = 300;
    let sizeScale = 1;
    let sky: HTMLCanvasElement | null = null;
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let nextMeteorAt = 2600;
    type LifeBody = {
      id: number;
      stage: LifeStage;
      stageT: number;
      orbitR: number;
      angle: number;
      angVel: number;
      size: number;
      seed: number;
      birthR: number;
      birthA: number;
      shells: { r: number; v: number; a: number }[];
      nextShellAt: number;
    };
    let lifeBodies: LifeBody[] = [];
    let lifeClock = 0;
    let nextLifeAt = 5;
    let lifeSeq = 1;
    let lastLifeLabel = "";

    // 大行星演化状态：nameIdx 在名字库里随生灭轮转；stageT 错开初始相位，让各行星先后进入暮年
    const planetLives = PLANETS.map((_, i) => ({
      stage: "mature" as PlanetStage,
      stageT: 540 - i * 40,
      nameIdx: i,
      lifeCount: 0,
    }));
    let lastLifeSig = PLANETS.map((_, i) => `mature:${i}`).join("|");
    let lifeUiAcc = 0;
    let flashSeq = 0;
    // 重生特效事件：{ idx: 行星槽位, t0: 发生时刻 }，drawFrame 据此在视图上绽放光环
    let rebirthBursts: { idx: number; t0: number }[] = [];
    let raf = 0;
    let lastT = 0;
    let simT = reduced ? 30 : 0;
    let disposed = false;

    const view = viewRef.current;
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    let camX = 0;
    let camY = 0;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    /** 柔光斑：纹理里最常用的笔触 */
    const softBlob = (
      g: CanvasRenderingContext2D,
      x: number,
      y: number,
      pr: number,
      col: string,
      a: number,
    ) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, pr);
      grad.addColorStop(0, `rgba(${col},${a})`);
      grad.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, pr, 0, TAU);
      g.fill();
    };

    /** 随机游走折线：熔岩裂缝 / 冰裂共用 */
    const walkLine = (
      g: CanvasRenderingContext2D,
      seed: number,
      c: number,
      R: number,
      steps: number,
      stepLen: number,
    ) => {
      let x = c + (rand(seed) - 0.5) * 1.7 * R;
      let y = c + (rand(seed + 1) - 0.5) * 1.7 * R;
      let ang = rand(seed + 2) * TAU;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < steps; s++) {
        ang += (rand(seed + s * 3 + 3) - 0.5) * 1.3;
        x += Math.cos(ang) * stepLen;
        y += Math.sin(ang) * stepLen;
        g.lineTo(x, y);
      }
      g.stroke();
    };

    /** 按每颗行星的性格，预渲染专属自转纹理 */
    let textures = new Map<string, HTMLCanvasElement>();
    const buildTextures = () => {
      textures = new Map();
      for (const p of PLANETS) {
        const S = 256;
        const tex = document.createElement("canvas");
        tex.width = tex.height = S;
        const g = tex.getContext("2d");
        if (!g) continue;
        const c = S / 2;
        const R = S / 2;
        const seed = p.id.charCodeAt(0) * 13 + p.id.length * 7 + p.id.charCodeAt(1);
        const base = (col: string) => {
          g.fillStyle = col;
          g.beginPath();
          g.arc(c, c, R, 0, TAU);
          g.fill();
        };

        g.save();
        g.beginPath();
        g.arc(c, c, R, 0, TAU);
        g.clip();

        switch (p.id) {
          case "zhulong": {
            // 烬核：暗玄武岩壳，裂缝里透着橙光
            base("#170d0b");
            for (let k = 0; k < 22; k++) {
              const a = rand(seed + k * 3) * TAU;
              const rr = Math.sqrt(rand(seed + k * 5)) * R * 0.9;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * (0.15 + rand(seed + k * 7) * 0.3), "110,36,18", 0.16 + rand(seed + k * 11) * 0.12);
            }
            for (let k = 0; k < 5; k++) {
              const a = rand(seed + k * 13 + 1) * TAU;
              const rr = Math.sqrt(rand(seed + k * 17)) * R * 0.7;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * (0.1 + rand(seed + k * 19) * 0.16), "255,120,40", 0.3);
            }
            g.lineCap = "round";
            g.shadowColor = "rgba(255,140,50,0.9)";
            g.shadowBlur = 6;
            g.strokeStyle = "rgba(255,176,84,0.9)";
            g.lineWidth = 1.6;
            for (let k = 0; k < 7; k++) {
              walkLine(g, seed + k * 29, c, R, 7 + Math.floor(rand(seed + k * 31) * 7), R * 0.12);
            }
            g.shadowBlur = 0;
            break;
          }
          case "jinshu": {
            // 鎏金枢纽：打磨金面、拉丝金属纹 + 錾刻轨道环线
            const grad = g.createLinearGradient(0, 0, S, S);
            grad.addColorStop(0, "#7a5a26");
            grad.addColorStop(0.45, "#e6c684");
            grad.addColorStop(1, "#a8813d");
            g.fillStyle = grad;
            g.fillRect(0, 0, S, S);
            for (let k = 0; k < 46; k++) {
              const y = rand(seed + k * 3) * S;
              g.fillStyle = k % 2 === 0 ? "rgba(255,240,200,0.07)" : "rgba(70,45,12,0.08)";
              g.fillRect(0, y, S, 1 + rand(seed + k * 5) * 1.6);
            }
            g.strokeStyle = "rgba(88,58,18,0.5)";
            g.lineWidth = 1;
            for (let k = 0; k < 4; k++) {
              g.beginPath();
              g.arc(c - R * 0.5, c + R * 0.4, R * (0.45 + k * 0.42), 0, TAU);
              g.stroke();
            }
            for (let k = 0; k < 4; k++) {
              const a = rand(seed + k * 7 + 2) * TAU;
              const rr = Math.sqrt(rand(seed + k * 11)) * R * 0.8;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * 0.12, "255,246,214", 0.5);
            }
            break;
          }
          case "canglan": {
            // 蔚蓝行星：深海底色 + 双螺旋云臂 + 浅海斑块
            const grad = g.createRadialGradient(c, c, R * 0.2, c, c, R);
            grad.addColorStop(0, "rgb(24,62,132)");
            grad.addColorStop(1, "rgb(9,24,66)");
            g.fillStyle = grad;
            g.fillRect(0, 0, S, S);
            for (let k = 0; k < 6; k++) {
              const a = rand(seed + k * 3) * TAU;
              const rr = Math.sqrt(rand(seed + k * 5)) * R * 0.85;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * (0.14 + rand(seed + k * 7) * 0.2), "64,150,225", 0.22);
            }
            for (let arm = 0; arm < 2; arm++) {
              for (let t = 0; t < 26; t++) {
                const ang = t * 0.36 + arm * Math.PI;
                const rr = R * 0.1 + t * R * 0.032;
                softBlob(g, c + Math.cos(ang) * rr, c + Math.sin(ang) * rr * 0.92, R * 0.11, "240,246,255", 0.15 * (1 - t / 30));
              }
            }
            softBlob(g, c, c - R * 0.86, R * 0.3, "235,242,255", 0.5);
            softBlob(g, c, c + R * 0.88, R * 0.26, "235,242,255", 0.4);
            break;
          }
          case "ziyao": {
            // 星云凝结体：紫色雾体，内部星云丝缕 + 极冠极光带
            base("rgb(92,66,168)");
            for (let k = 0; k < 12; k++) {
              const a = rand(seed + k * 3) * TAU;
              const rr = Math.sqrt(rand(seed + k * 5)) * R * 0.9;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * (0.12 + rand(seed + k * 7) * 0.24), k % 2 === 0 ? "214,120,255" : "96,140,255", 0.16);
            }
            g.globalCompositeOperation = "lighter";
            g.lineCap = "round";
            g.shadowColor = "rgba(110,255,190,0.8)";
            g.shadowBlur = 8;
            g.strokeStyle = "rgba(130,255,200,0.35)";
            for (let k = 0; k < 3; k++) {
              g.lineWidth = 5 + rand(seed + k * 11) * 6;
              const y0 = c - R * (0.55 + k * 0.16);
              g.beginPath();
              g.moveTo(c - R, y0);
              g.quadraticCurveTo(c, y0 - R * 0.22 * (rand(seed + k * 13) > 0.5 ? 1 : -1), c + R, y0);
              g.stroke();
            }
            g.shadowBlur = 0;
            g.globalCompositeOperation = "source-over";
            break;
          }
          case "peihuan": {
            // 环佩：沙金软带 + 一只淡青风暴眼
            base("rgb(196,176,132)");
            for (let k = 0; k < 8; k++) {
              const y = c - R + ((k + 0.5) / 8) * 2 * R;
              g.fillStyle = `rgba(${k % 2 === 0 ? "232,217,176" : "120,98,60"},${0.12 + rand(seed + k * 3) * 0.1})`;
              g.beginPath();
              g.ellipse(c, y, R * 1.1, R * (0.08 + rand(seed + k * 5) * 0.1), 0, 0, TAU);
              g.fill();
            }
            softBlob(g, c + R * 0.3, c + R * 0.22, R * 0.3, "154,216,207", 0.5);
            softBlob(g, c + R * 0.3, c + R * 0.22, R * 0.12, "20,60,58", 0.35);
            break;
          }
          case "wangshu": {
            // 望舒：亮银月面，月海 + 环形山 + 溅射纹
            base("rgb(198,204,222)");
            for (let k = 0; k < 5; k++) {
              const a = rand(seed + k * 3) * TAU;
              const rr = Math.sqrt(rand(seed + k * 5)) * R * 0.7;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * (0.25 + rand(seed + k * 7) * 0.25), "96,102,128", 0.28);
            }
            for (let k = 0; k < 16; k++) {
              const a = rand(seed + k * 11 + 2) * TAU;
              const rr = Math.sqrt(rand(seed + k * 13)) * R * 0.9;
              const x = c + Math.cos(a) * rr;
              const y = c + Math.sin(a) * rr;
              const pr = R * (0.05 + rand(seed + k * 17) * 0.1);
              g.fillStyle = "rgba(70,76,100,0.3)";
              g.beginPath();
              g.arc(x, y, pr, 0, TAU);
              g.fill();
              g.strokeStyle = "rgba(240,244,255,0.5)";
              g.lineWidth = 1.2;
              g.beginPath();
              g.arc(x - pr * 0.16, y - pr * 0.16, pr * 0.85, Math.PI * 0.85, Math.PI * 1.95);
              g.stroke();
              if (rand(seed + k * 19) > 0.6) {
                g.strokeStyle = "rgba(240,244,255,0.22)";
                g.lineWidth = 0.8;
                for (let r2 = 0; r2 < 7; r2++) {
                  const ra = (r2 / 7) * TAU + rand(seed + k);
                  g.beginPath();
                  g.moveTo(x + Math.cos(ra) * pr * 1.2, y + Math.sin(ra) * pr * 1.2);
                  g.lineTo(x + Math.cos(ra) * pr * (1.9 + rand(seed + r2) * 0.8), y + Math.sin(ra) * pr * (1.9 + rand(seed + r2 + 1) * 0.8));
                  g.stroke();
                }
              }
            }
            break;
          }
          case "xuanming": {
            // 玄冥：近黑冰壳，霜光 + 细冰裂
            base("rgb(9,13,28)");
            for (let k = 0; k < 10; k++) {
              const a = rand(seed + k * 3) * TAU;
              const rr = Math.sqrt(rand(seed + k * 5)) * R * 0.9;
              softBlob(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, R * (0.16 + rand(seed + k * 7) * 0.26), "96,124,190", 0.07);
            }
            g.lineCap = "round";
            g.strokeStyle = "rgba(168,198,255,0.28)";
            g.lineWidth = 0.9;
            for (let k = 0; k < 6; k++) {
              walkLine(g, seed + k * 23, c, R, 6 + Math.floor(rand(seed + k * 27) * 6), R * 0.14);
            }
            break;
          }
        }
        g.restore();
        textures.set(p.id, tex);
      }
    };

    const buildStars = () => {
      const count = clamp(Math.round((W * H) / 6000), 140, 380);
      const maxR = Math.hypot(W, H) * 0.55;
      stars = Array.from({ length: count }, (_, i) => {
        const v = rand(i * 7 + 3);
        return {
          r: (0.05 + Math.pow(rand(i * 3 + 1), 0.72) * 0.99) * maxR,
          a0: rand(i * 5 + 2) * TAU,
          size: 0.35 + Math.pow(rand(i * 11 + 4), 1.5) * 1.0,
          color:
            v < 0.78
              ? "222,229,255"
              : v < 0.92
                ? "178,194,255"
                : v < 0.97
                  ? "245,217,160"
                  : "179,157,255",
          base: 0.16 + rand(i * 13 + 5) * 0.34,
          phase: rand(i * 17 + 6) * TAU,
          tw: 0.5 + rand(i * 19 + 7) * 1.2,
          glow: rand(i * 23 + 8) > 0.95,
        };
      });
    };

    /** 深空背景：深邃蓝黑渐变，只作衬托，不与行星争视觉 */
    const buildSky = () => {
      sky = document.createElement("canvas");
      sky.width = Math.max(1, Math.floor(W * dpr));
      sky.height = Math.max(1, Math.floor(H * dpr));
      const g = sky.getContext("2d");
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const base = g.createLinearGradient(0, 0, 0, H);
      base.addColorStop(0, "#05070f");
      base.addColorStop(0.55, "#04060d");
      base.addColorStop(1, "#020309");
      g.fillStyle = base;
      g.fillRect(0, 0, W, H);

      // 中心一抹极淡的深蓝，破除死黑又不抢戏
      const cx = W / 2;
      const cy = H * 0.46;
      const wash = g.createRadialGradient(cx, cy, 0, cx, cy, unit * 1.1);
      wash.addColorStop(0, "rgba(22,32,62,0.2)");
      wash.addColorStop(0.6, "rgba(12,18,40,0.08)");
      wash.addColorStop(1, "rgba(8,11,26,0)");
      g.fillStyle = wash;
      g.fillRect(0, 0, W, H);
    };

    const resize = () => {
      W = Math.max(1, wrap.clientWidth);
      H = Math.max(1, wrap.clientHeight);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      unit = Math.min(W * 0.47, H * 0.78) / 0.97;
      sizeScale = clamp(unit / 470, 0.6, 1.1);
      buildStars();
      buildSky();
      if (reduced) {
        drawFrame(0, 0);
      }
    };

    /** 静态星空：深邃蓝黑底色上星点原位轻闪，不拖尾、不流转 */
    const drawStars = (t: number) => {
      const cx = W / 2 + par.x * 10;
      const cy = H * 0.46 + par.y * 7;
      for (const s of stars) {
        const x = cx + Math.cos(s.a0) * s.r;
        const y = cy + Math.sin(s.a0) * s.r * 0.94;
        const tw = reduced ? s.base : s.base * (0.72 + 0.28 * Math.sin((t / 1000) * s.tw + s.phase));
        ctx.fillStyle = `rgba(${s.color},${tw})`;
        if (s.size < 0.9) {
          // 亚像素星点用矩形绘制，星场加密后保持帧率
          ctx.fillRect(x - s.size, y - s.size, s.size * 2, s.size * 2);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, s.size, 0, TAU);
          ctx.fill();
        }
        if (s.glow) {
          const gr = ctx.createRadialGradient(x, y, 0, x, y, 6);
          gr.addColorStop(0, `rgba(${s.color},${tw * 0.5})`);
          gr.addColorStop(1, `rgba(${s.color},0)`);
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, TAU);
          ctx.fill();
        }
      }
    };

    /** 中心恒星：光晕 + 星芒 + 白金核心 */
    const drawCore = (cx: number, cy: number, t: number) => {
      const pulse = reduced ? 1 : 1 + Math.sin(t / 900) * 0.05;
      const glowR = unit * 0.42 * view.zoom;
      let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      g.addColorStop(0, "rgba(245,217,160,0.28)");
      g.addColorStop(0.4, "rgba(245,217,160,0.08)");
      g.addColorStop(1, "rgba(245,217,160,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, TAU);
      ctx.fill();

      // 星芒
      const flare = 62 * sizeScale * view.zoom * pulse;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const [dx, dy, len] of [
        [1, 0, flare],
        [0, 1, flare * 0.72],
        [0.7, 0.7, flare * 0.36],
      ] as const) {
        const grad = ctx.createLinearGradient(cx - dx * len, cy - dy * len, cx + dx * len, cy + dy * len);
        grad.addColorStop(0, "rgba(233,236,255,0)");
        grad.addColorStop(0.5, "rgba(255,243,214,0.5)");
        grad.addColorStop(1, "rgba(233,236,255,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx - dx * len, cy - dy * len);
        ctx.lineTo(cx + dx * len, cy + dy * len);
        ctx.stroke();
      }
      ctx.restore();

      // 核心
      const coreR = 14 * sizeScale * view.zoom * pulse;
      g = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.55, "rgba(255,238,196,0.95)");
      g.addColorStop(1, "rgba(245,217,160,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, TAU);
      ctx.fill();
    };

    type DrawnPlanet = {
      p: PlanetSpec;
      x: number;
      y: number;
      r: number;
      depth: number;
      /** 当前演化阶段与阶段内进度 0–1 */
      stage: PlanetStage;
      sp: number;
      /** 整体不透明度（凝形渐显、消散渐隐） */
      alpha: number;
      /** 暮年红化程度 0–1 */
      redShift: number;
      /** 行星槽位索引，用于取演化状态与名字 */
      lifeIdx: number;
    };

    const drawPlanetBody = (d: DrawnPlanet, cx: number, cy: number) => {
      const { p, x, y, r, depth } = d;
      const dim = depth < 0 ? 0.82 : 1;
      ctx.save();
      ctx.globalAlpha = d.alpha;

      // 外发光（收紧半径，避免与邻近行星的光晕交叠）
      let g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
      g.addColorStop(0, `rgba(${p.color},${0.26 * dim * (p.glowK ?? 1)})`);
      g.addColorStop(1, `rgba(${p.color},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, TAU);
      ctx.fill();

      const lx = cx - x;
      const ly = cy - y;
      const len = Math.hypot(lx, ly) || 1;
      const ux = lx / len;
      const uy = ly / len;

      // 球面：预渲染纹理随自转滚动（正方形纹理在圆形裁剪内旋转始终覆盖整球）
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.clip();
      const tex = textures.get(p.id);
      if (tex) {
        ctx.translate(x, y);
        ctx.rotate(simT * p.spin + p.phase);
        ctx.drawImage(tex, -r, -r, r * 2, r * 2);
      } else {
        ctx.fillStyle = `rgb(${p.color})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // 向光面提亮（光源朝向银心）
      g = ctx.createRadialGradient(x + ux * r * 0.5, y + uy * r * 0.5, r * 0.1, x, y, r * 1.02);
      g.addColorStop(0, `rgba(255,252,244,${0.18 * dim})`);
      g.addColorStop(0.55, "rgba(255,252,244,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();

      // 晨昏线：背光面压暗
      const lg = ctx.createLinearGradient(x + ux * r, y + uy * r, x - ux * r, y - uy * r);
      lg.addColorStop(0, "rgba(4,5,13,0)");
      lg.addColorStop(0.55, "rgba(4,5,13,0.06)");
      lg.addColorStop(1, `rgba(4,5,13,${0.62 * dim})`);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();

      // 向光侧边缘光：大气被恒星照亮的弧
      const ang = Math.atan2(uy, ux);
      ctx.strokeStyle = `rgba(${p.accent},${0.45 * dim})`;
      ctx.lineWidth = Math.max(0.8, r * 0.1);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.96, ang - 1.05, ang + 1.05);
      ctx.stroke();

      // 暮年红化：膨胀的星体向赤橙沉去
      if (d.redShift > 0) {
        const rg = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
        rg.addColorStop(0, `rgba(255,150,96,${d.redShift * 0.42})`);
        rg.addColorStop(1, `rgba(220,90,60,${d.redShift * 0.5})`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawRingHalf = (d: DrawnPlanet, front: boolean) => {
      const { p, x, y, r } = d;
      const rx = r * 2.05;
      const ry = Math.max(rx * (view.tilt * 0.9 + 0.1), r * 0.3);
      const start = front ? 0 : Math.PI;
      const end = front ? Math.PI : TAU;
      const strokes = [
        // 内环带
        { k: 0.8, w: r * 0.32, c: p.accent, a: 0.28 },
        { k: 0.93, w: r * 0.14, c: "233,236,255", a: 0.2 },
        // 1.0–1.08 留作暗缝（卡西尼缝），环带因此有呼吸感
        { k: 1.2, w: r * 0.38, c: p.color, a: 0.38 },
        { k: 1.33, w: r * 0.12, c: "233,236,255", a: 0.15 },
      ];
      for (const s of strokes) {
        ctx.strokeStyle = `rgba(${s.c},${s.a})`;
        ctx.lineWidth = s.w;
        ctx.beginPath();
        ctx.ellipse(x, y, rx * s.k, ry * s.k, 0, start, end);
        ctx.stroke();
      }
    };

    const drawMoon = (d: DrawnPlanet) => {
      const { x, y, r } = d;
      const mth = simT * 1.5 + 1.2;
      const mx = x + Math.cos(mth) * r * 2.6;
      const my = y + Math.sin(mth) * r * 2.6 * Math.max(view.tilt, 0.3) * 0.72;
      const behind = Math.sin(mth) < 0;
      const a = behind ? 0.45 : 0.9;
      ctx.fillStyle = `rgba(233,236,255,${a})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.7 * sizeScale * view.zoom + 0.6, 0, TAU);
      ctx.fill();
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, 6);
      g.addColorStop(0, `rgba(195,205,255,${0.5 * a})`);
      g.addColorStop(1, "rgba(195,205,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, 6, 0, TAU);
      ctx.fill();
      return behind;
    };

    /** 星宿系：淡轨道环 + 环绕卫星，缩放深入后展开 */
    const drawSystem = (d: DrawnPlanet, alpha: number, behind: boolean) => {
      const sats = systems.get(d.p.id);
      if (!sats || alpha <= 0.01) return;
      const { x, y, r } = d;
      const tf = Math.max(view.tilt, 0.25) * 0.9;
      if (behind) {
        ctx.strokeStyle = `rgba(233,236,255,${0.08 * alpha})`;
        ctx.lineWidth = 1;
        for (const s of sats) {
          ctx.beginPath();
          ctx.ellipse(x, y, r * s.dist, r * s.dist * tf, 0, 0, TAU);
          ctx.stroke();
        }
      }
      for (const s of sats) {
        const a = simT * s.speed + s.phase;
        const isBehind = Math.sin(a) < 0;
        if (isBehind !== behind) continue;
        const sx = x + Math.cos(a) * r * s.dist;
        const sy = y + Math.sin(a) * r * s.dist * tf;
        const sa = alpha * (isBehind ? 0.4 : 1);
        const sr = Math.max(1.1, s.size * sizeScale * Math.sqrt(view.zoom));
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 4.5);
        g.addColorStop(0, `rgba(${s.color},${0.55 * sa})`);
        g.addColorStop(1, `rgba(${s.color},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 4.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(${s.color},${0.95 * sa})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, TAU);
        ctx.fill();
      }
    };

    /** 行星身后的轨道光弧（已移除：背景只保留深邃蓝黑，不再拖尾） */

    const drawSelection = (d: DrawnPlanet, t: number) => {
      const { x, y, r } = d;
      ctx.save();
      ctx.strokeStyle = "rgba(245,217,160,0.85)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = reduced ? 0 : -(t / 60) % 10;
      ctx.beginPath();
      ctx.arc(x, y, r + 8, 0, TAU);
      ctx.stroke();
      ctx.restore();
    };

    const drawMeteors = (dt: number, t: number) => {
      if (!reduced && t > nextMeteorAt) {
        nextMeteorAt = t + 4200 + Math.random() * 6800;
        const sp = (5 + Math.random() * 4) * dpr;
        meteors.push({
          x: Math.random() * W * 0.8 + W * 0.1,
          y: Math.random() * H * 0.32,
          vx: -sp,
          vy: sp * (0.5 + Math.random() * 0.3),
          life: 0,
          maxLife: 56 + Math.random() * 28,
        });
      }
      meteors = meteors.filter((m) => m.life < m.maxLife);
      for (const m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;
        const fade = Math.sin((m.life / m.maxLife) * Math.PI);
        const tx = m.x - m.vx * 14;
        const ty = m.y - m.vy * 14;
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(233,236,255,${0.85 * fade})`);
        grad.addColorStop(1, "rgba(233,236,255,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      void dt;
    };

    // —— 星宿孕育：星云凝聚 → 点火 → 脱离母云 → 吸积成长 → 红巨暮年 → 星尘归虚 ——

    const lerpRgb = (a: string, b: string, t: number) => {
      const pa = a.split(",").map(Number);
      const pb = b.split(",").map(Number);
      return pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",");
    };

    const drawLifeBody = (
      g: CanvasRenderingContext2D,
      x: number,
      y: number,
      pr: number,
      col: string,
      alpha: number,
    ) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, pr * 3.2);
      grad.addColorStop(0, `rgba(${col},${0.5 * alpha})`);
      grad.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, pr * 3.2, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(${col},${alpha})`;
      g.beginPath();
      g.arc(x, y, pr, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(255,255,255,${0.75 * alpha})`;
      g.beginPath();
      g.arc(x, y, pr * 0.45, 0, TAU);
      g.fill();
    };

    // —— 大行星演化：凝形 → 壮年 → 暮年 → 消散 → 重生（名字随生灭流转） ——

    /** 凝形：星子旋入、核心渐亮的原行星团 */
    const drawProtoPlanet = (d: DrawnPlanet, t: number) => {
      const { p, x, y, r } = d; // r 已含 sizeMul（由小长大）
      const sp = d.sp;
      // 向内旋聚的星尘
      for (let k = 0; k < 4; k++) {
        const dir = k % 2 === 0 ? 1 : -1;
        const a = p.phase * 3 + k * 1.9 + (reduced ? 0 : t * 0.0006) * dir;
        const rr = r * (2.6 - sp * 1.4) * (0.7 + rand(d.lifeIdx * 7 + k) * 0.5);
        softBlob(
          ctx,
          x + Math.cos(a) * rr,
          y + Math.sin(a) * rr * 0.8,
          r * 0.7 + 2,
          k % 2 === 0 ? p.color : p.accent,
          (0.1 + sp * 0.1) * d.alpha,
        );
      }
      // 原行星核：发光核心由暗渐明
      softBlob(ctx, x, y, r * 2.2, p.accent, 0.3 * d.alpha);
      drawLifeBody(ctx, x, y, r, p.color, d.alpha);
    };

    /** 暮年：抛射出的壳层如行星状星云般向外散去 */
    const drawSenescentShells = (d: DrawnPlanet) => {
      const tf = Math.max(view.tilt, 0.3);
      for (let k = 0; k < 2; k++) {
        const ph = (d.sp + k * 0.5) % 1;
        const rr = d.r * (1.6 + ph * 3.2);
        const a = (1 - ph) * 0.3 * d.alpha;
        if (a <= 0.01) continue;
        ctx.strokeStyle = `rgba(255,150,100,${a})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, rr, rr * tf, 0, 0, TAU);
        ctx.stroke();
      }
    };

    /** 消散：最后一圈星尘环散入黑暗 */
    const drawFadeRing = (d: DrawnPlanet) => {
      const tf = Math.max(view.tilt, 0.3);
      const rr = d.r * (1.5 + d.sp * 3.5);
      const a = (1 - d.sp) * 0.35;
      if (a <= 0.01) return;
      ctx.strokeStyle = `rgba(${d.p.color},${a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, rr, rr * tf, 0, 0, TAU);
      ctx.stroke();
    };

    /** 行星之名：随生灭在名字库里轮转，悬于星体之下 */
    const drawLabel = (d: DrawnPlanet) => {
      const life = planetLives[d.lifeIdx];
      const nm = NAME_LIBRARY[life.nameIdx % NAME_LIBRARY.length].name;
      const isSel = selectedRef.current === d.p.id;
      const a = d.alpha * (isSel ? 0.95 : 0.42);
      if (a <= 0.02) return;
      const fs = Math.max(9, Math.round(10 * Math.min(sizeScale * Math.sqrt(view.zoom), 1.5)));
      ctx.font = `500 ${fs}px ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = isSel ? `rgba(245,217,160,${a})` : `rgba(${d.p.accent},${a})`;
      ctx.fillText(nm, d.x, d.y + d.r + 6);
    };

    /** 大行星演化推进：阶段到时则进入下一程，消散尽头接过名字库里下一个名字 */
    const updateLifePlanets = (sdt: number, rdt: number) => {
      for (let li = 0; li < planetLives.length; li++) {
        const life = planetLives[li];
        life.stageT += sdt;
        const dur = PLANET_STAGE_DUR[life.stage];
        if (life.stageT >= dur) {
          const idx = PLANET_STAGE_ORDER.indexOf(life.stage);
          if (idx === PLANET_STAGE_ORDER.length - 1) {
            // 消散殆尽 → 重生：从名字库接过下一个名字，回到凝形
            life.stage = "form";
            life.stageT = 0;
            life.nameIdx += 1;
            life.lifeCount += 1;
            // 重生瞬间：视图绽放特效 + 生命条扫光
            rebirthBursts.push({ idx: li, t0: simT });
            flashSeq += 1;
            setRebirthFlash({ idx: li, key: flashSeq });
          } else {
            life.stage = PLANET_STAGE_ORDER[idx + 1];
            life.stageT = 0;
          }
        }
      }
      // 清理过期的重生特效事件
      if (rebirthBursts.length) rebirthBursts = rebirthBursts.filter((b) => simT - b.t0 < 3);
      // 同步到 UI：生灭节点变化即时同步；平时按 ~8Hz 节流推送进度，驱动生命条
      lifeUiAcc += rdt;
      const sig = planetLives.map((l) => `${l.stage}:${l.nameIdx}`).join("|");
      if (sig !== lastLifeSig || lifeUiAcc >= 0.12) {
        lastLifeSig = sig;
        lifeUiAcc = 0;
        setLifeInfos(
          planetLives.map((l) => ({
            stage: l.stage,
            nameIdx: l.nameIdx,
            gen: l.lifeCount,
            prog: planetLifeProgress(l.stage, l.stageT),
          })),
        );
      }
    };

    const spawnLife = () => {
      lifeSeq += 1;
      const orbitR = 0.4 + rand(lifeSeq * 7 + 2) * 0.6;
      const angle = rand(lifeSeq * 11 + 3) * TAU;
      lifeBodies.push({
        id: lifeSeq,
        stage: "condense",
        stageT: 0,
        orbitR,
        angle,
        angVel: 0.05 + rand(lifeSeq * 13 + 4) * 0.06,
        size: 0,
        seed: lifeSeq * 17 + 5,
        birthR: orbitR,
        birthA: angle,
        shells: [],
        nextShellAt: 0,
      });
    };

    const updateLife = (sdt: number) => {
      lifeClock += sdt;
      if (lifeBodies.length < 2 && lifeClock > nextLifeAt) {
        spawnLife();
        nextLifeAt = lifeClock + 38 + rand(lifeSeq * 19) * 22;
      }
      const order: LifeStage[] = ["condense", "ignite", "separate", "grow", "age", "dispersal"];
      const finished: LifeBody[] = [];
      for (const b of lifeBodies) {
        b.stageT += sdt;
        b.angle += b.angVel * sdt * (b.stage === "condense" ? 0.3 : 1);
        const dur = STAGE_DUR[b.stage];
        const p = clamp(b.stageT / dur, 0, 1);

        switch (b.stage) {
          case "condense":
            b.size = p * 0.15;
            break;
          case "ignite":
            b.size = 0.15 + p * 0.1;
            break;
          case "separate":
            // 脱离母云：缓慢向外漂移
            b.orbitR += 0.022 * sdt;
            b.size = 0.25;
            break;
          case "grow":
            // 吸积成长：体积渐大，颜色由蓝白转暖
            b.orbitR += 0.008 * sdt;
            b.size = 0.25 + (p * p * (3 - 2 * p)) * 0.75;
            break;
          case "age": {
            // 红巨暮年：脉动，抛射外壳（行星状星云）
            b.size = 1 + p * 0.35;
            if (b.stageT > b.nextShellAt && b.shells.length < 2) {
              b.shells.push({ r: 0, v: 0.55 + rand(b.seed + b.shells.length * 3) * 0.35, a: 0.45 });
              b.nextShellAt = b.stageT + 6;
            }
            break;
          }
          case "dispersal":
            b.size = Math.max(0, 1.35 * (1 - p));
            break;
        }

        for (const s of b.shells) {
          s.r += s.v * sdt * 0.09;
          s.a *= Math.max(0, 1 - 0.3 * sdt);
        }
        b.shells = b.shells.filter((s) => s.a > 0.02);

        if (b.stageT >= dur) {
          const idx = order.indexOf(b.stage);
          if (idx === order.length - 1) {
            finished.push(b);
          } else {
            b.stage = order[idx + 1];
            b.stageT = 0;
          }
        }
      }
      if (finished.length > 0) {
        lifeBodies = lifeBodies.filter((b) => !finished.includes(b));
      }
    };

    const drawLife = (t: number, cx: number, cy: number, tilt: number, zoom: number) => {
      const tf = Math.max(tilt, 0.3);
      const zsqrt = Math.sqrt(zoom);
      for (const b of lifeBodies) {
        const R = b.orbitR * unit * zoom;
        const x = cx + Math.cos(b.angle) * R;
        const y = cy + Math.sin(b.angle) * R * tilt;
        const p = clamp(b.stageT / STAGE_DUR[b.stage], 0, 1);
        const bodyPx = (1.6 + b.size * 5.2) * sizeScale * Math.pow(zoom, 0.7);

        switch (b.stage) {
          case "condense": {
            // 星云凝聚：气尘向内旋聚，核心渐亮
            const spread = (1 - p) * 26 * sizeScale * zsqrt;
            for (let k = 0; k < 5; k++) {
              const a = b.seed + k * 2.4 + t * 0.0004 * (k % 2 === 0 ? 1 : -1);
              const rr = spread * (0.5 + rand(b.seed + k) * 0.5);
              softBlob(
                ctx,
                x + Math.cos(a) * rr,
                y + Math.sin(a) * rr * 0.6,
                (7 + rand(b.seed + k + 4) * 8) * sizeScale * zsqrt,
                k % 2 === 0 ? "179,157,255" : "96,130,255",
                0.05 + p * 0.1,
              );
            }
            softBlob(ctx, x, y, (3 + p * 5) * sizeScale * zsqrt, "233,236,255", p * 0.5);
            break;
          }
          case "ignite": {
            // 点火：白光乍现，激波环向外扩散
            const flash = Math.pow(1 - p, 2);
            softBlob(ctx, x, y, bodyPx * (2 + p * 3), "255,250,240", 0.7 * flash + 0.25);
            ctx.strokeStyle = `rgba(233,236,255,${0.5 * (1 - p)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(x, y, bodyPx * (1 + p * 4), bodyPx * (1 + p * 4) * tf, 0, 0, TAU);
            ctx.stroke();
            break;
          }
          case "separate": {
            // 脱离母云：诞生地的星云残絮慢慢散去
            const wr = b.birthR * unit * zoom;
            const wx = cx + Math.cos(b.birthA) * wr;
            const wy = cy + Math.sin(b.birthA) * wr * tilt;
            for (let k = 0; k < 4; k++) {
              softBlob(
                ctx,
                wx + (rand(b.seed + k * 3) - 0.5) * 18 * sizeScale,
                wy + (rand(b.seed + k * 5) - 0.5) * 12 * sizeScale,
                (6 + rand(b.seed + k * 7) * 7) * sizeScale * zsqrt,
                "179,157,255",
                0.1 * (1 - p),
              );
            }
            drawLifeBody(ctx, x, y, bodyPx, "186,205,255", 0.9);
            break;
          }
          case "grow": {
            // 吸积成长：体积渐大，过半后凝聚出第一颗卫星
            const col = lerpRgb("186,205,255", "245,217,160", p * 0.6);
            drawLifeBody(ctx, x, y, bodyPx, col, 0.95);
            if (p > 0.55) {
              const satA = (p - 0.55) / 0.45;
              const sa = t * 0.0012 + b.seed;
              const sx = x + Math.cos(sa) * bodyPx * 2.6;
              const sy = y + Math.sin(sa) * bodyPx * 2.6 * tf;
              softBlob(ctx, sx, sy, 4 * sizeScale * zsqrt, "233,236,255", 0.5 * satA);
              ctx.fillStyle = `rgba(233,236,255,${0.9 * satA})`;
              ctx.beginPath();
              ctx.arc(sx, sy, 1.3 * sizeScale * zsqrt + 0.4, 0, TAU);
              ctx.fill();
            }
            break;
          }
          case "age": {
            // 红巨暮年：色转赤橙、呼吸脉动，抛射出的壳层渐渐散去
            const pulse = 1 + Math.sin(t * 0.003 + b.seed) * 0.09;
            const col = lerpRgb("245,217,160", "255,138,92", p);
            drawLifeBody(ctx, x, y, bodyPx * pulse, col, 0.95 - p * 0.2);
            for (const s of b.shells) {
              const rr = bodyPx * (2 + s.r * 5);
              ctx.strokeStyle = `rgba(255,170,120,${s.a})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.ellipse(x, y, rr, rr * tf, 0, 0, TAU);
              ctx.stroke();
            }
            break;
          }
          case "dispersal": {
            // 星尘归虚：最后一圈光环散尽，归于黑暗
            const flash = Math.pow(1 - p, 1.6);
            softBlob(ctx, x, y, bodyPx * (1 + p * 2) * 2, "255,220,190", 0.5 * flash);
            const rr = bodyPx * (2 + p * 5);
            ctx.strokeStyle = `rgba(233,236,255,${0.4 * (1 - p)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(x, y, rr, rr * tf, 0, 0, TAU);
            ctx.stroke();
            break;
          }
        }
      }
    };

    const drawFrame = (t: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (sky) ctx.drawImage(sky, par.x * 7, par.y * 5, W, H);
      drawStars(t);

      const cx0 = W / 2 + par.x * 12;
      const cy0 = H * 0.46 + par.y * 9;
      const tilt = view.tilt;
      const zoom = view.zoom;

      // 行星位置（含视角偏航）与演化形态
      const drawn: DrawnPlanet[] = PLANETS.map((p, i) => {
        const life = planetLives[i];
        const sp = clamp(life.stageT / PLANET_STAGE_DUR[life.stage], 0, 1);
        let sizeMul = 1;
        let alpha = 1;
        let redShift = 0;
        if (life.stage === "form") {
          // 凝形：由小长大，渐渐显形
          sizeMul = 0.25 + sp * 0.7;
          alpha = 0.35 + sp * 0.65;
        } else if (life.stage === "senescent") {
          // 暮年：膨胀、脉动、红化
          sizeMul = 1 + sp * 0.4 + (reduced ? 0 : Math.sin(simT * 1.6 + i * 2) * 0.05);
          redShift = sp;
        } else if (life.stage === "fade") {
          // 消散：收缩、隐入黑暗
          sizeMul = 1 - sp * 0.45;
          alpha = 1 - sp;
        }
        const th = p.phase + simT * p.speed + view.yaw;
        const R = unit * p.orbit * zoom;
        const x = cx0 + Math.cos(th) * R;
        const y = cy0 + Math.sin(th) * R * tilt;
        const depth = Math.sin(th);
        const r = p.size * sizeScale * zoom * (1 + depth * 0.16) * sizeMul;
        return { p, x, y, r, depth, stage: life.stage, sp, alpha, redShift, lifeIdx: i };
      });

      // 聚焦相机：缩放到一定程度，视角平滑锁定被选中的行星
      const fk = clamp((zoom - 1.9) / 1.1, 0, 1);
      const focus = fk > 0 ? drawn.find((d) => d.p.id === selectedRef.current) : undefined;
      const ease = reduced ? 1 : 0.07;
      camX += ((focus ? (focus.x - cx0) * fk : 0) - camX) * ease;
      camY += ((focus ? (focus.y - cy0) * fk : 0) - camY) * ease;
      const cx = cx0 - camX;
      const cy = cy0 - camY;
      for (const d of drawn) {
        d.x -= camX;
        d.y -= camY;
      }

      // 星宿系展开度：zoom 1.9 开始浮现，2.8 完全展开
      const sysAlpha = clamp((zoom - 1.9) / 0.9, 0, 1);

      hitRef.current = drawn.map((d) => ({ id: d.p.id, x: d.x, y: d.y, r: Math.max(d.r, 12) }));

      // 轨道线
      ctx.strokeStyle = "rgba(233,236,255,0.06)";
      ctx.lineWidth = 1;
      for (const p of PLANETS) {
        const R = unit * p.orbit * zoom;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R, R * tilt, 0, 0, TAU);
        ctx.stroke();
      }

      // 深度排序：银心背后的行星先画
      const back = drawn.filter((d) => d.depth < 0).sort((a, b) => a.depth - b.depth);
      const front = drawn.filter((d) => d.depth >= 0).sort((a, b) => a.depth - b.depth);

      const drawOne = (d: DrawnPlanet) => {
        // 凝形：原行星团，尚无光环与星宿系
        if (d.stage === "form") {
          drawProtoPlanet(d, t);
          drawLabel(d);
          if (selectedRef.current === d.p.id) drawSelection(d, t);
          return;
        }
        const hasSatellites = d.stage === "mature" || d.stage === "senescent";
        if (d.p.ring && hasSatellites) drawRingHalf(d, false);
        if (hasSatellites) drawSystem(d, sysAlpha, true);
        // 卫星在行星背面时先画、被球体遮住；转到正面时后画
        const moonBehind = d.p.moon && hasSatellites ? Math.sin(simT * 1.5 + 1.2) < 0 : false;
        if (d.p.moon && moonBehind) drawMoon(d);
        drawPlanetBody(d, cx, cy);
        if (d.p.moon && !moonBehind) drawMoon(d);
        if (hasSatellites) drawSystem(d, sysAlpha, false);
        if (d.p.ring && hasSatellites) drawRingHalf(d, true);
        if (d.stage === "senescent") drawSenescentShells(d);
        if (d.stage === "fade") drawFadeRing(d);
        drawLabel(d);
        if (selectedRef.current === d.p.id) drawSelection(d, t);
      };

      for (const d of back) drawOne(d);
      drawCore(cx, cy, t);
      drawLife(t, cx, cy, tilt, zoom);
      for (const d of front) drawOne(d);

      // 重生特效：新生行星在旧躯壳处绽放中心闪光、扩张冲击环与飘散星屑
      for (const b of rebirthBursts) {
        const age = simT - b.t0;
        if (age < 0 || age > 2.6) continue;
        const d = drawn[b.idx];
        if (!d) continue;
        const k = age / 2.6;
        // 中心闪光：快速亮起又熄灭
        if (age < 0.7) {
          const fa = 1 - age / 0.7;
          const fr = Math.max(6, d.r * (1.4 + age * 2.2));
          const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, fr);
          g.addColorStop(0, `rgba(250,236,200,${0.9 * fa})`);
          g.addColorStop(0.45, `rgba(240,205,150,${0.42 * fa})`);
          g.addColorStop(1, "rgba(240,205,150,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(d.x, d.y, fr, 0, TAU);
          ctx.fill();
        }
        // 两道扩张冲击环
        for (let ring = 0; ring < 2; ring++) {
          const ra = (1 - k) * (ring === 0 ? 0.75 : 0.4);
          const rr = d.r * 0.5 + k * (d.r * 3.2 + ring * 16 + 10);
          ctx.strokeStyle = `rgba(245,217,160,${ra})`;
          ctx.lineWidth = Math.max(0.4, (ring === 0 ? 1.6 : 1) * (1 - k * 0.7));
          ctx.beginPath();
          ctx.ellipse(d.x, d.y, rr, rr * 0.92, 0, 0, TAU);
          ctx.stroke();
        }
        // 星屑火花：向四周缓缓飘散
        for (let s = 0; s < 12; s++) {
          const a = rand(b.idx * 31 + s * 7) * TAU;
          const sp = 0.5 + rand(b.idx * 17 + s * 13) * 0.9;
          const dist = k * (d.r * 2 + 26) * sp;
          const sx = d.x + Math.cos(a) * dist;
          const sy = d.y + Math.sin(a) * dist * 0.9;
          ctx.fillStyle = `rgba(250,230,180,${(1 - k) * 0.8})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.4, 1.4 * (1 - k)), 0, TAU);
          ctx.fill();
        }
      }

      drawMeteors(dt, t);
    };

    const tick = (t: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0);
      lastT = t;
      if (!pausedRef.current) {
        simT += dt * speedRef.current;
        updateLife(dt * speedRef.current);
        updateLifePlanets(dt * speedRef.current, dt);
      }
      par.x += (par.tx - par.x) * 0.06;
      par.y += (par.ty - par.y) * 0.06;
      const adv = lifeBodies[lifeBodies.length - 1];
      const label = adv ? `星宿孕育 · ${STAGE_LABEL[adv.stage]}` : "星尘酝酿中 · 等待下一次凝聚";
      if (label !== lastLifeLabel) {
        lastLifeLabel = label;
        if (lifeLabelRef.current) lifeLabelRef.current.textContent = label;
      }
      drawFrame(t, dt);
      raf = requestAnimationFrame(tick);
    };

    // —— 交互 ——
    const hitTest = (x: number, y: number) => {
      const hits = hitRef.current;
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (Math.hypot(x - h.x, y - h.y) <= h.r + 8) return h.id;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 6) moved = true;
        view.yaw += dx * 0.004;
        view.tilt = clamp(view.tilt + dy * 0.0022, 0.16, 0.8);
        if (reduced) drawFrame(performance.now(), 0);
        return;
      }
      par.tx = (x / W - 0.5) * 2;
      par.ty = (y / H - 0.5) * 2;
      canvas.style.cursor = hitTest(x, y) ? "pointer" : "grab";
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
      // 位移很小视为点按：选中/取消选中行星；拖拽后抬手不触发选择
      if (moved) return;
      const rect = canvas.getBoundingClientRect();
      setSelected(hitTest(e.clientX - rect.left, e.clientY - rect.top));
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      view.zoom = clamp(view.zoom * (1 - e.deltaY * 0.0011), 0.6, 7);
      if (reduced) drawFrame(performance.now(), 0);
    };

    // 星宿系卫星：确定性布局，随缩放展开
    type Sat = { dist: number; size: number; speed: number; phase: number; color: string };
    const systems = new Map<string, Sat[]>();
    for (const p of PLANETS) {
      if (!p.system) continue;
      const cfg = p.system;
      const seed = p.id.charCodeAt(0) * 31 + p.id.length * 7;
      systems.set(
        p.id,
        Array.from({ length: cfg.count }, (_, k) => ({
          dist:
            cfg.dist[0] + ((cfg.dist[1] - cfg.dist[0]) * (k + 0.7)) / cfg.count + (rand(seed + k * 3) - 0.5) * 0.3,
          size: 1.3 + rand(seed + k * 5) * 1.3,
          speed: cfg.speed * (0.75 + rand(seed + k * 7) * 0.5),
          phase: rand(seed + k * 11) * TAU,
          color: cfg.colors[k % cfg.colors.length],
        })),
      );
    }

    buildTextures();
    resize();
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", resize);

    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const sel = PLANETS.find((p) => p.id === selected) ?? null;
  const selIdx = selected ? PLANETS.findIndex((p) => p.id === selected) : -1;
  const selLife = selIdx >= 0 ? lifeInfos[selIdx] : null;
  // 当前名字与传说取自名字库：行星每轮重生都会接过新的名字
  const selName = selLife ? NAME_LIBRARY[selLife.nameIdx % NAME_LIBRARY.length] : null;

  const stepSpeed = (dir: 1 | -1) => {
    setSpeedIdx((i) => clamp(i + dir, 0, SPEED_STEPS.length - 1));
  };

  return (
    <div ref={wrapRef} className="relative h-[100svh] w-full overflow-hidden bg-void">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none select-none"
        aria-label="银河漫游：七颗行星沿轨道公转与自转，各自经历凝形、壮年、暮年与消散的演化，名字随生灭在星空中流转，放大可展开每颗行星的星宿系"
      />

      {/* 标题区 */}
      <div className="pointer-events-none absolute left-4 top-20 sm:left-6 sm:top-24">
        <Link
          href="/lab"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/10 bg-void/40 px-3 py-1.5 text-xs text-moon backdrop-blur-md transition hover:border-aurora/30 hover:text-star"
        >
          ← 灵感实验室
        </Link>
        <h1 className="font-display mt-3 text-2xl font-black tracking-[0.14em] text-star sm:text-3xl">
          银河漫游
        </h1>
        <p className="eyebrow mt-1.5 text-[10px]">GALACTIC DRIFT · LIVE</p>
        <p ref={lifeLabelRef} className="mt-2 text-[10px] tracking-[0.22em] text-moon/45">
          星尘酝酿中 · 等待下一次凝聚
        </p>
      </div>

      {/* 操作提示 */}
      <p className="pointer-events-none absolute inset-x-0 bottom-5 hidden text-center text-[11px] tracking-wide text-moon/55 sm:block">
        拖拽改变视角 · 滚轮缩放展开星宿系 · 行星会老去、消散、带着新名字重生 · 点击行星读它此刻的故事
      </p>
      <p className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-[11px] tracking-wide text-moon/55 sm:hidden">
        单指拖拽 · 点按行星
      </p>

      {/* 速度 / 暂停控制 */}
      <div className="absolute bottom-10 left-4 flex items-center gap-1.5 sm:left-6">
        <button
          type="button"
          aria-label="重置视角"
          title="重置视角"
          onClick={() => {
            viewRef.current.yaw = DEFAULT_VIEW.yaw;
            viewRef.current.tilt = DEFAULT_VIEW.tilt;
            viewRef.current.zoom = DEFAULT_VIEW.zoom;
            setSelected(null);
          }}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-sm text-moon backdrop-blur-md transition hover:border-aurora/30 hover:bg-aurora/10 hover:text-star"
        >
          ⟳
        </button>
        <div className="glass-airy flex items-center gap-0.5 rounded-full px-1.5 py-1">
          <button
            type="button"
            aria-label="减速"
            onClick={() => stepSpeed(-1)}
            className="grid h-7 w-7 place-items-center rounded-full text-sm text-moon transition hover:bg-white/10 hover:text-star"
          >
            −
          </button>
          <span className="w-11 text-center text-xs tabular-nums text-moon">
            {SPEED_STEPS[speedIdx]}×
          </span>
          <button
            type="button"
            aria-label="加速"
            onClick={() => stepSpeed(1)}
            className="grid h-7 w-7 place-items-center rounded-full text-sm text-moon transition hover:bg-white/10 hover:text-star"
          >
            ＋
          </button>
        </div>
        <button
          type="button"
          aria-label={paused ? "继续旋转" : "暂停旋转"}
          title={paused ? "继续旋转" : "暂停旋转"}
          onClick={() => setPaused((v) => !v)}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-xs text-moon backdrop-blur-md transition hover:border-aurora/30 hover:bg-aurora/10 hover:text-star"
        >
          {paused ? "▶" : "⏸"}
        </button>
      </div>

      {/* 行星档案 */}
      <AnimatePresence>
        {sel && (
          <motion.aside
            key={sel.id}
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 26 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass absolute right-4 top-24 w-72 max-w-[calc(100vw-2rem)] rounded-3xl p-5 sm:right-6 sm:top-28"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{
                    background: `rgb(${sel.color})`,
                    boxShadow: `0 0 14px 2px rgba(${sel.color},0.65)`,
                  }}
                />
                <div>
                  <p className="font-display text-xl font-black tracking-[0.1em] text-star">
                    {selName ? selName.name : sel.name}
                  </p>
                  <p className="mt-0.5 text-[10px] tracking-[0.3em] text-moon/60">{sel.en}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="关闭行星档案"
                onClick={() => setSelected(null)}
                className="grid h-7 w-7 place-items-center rounded-full text-moon transition hover:bg-white/10 hover:text-star"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip border-aurora/25 bg-aurora/10 text-aurora">{sel.type}</span>
              <span className="chip border-gold/20 bg-gold/8 text-gold/85">周期 {sel.periodLabel}</span>
              {selLife && (
                <>
                  <span className="chip border-white/15 bg-white/5 text-moon/80">
                    {PLANET_STAGE_LABEL[selLife.stage]}
                  </span>
                  <span className="chip border-white/15 bg-white/5 text-moon/70">第 {selLife.gen + 1} 世</span>
                </>
              )}
            </div>

            {/* 生命条：整轮生命周期一笔走完，条内标注当下寿命阶段 */}
            {selLife && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] tracking-[0.25em] text-moon/50">
                  <span>生命历程</span>
                  <span className="tabular-nums text-moon/40">{Math.round(selLife.prog * 100)}%</span>
                </div>
                <div className="relative mt-1.5 h-6 overflow-hidden rounded-full border border-white/10 bg-white/5">
                  <div
                    aria-hidden
                    className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r transition-[width] duration-500 ease-linear ${PLANET_STAGE_BAR[selLife.stage]}`}
                    style={{ width: `${Math.max(4, selLife.prog * 100)}%` }}
                  />
                  {/* 寿命阶段分界刻度 */}
                  {[12.5, 75, 93.75].map((left) => (
                    <span
                      key={left}
                      aria-hidden
                      className="absolute inset-y-0 w-px bg-white/15"
                      style={{ left: `${left}%` }}
                    />
                  ))}
                  {/* 条内标注当下寿命阶段 */}
                  <span className="absolute inset-0 grid place-items-center text-[10px] font-semibold tracking-[0.3em] text-star [text-shadow:0_1px_6px_rgba(0,0,0,0.9)]">
                    {PLANET_STAGE_LABEL[selLife.stage]}
                  </span>
                  {/* 重生扫光：该行星完成「消散→重生」时，一道光掠过生命条 */}
                  {rebirthFlash && rebirthFlash.idx === selIdx && (
                    <span key={rebirthFlash.key} aria-hidden className="lifebar-glimmer" />
                  )}
                </div>
              </div>
            )}

            <p className="mt-4 text-sm leading-7 text-moon/90">{selName ? selName.desc : sel.desc}</p>

            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-moon/55">
              <span>轨道半径 {sel.radiusLabel}</span>
              <span aria-hidden className="text-gold/70">✦</span>
            </div>
            <p className="mt-2 text-[10px] text-moon/40">点击星空空白处合上档案</p>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}