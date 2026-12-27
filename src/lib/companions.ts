import {
  getDay,
  getMeta,
  isAutoDone,
  WEEKLY_CHECKS,
  type PlannerStore,
} from './planner';

export type CompanionCategory = 'animal' | 'horse' | 'princess';
export type CompanionRarity = 'common' | 'rare' | 'legendary';

export type CompanionId =
  | 'cat'
  | 'rabbit'
  | 'frog'
  | 'dog'
  | 'ghost'
  | 'jellyfish'
  | 'dragon'
  | 'cloud_pony'
  | 'star_unicorn'
  | 'sky_pegasus'
  | 'moon_steed'
  | 'rainbow_alicorn'
  | 'star_princess'
  | 'moon_princess';

export interface CompanionSpec {
  id: CompanionId;
  category: CompanionCategory;
  price: number;
  rarity: CompanionRarity;
  accent: string;
}

export interface ShopState {
  spent: number;
  owned: CompanionId[];
  active?: CompanionId;
}

export const POINTS_PER_COMPLETION = 10;

export const COMPANIONS: CompanionSpec[] = [
  // Normal cute pastel animals (10 to 500 points)
  {id: 'cat', category: 'animal', price: 10, rarity: 'common', accent: '#ffd9e6'},
  {id: 'rabbit', category: 'animal', price: 60, rarity: 'common', accent: '#ffe6f0'},
  {id: 'frog', category: 'animal', price: 120, rarity: 'common', accent: '#d8f3dc'},
  {id: 'dog', category: 'animal', price: 200, rarity: 'common', accent: '#f5e1cc'},
  {id: 'ghost', category: 'animal', price: 300, rarity: 'common', accent: '#e6e8ff'},
  {id: 'jellyfish', category: 'animal', price: 400, rarity: 'common', accent: '#d6f4ff'},
  {id: 'dragon', category: 'animal', price: 500, rarity: 'common', accent: '#d7f4e8'},

  // Original fantasy horses (600 to 4000 points)
  {id: 'cloud_pony', category: 'horse', price: 600, rarity: 'rare', accent: '#eaf3ff'},
  {id: 'star_unicorn', category: 'horse', price: 1200, rarity: 'rare', accent: '#f3e6ff'},
  {id: 'sky_pegasus', category: 'horse', price: 2000, rarity: 'rare', accent: '#d9f2ff'},
  {id: 'moon_steed', category: 'horse', price: 3000, rarity: 'rare', accent: '#e2dcfa'},
  {id: 'rainbow_alicorn', category: 'horse', price: 4000, rarity: 'rare', accent: '#ffe8f5'},

  // Original legendary rare princesses (5000 & 6000 points)
  {id: 'star_princess', category: 'princess', price: 5000, rarity: 'legendary', accent: '#ffd6e9'},
  {id: 'moon_princess', category: 'princess', price: 6000, rarity: 'legendary', accent: '#e5ddff'},
];

export const COMPANION_MAP = new Map<CompanionId, CompanionSpec>(
  COMPANIONS.map((c) => [c.id, c]),
);

export const VALID_COMPANION_IDS = new Set<string>(COMPANIONS.map((c) => c.id));

export function isValidCompanionId(id: unknown): id is CompanionId {
  return typeof id === 'string' && VALID_COMPANION_IDS.has(id);
}

export function getCompanionById(id: string | undefined): CompanionSpec | undefined {
  if (!id || !isValidCompanionId(id)) return undefined;
  return COMPANION_MAP.get(id);
}

export function sanitizeShopState(raw: unknown): ShopState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {spent: 0, owned: []};
  }
  const obj = raw as Record<string, unknown>;
  const spentRaw =
    typeof obj.spent === 'number' && Number.isFinite(obj.spent) ? obj.spent : 0;
  const spent = Math.max(0, Math.min(1000000, Math.round(spentRaw)));

  const ownedSet = new Set<CompanionId>();
  if (Array.isArray(obj.owned)) {
    for (const item of obj.owned.slice(0, 30)) {
      if (isValidCompanionId(item)) ownedSet.add(item);
    }
  }
  const owned = Array.from(ownedSet);
  const active =
    isValidCompanionId(obj.active) && ownedSet.has(obj.active)
      ? obj.active
      : undefined;

  return active ? {spent, owned, active} : {spent, owned};
}

const EXCLUDED_WEEKLY_KEYS = new Set<string>(WEEKLY_CHECKS);
const DAY_RECORD_PREFIX = 'd-';
const DAY_KEY_REGEX = /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

/**
 * Compute lifetime shop points across ALL saved days (never resets monthly,
 * completely separate from getMonthlyPoints).
 * - Each completed unique habit or non-empty task grants 10 points.
 * - Unchecking removes it from the day's Set, decreasing total by 10.
 * - Never double-counts the same habit or task even if toggled repeatedly.
 */
export function computeShopEarnedPoints(data: PlannerStore): number {
  const meta = getMeta(data);
  const activeHabits = meta.habits;
  let totalCompleted = 0;

  for (const storeKey of Object.keys(data)) {
    if (!storeKey.startsWith(DAY_RECORD_PREFIX)) continue;
    const dayKey = storeKey.slice(DAY_RECORD_PREFIX.length);
    if (!DAY_KEY_REGEX.test(dayKey)) continue;
    const raw = data[storeKey];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;

    const d = getDay(data, dayKey);
    const counted = new Set<string>();

    // 1. Current habits (uses auto-done rules + custom targets)
    for (const h of activeHabits) {
      if (isAutoDone(h, d, meta.habitConfigs)) {
        counted.add(`h:${h}`);
      }
    }

    // 2. Previously completed custom habits saved in d.done (preserves past points if deleted)
    if (d.done && typeof d.done === 'object') {
      for (const [k, v] of Object.entries(d.done)) {
        if (!v) continue;
        if (
          k.startsWith('d:') ||
          k.startsWith('x:') ||
          EXCLUDED_WEEKLY_KEYS.has(k)
        ) {
          continue;
        }
        counted.add(`h:${k}`);
      }
    }

    // 3. Completed non-empty daily tasks (unique by index per day)
    if (Array.isArray(d.tasks)) {
      d.tasks.forEach((tk, idx) => {
        if (tk?.ok && typeof tk.t === 'string' && tk.t.trim().length > 0) {
          counted.add(`t:${idx}`);
        }
      });
    }

    totalCompleted += counted.size;
  }

  return totalCompleted * POINTS_PER_COMPLETION;
}

export function getShopBalance(data: PlannerStore): {
  earned: number;
  spent: number;
  balance: number;
} {
  const earned = computeShopEarnedPoints(data);
  const shop = sanitizeShopState(data.meta?.shop);
  const spent = shop.spent;
  return {
    earned,
    spent,
    balance: Math.max(0, earned - spent),
  };
}
