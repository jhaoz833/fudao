// 星海垂钓：鱼类图鉴、概率、成长与本地收藏。
// 收藏按 GitHub 账号隔离；未登录时使用 guest 槽位，登录后首次读取会继承 guest 数据。

export type FishRarity = "common" | "rare" | "legendary";

export type Fish = {
  id: string;
  name: string;
  en: string;
  rarity: FishRarity;
  weight: number;
  desc: string;
  color: string;
  accent: string;
};

export type FishingCollection = {
  version: 1;
  caught: Record<string, number>;
  stardust: number;
  rodLevel: number;
  total: number;
  lastCatchDate: string;
  meteorCatch: boolean;
};

export type CatchResult = {
  next: FishingCollection;
  isNew: boolean;
  stardust: number;
  dailyBonus: number;
};

export const FISH: Fish[] = [
  {
    id: "star-sprat",
    name: "星屑小鱼",
    en: "Star Sprat",
    rarity: "common",
    weight: 52,
    desc: "成群游过舷边，像一把撒进海里的盐。",
    color: "#cfd8ff",
    accent: "#8ea2ff",
  },
  {
    id: "moon-slip",
    name: "月光滑鱼",
    en: "Moon Slip",
    rarity: "common",
    weight: 30,
    desc: "只在月光落在水面时出现，手一碰就滑走。",
    color: "#9fb6ff",
    accent: "#e9ecff",
  },
  {
    id: "wish-koi",
    name: "许愿锦鲤",
    en: "Wish Koi",
    rarity: "rare",
    weight: 9,
    desc: "把愿望说给它听，它会替你带到星海深处。",
    color: "#f5d9a0",
    accent: "#ffb86b",
  },
  {
    id: "meteor-ray",
    name: "流星鳐",
    en: "Meteor Ray",
    rarity: "rare",
    weight: 3,
    desc: "流星雨夜的访客，翅膀上还带着没烧完的光。",
    color: "#b39dff",
    accent: "#8ea2ff",
  },
  {
    id: "lantern-fish",
    name: "深海灯笼",
    en: "Lantern Fish",
    rarity: "rare",
    weight: 5,
    desc: "提着一盏小灯，在夜里为迷路的岛照明。",
    color: "#7fe3d4",
    accent: "#b6fff2",
  },
  {
    id: "island-whale",
    name: "岛心鲸",
    en: "Island Whale",
    rarity: "legendary",
    weight: 1,
    desc: "传说每座浮岛的心脏，都是一条沉睡的鲸。",
    color: "#6f8dff",
    accent: "#f5d9a0",
  },
];

export const RARITY_LABEL: Record<FishRarity, string> = {
  common: "常见",
  rare: "稀有",
  legendary: "传说",
};

const KEY = "fudao-fishing";

export function emptyCollection(): FishingCollection {
  return {
    version: 1,
    caught: {},
    stardust: 0,
    rodLevel: 1,
    total: 0,
    lastCatchDate: "",
    meteorCatch: false,
  };
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function scope(login?: string | null): string {
  return login?.trim().toLowerCase() || "guest";
}

function storageKey(login?: string | null): string {
  return `${KEY}:${scope(login)}`;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function normalize(raw: unknown): FishingCollection {
  const source = (raw && typeof raw === "object" ? raw : {}) as Partial<FishingCollection>;
  const caught: Record<string, number> = {};
  if (source.caught && typeof source.caught === "object") {
    for (const fish of FISH) {
      const count = source.caught[fish.id];
      if (typeof count === "number" && count > 0) {
        caught[fish.id] = Math.min(1_000_000, Math.round(count));
      }
    }
  }
  return {
    version: 1,
    caught,
    stardust: clampInt(source.stardust, 0, 1_000_000_000, 0),
    rodLevel: clampInt(source.rodLevel, 1, 3, 1),
    total: clampInt(source.total, 0, 1_000_000_000, 0),
    lastCatchDate: typeof source.lastCatchDate === "string" ? source.lastCatchDate.slice(0, 10) : "",
    meteorCatch: Boolean(source.meteorCatch),
  };
}

export function loadFishingCollection(login?: string | null): FishingCollection {
  try {
    // 登录后第一次读取时继承 guest 收藏，避免换账号后一切归零
    if (login) {
      const account = localStorage.getItem(storageKey(login));
      const guest = localStorage.getItem(storageKey(null));
      if (!account && guest) localStorage.setItem(storageKey(login), guest);
    }
    const raw = localStorage.getItem(storageKey(login));
    if (!raw) return emptyCollection();
    return normalize(JSON.parse(raw));
  } catch {
    return emptyCollection();
  }
}

export function saveFishingCollection(login: string | null | undefined, collection: FishingCollection) {
  try {
    localStorage.setItem(storageKey(login), JSON.stringify(normalize(collection)));
  } catch {
    // 隐私模式或存储写满时静默失败，本次游戏仍可继续
  }
}

export function uniqueCount(collection: FishingCollection): number {
  return FISH.filter((fish) => (collection.caught[fish.id] ?? 0) > 0).length;
}

export function stardustFor(fish: Fish): number {
  if (fish.rarity === "legendary") return 14;
  if (fish.rarity === "rare") return 6;
  return 3;
}

export function rodUpgradeCost(level: number): number | null {
  if (level <= 1) return 20;
  if (level === 2) return 60;
  return null;
}

export function zoneWidth(rodLevel: number): number {
  return 0.28 + (Math.min(3, Math.max(1, rodLevel)) - 1) * 0.05;
}

export function markerSpeed(hits: number): number {
  return 0.55 + hits * 0.14;
}

export function pickFish(opts: {
  rodLevel: number;
  night: boolean;
  meteor: boolean;
  music: boolean;
}): Fish {
  const weighted = FISH.map((fish) => {
    let weight = fish.weight;
    if (fish.rarity !== "common") {
      weight *= 1 + (Math.min(3, Math.max(1, opts.rodLevel)) - 1) * 0.18;
    }
    if (fish.id === "meteor-ray" && opts.meteor) weight *= 6;
    if (fish.id === "lantern-fish" && opts.night) weight *= 3;
    if (opts.music && fish.rarity !== "common") weight *= 1.2;
    return { fish, weight };
  });

  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.fish;
  }
  return FISH[0];
}

export function applyCatch(
  collection: FishingCollection,
  fish: Fish,
  opts: { today: string; meteor: boolean }
): CatchResult {
  const isNew = (collection.caught[fish.id] ?? 0) === 0;
  const dailyBonus = collection.lastCatchDate === opts.today ? 0 : 10;
  const earned = stardustFor(fish) + dailyBonus;

  const next: FishingCollection = {
    ...collection,
    caught: {
      ...collection.caught,
      [fish.id]: (collection.caught[fish.id] ?? 0) + 1,
    },
    stardust: collection.stardust + earned,
    total: collection.total + 1,
    lastCatchDate: opts.today,
    meteorCatch: collection.meteorCatch || opts.meteor,
  };

  return { next, isNew, stardust: earned, dailyBonus };
}

export function upgradeRod(collection: FishingCollection): FishingCollection | null {
  const cost = rodUpgradeCost(collection.rodLevel);
  if (cost === null || collection.stardust < cost) return null;
  return {
    ...collection,
    stardust: collection.stardust - cost,
    rodLevel: collection.rodLevel + 1,
  };
}

export type Achievement = {
  id: string;
  name: string;
  desc: string;
  test: (collection: FishingCollection) => boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-catch",
    name: "第一竿",
    desc: "钓上第一条星鱼",
    test: (c) => c.total >= 1,
  },
  {
    id: "small-codex",
    name: "小小图鉴",
    desc: "集齐 3 种星鱼",
    test: (c) => uniqueCount(c) >= 3,
  },
  {
    id: "island-whale",
    name: "鲸落之星",
    desc: "钓起岛心鲸",
    test: (c) => (c.caught["island-whale"] ?? 0) > 0,
  },
  {
    id: "meteor-catch",
    name: "流星作饵",
    desc: "在流星雨夜收获一条鱼",
    test: (c) => c.meteorCatch,
  },
];
