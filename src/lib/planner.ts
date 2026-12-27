import type {ShopState} from './companions';
import type {UserPreferences} from './i18n';

export type TxKind = 'مصروف' | 'دخل' | 'ادخار';

export interface TxItem {
  k: TxKind | string;
  n: number;
  note?: string;
}

export interface TaskItem {
  t: string;
  ok?: boolean;
}

export interface TimeLogItem {
  label: string;
  minutes: number;
}

export interface HabitConfig {
  name: string;
  icon: string;
  target?: number;
  unit?: string;
}

export interface DayData {
  water: number;
  walk: boolean;
  steps?: number;
  sleep: number;
  study: number;
  gym?: boolean;
  gymm?: number;
  done: Record<string, boolean>;
  habitProgress?: Record<string, number>;
  tasks: TaskItem[];
  tx: TxItem[];
  mood: string;
  journal: string;
  plan: string;
  win?: string;
  meals?: Record<string, string>;
  timeLogs?: TimeLogItem[];
  bal?: number;
  focusMinutes?: number;
  [key: string]: unknown;
}

export type GoalEntry = [string, number];

export interface PlannerMeta {
  habits: string[];
  habitConfigs?: Record<string, HabitConfig>;
  goals: GoalEntry[];
  saveGoal: number;
  studyGoal: number;
  supps?: string[];
  preferences?: UserPreferences;
  shop?: ShopState;
  [key: string]: unknown;
}

export type PlannerStore = {
  meta?: PlannerMeta;
  [key: string]: PlannerMeta | DayData | unknown;
};

export const STORAGE_KEY = 'p27';

export const DEF: PlannerMeta = {
  habits: ['ماء', 'المشي', 'ساعات النوم'],
  goals: [
    ['أجيب درجات مرتفعة في دراستي', 0],
    ['استقرار مالي', 0],
    ['أكون أكثر صحة', 0],
    ['ثقة أكبر في نفسي', 0],
  ],
  saveGoal: 0,
  studyGoal: 3,
};

export const DIGIT_PATTERNS = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111',
  '111100111101111',
  '111001001001001',
  '111101111101111',
  '111101111001111',
];

export const REWARDS: Array<[string, number]> = [
  ['اشتري شي بسيط احبه', 200],
  ['هدية صغيرة لنفسي', 1000],
  ['يوم دلال', 1500],
  ['هدية كبيرة لنفسي', 2000],
];

export type MoodKey =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'anxious'
  | 'scared'
  | 'embarrassed'
  | 'bored'
  | 'annoyed';

export const MOOD_KEYS: MoodKey[] = [
  'happy',
  'sad',
  'angry',
  'anxious',
  'scared',
  'embarrassed',
  'bored',
  'annoyed',
];

const MOOD_KEY_SET = new Set<string>(MOOD_KEYS);

const LEGACY_MOOD_MAP: Record<string, MoodKey> = {
  '😍': 'happy',
  '😊': 'happy',
  '😐': 'bored',
  '😔': 'sad',
  '😤': 'angry',
};

export function normalizeMoodKey(raw: string | undefined): MoodKey | '' {
  if (!raw) return '';
  if (MOOD_KEY_SET.has(raw)) return raw as MoodKey;
  return LEGACY_MOOD_MAP[raw] ?? '';
}

export const MOODS = MOOD_KEYS;
export const MEALS = ['الفطور', 'الغداء', 'العشاء', 'سناك'];
export const SELF_CARE = ['أخذت وقت لنفسي', 'قلت لنفسي كلام حلو'];
export const WEEKLY_CHECKS = [
  'راجعت دروسي',
  'خططت للأسبوع الجاي',
  'راجعت مصروفاتي',
  'تابعت أهدافي',
];

export const TABS = [
  'اليوم',
  'صحتي',
  'ديني',
  'وقتي',
  'فلوسي',
  'يومياتي',
  'أهدافي',
  'المكافآت',
  'المراجعة',
];

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;

export const at = (k: string) => new Date(`${k}T12:00`);

export const shift = (k: string, n: number) => {
  const d = at(k);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const num = (s: string | number) =>
  parseFloat(
    String(s)
      .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
      .replace(/[٫,]/g, '.'),
  ) || 0;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function safeMerge<T extends Record<string, unknown>>(
  base: T,
  raw: Record<string, unknown>,
): T {
  const out = {...base};
  for (const key of Object.keys(raw)) {
    if (!FORBIDDEN_KEYS.has(key)) {
      (out as Record<string, unknown>)[key] = raw[key];
    }
  }
  return out;
}

export function getMeta(data: PlannerStore): PlannerMeta {
  const raw =
    data.meta && typeof data.meta === 'object' && !Array.isArray(data.meta)
      ? (data.meta as Record<string, unknown>)
      : {};
  const defaults: PlannerMeta = JSON.parse(JSON.stringify(DEF));
  const merged = safeMerge(defaults, raw);
  merged.habits = Array.isArray(merged.habits)
    ? merged.habits.filter((h) => h !== 'المذاكرة')
    : [...DEF.habits];
  return merged;
}

export function getDay(data: PlannerStore, k: string): DayData {
  const candidate = data[`d-${k}`];
  const raw =
    candidate && typeof candidate === 'object' && !Array.isArray(candidate)
      ? (candidate as Record<string, unknown>)
      : {};
  const base: DayData = {
    water: 0,
    walk: false,
    sleep: 0,
    study: 0,
    done: {},
    tasks: [{t: ''}, {t: ''}, {t: ''}],
    tx: [],
    mood: '',
    journal: '',
    plan: '',
  };
  return safeMerge(base, raw);
}

export const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export const habitLabel = (h: string) =>
  h === 'المذاكرة' ? 'مذاكرة / تصميم' : h;

export const getDefaultHabitConfig = (h: string): HabitConfig => {
  if (h === 'ماء') return {name: h, icon: 'droplets', target: 8, unit: 'أكواب'};
  if (h === 'المشي') return {name: h, icon: 'footprints', target: 6000, unit: 'خطوة'};
  if (h === 'ساعات النوم') return {name: h, icon: 'moon', target: 7, unit: 'ساعات'};
  return {name: h, icon: 'sparkles'};
};

export const getHabitConfig = (
  h: string,
  habitConfigs?: Record<string, HabitConfig>,
): HabitConfig => {
  const base = getDefaultHabitConfig(h);
  const custom = habitConfigs?.[h];
  if (!custom) return base;
  return {
    name: custom.name?.trim() || base.name,
    icon: custom.icon || base.icon,
    target:
      typeof custom.target === 'number' && Number.isFinite(custom.target) && custom.target > 0
        ? custom.target
        : undefined,
    unit: custom.unit?.trim() || undefined,
  };
};

export const isAutoDone = (
  h: string,
  d: DayData,
  habitConfigs?: Record<string, HabitConfig>,
) => {
  const cfg = habitConfigs?.[h];
  const hasTarget =
    typeof cfg?.target === 'number' && Number.isFinite(cfg.target) && cfg.target > 0;

  if (h === 'ماء') {
    const goal = hasTarget ? (cfg!.target as number) : 8;
    return (d.water || 0) >= goal;
  }
  if (h === 'المشي') {
    if (hasTarget) {
      const goal = cfg!.target as number;
      if ((d.steps || 0) > 0) return (d.steps || 0) >= goal;
      return !!d.walk;
    }
    return !!d.walk;
  }
  if (h === 'ساعات النوم') {
    const goal = hasTarget ? (cfg!.target as number) : 7;
    return (d.sleep || 0) >= goal;
  }
  if (h === 'المذاكرة') {
    return d.study > 0 || !!d.done?.[h];
  }
  if (hasTarget) {
    return (d.habitProgress?.[h] || 0) >= (cfg!.target as number) || !!d.done?.[h];
  }
  return !!d.done?.[h];
};

export function dayPct(data: PlannerStore, k: string): number {
  const d = getDay(data, k);
  const meta = getMeta(data);
  const h = meta.habits;
  return h.length
    ? Math.round((h.filter((x) => isAutoDone(x, d, meta.habitConfigs)).length / h.length) * 100)
    : 0;
}

export function getStreak(data: PlannerStore, day: string, h: string): number {
  const meta = getMeta(data);
  let k = day;
  let n = 0;
  if (!isAutoDone(h, getDay(data, k), meta.habitConfigs)) k = shift(k, -1);
  while (isAutoDone(h, getDay(data, k), meta.habitConfigs) && n < 400) {
    n++;
    k = shift(k, -1);
  }
  return n;
}

export function getMonthlyPoints(data: PlannerStore): number {
  const monthPrefix = `d-${iso(new Date()).slice(0, 7)}`;
  const meta = getMeta(data);
  const habits = meta.habits;
  return Object.keys(data)
    .filter((k) => k.startsWith(monthPrefix))
    .reduce((sum, key) => {
      const k = key.slice(2);
      const d = getDay(data, k);
      const completedHabits = habits.filter((h) => isAutoDone(h, d, meta.habitConfigs)).length;
      const completedTasks = (d.tasks || []).filter((t) => t.ok && t.t).length;
      const fullDayBonus = dayPct(data, k) === 100 ? 20 : 0;
      const gymBonus = d.gym ? 10 : 0;
      return sum + completedHabits * 10 + completedTasks * 5 + fullDayBonus + gymBonus;
    }, 0);
}

export function getRange(day: string, month = false): string[] {
  const keys: string[] = [];
  if (month) {
    const d = at(day);
    const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= n; i++) {
      keys.push(day.slice(0, 8) + String(i).padStart(2, '0'));
    }
  } else {
    const s = shift(day, -at(day).getDay());
    for (let i = 0; i < 7; i++) {
      keys.push(shift(s, i));
    }
  }
  return keys;
}

export function applyTellText(
  d: DayData,
  text: string,
): {next: DayData; walked: boolean} {
  const next = clone(d);
  const has = (r: RegExp) => {
    const m = text.match(r);
    return !!m && !/(ما|لم|مو)\s+$/.test(text.slice(0, m.index));
  };
  const walk = has(/مشيت|تمشيت/);
  if (walk) next.walk = true;
  if (has(/شربت (مويه|موية|ماء|مويا|مويتي)/)) next.water = (next.water || 0) + 1;
  if (has(/ذاكرت|درست/)) {
    next.done = next.done || {};
    next.done['المذاكرة'] = true;
  }
  const s = text.match(/نمت\s+([\d٠-٩.٫]+)/);
  if (s) next.sleep = num(s[1]);
  next.journal = (next.journal ? `${next.journal}\n` : '') + text;
  return {next, walked: walk};
}

export function loadStore(): PlannerStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as PlannerStore) : {};
  } catch {
    return {};
  }
}

export function saveStore(data: PlannerStore): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage?.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Ignore if browser does not support persistent storage API
  }
}

export function spark(x: number, y: number, n = 5, far = 30): void {
  if (
    typeof window === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  const count = Math.min(n, 12);
  for (let i = 0; i < count; i++) {
    const s = document.createElement('i');
    const z = 6 + Math.random() * 7;
    const a = Math.random() * 6.3;
    const r = far * (0.4 + Math.random() * 0.6);
    s.className = 'fx';
    s.style.cssText = `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px`;
    document.body.append(s);
    const anim = s.animate(
      [
        {transform: 'scale(.3)', opacity: 1},
        {
          transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(90deg) scale(1)`,
          opacity: 0,
        },
      ],
      {duration: 520, easing: 'ease-out'},
    );
    anim.onfinish = () => s.remove();
  }
}

export const formatPlannerDate = (day: string, locale = 'ar-SA-u-ca-gregory') =>
  at(day).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const formatArabicDate = (day: string) =>
  formatPlannerDate(day, 'ar-SA-u-ca-gregory');

export const dialConfigs = {
  sleep: {
    max: 12,
    step: 0.5,
    labels: [
      ['سيء', 1],
      ['مقبول', 4],
      ['كويس', 7],
      ['ممتاز', 10.5],
    ] as Array<[string, number]>,
    text: (h: number) =>
      !h
        ? 'اسحبي المؤشر'
        : h < 5
          ? 'سيء'
          : h < 6
            ? 'مقبول'
            : h < 7
              ? 'كويس'
              : h <= 9
                ? 'ممتاز'
                : 'نوم طويل',
    display: (h: number) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`,
    unit: 'h',
  },
  gym: {
    max: 120,
    step: 5,
    labels: [
      ['خفيف', 10],
      ['مقبول', 40],
      ['كويس', 70],
      ['ممتاز', 105],
    ] as Array<[string, number]>,
    text: (m: number) =>
      !m
        ? 'اسحبي المؤشر'
        : m < 20
          ? 'خفيف'
          : m < 30
            ? 'مقبول'
            : m < 45
              ? 'كويس'
              : 'ممتاز',
    display: (m: number) => String(m),
    unit: 'دقيقة',
  },
};
