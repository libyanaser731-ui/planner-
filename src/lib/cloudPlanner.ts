import type {User} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {auth, db, handleFirestoreError, OperationType} from './firebase';
import {
  DEFAULT_PREFERENCES,
  type AccessoryKind,
  type AnimalKind,
  type AppLang,
  type AppTheme,
  type UserPreferences,
} from './i18n';
import {sanitizeShopState, type ShopState} from './companions';
import {sanitizePixelAvatar} from './pixelAvatar';
import {
  DEF,
  getDay,
  getMeta,
  normalizeMoodKey,
  STORAGE_KEY,
  type DayData,
  type GoalEntry,
  type HabitConfig,
  type PlannerMeta,
  type PlannerStore,
  type TaskItem,
  type TxItem,
} from './planner';

const VALID_ANIMALS = new Set<AnimalKind>([
  'cat',
  'sheep',
  'rabbit',
  'bear',
  'panda',
  'frog',
]);
const VALID_ACCESSORIES = new Set<AccessoryKind>([
  'none',
  'glasses',
  'flower_crown',
  'bow',
  'hat',
  'crown',
]);
const VALID_LANGS = new Set<AppLang>(['ar', 'en', 'tr', 'es']);
const VALID_THEMES = new Set<AppTheme>([
  'pink',
  'lavender',
  'peach',
  'sea_breeze',
  'pistachio',
  'lemon',
  'sakura',
  'clouds',
  'berry',
  'mocha',
  'mint',
  'cotton_candy',
  'green',
  'yellow',
  'blue',
  'purple',
]);
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$/;

export function sanitizePreferences(raw: unknown): UserPreferences {
  const obj =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const animal =
    typeof obj.animal === 'string' && VALID_ANIMALS.has(obj.animal as AnimalKind)
      ? (obj.animal as AnimalKind)
      : DEFAULT_PREFERENCES.animal;
  const accessory =
    typeof obj.accessory === 'string' &&
    VALID_ACCESSORIES.has(obj.accessory as AccessoryKind)
      ? (obj.accessory as AccessoryKind)
      : DEFAULT_PREFERENCES.accessory;
  const accessoryColor =
    typeof obj.accessoryColor === 'string' &&
    HEX_COLOR_REGEX.test(obj.accessoryColor.trim())
      ? obj.accessoryColor.trim().slice(0, 24)
      : DEFAULT_PREFERENCES.accessoryColor;
  const bgColor =
    typeof obj.bgColor === 'string' && HEX_COLOR_REGEX.test(obj.bgColor.trim())
      ? obj.bgColor.trim().slice(0, 24)
      : DEFAULT_PREFERENCES.bgColor;
  const lang =
    typeof obj.lang === 'string' && VALID_LANGS.has(obj.lang as AppLang)
      ? (obj.lang as AppLang)
      : DEFAULT_PREFERENCES.lang;
  const theme =
    typeof obj.theme === 'string' && VALID_THEMES.has(obj.theme as AppTheme)
      ? (obj.theme as AppTheme)
      : DEFAULT_PREFERENCES.theme;
  const displayName =
    typeof obj.displayName === 'string'
      ? obj.displayName.trim().slice(0, 60)
      : '';
  const pixelAvatar = obj.pixelAvatar
    ? sanitizePixelAvatar(obj.pixelAvatar)
    : undefined;
  return {
    animal,
    accessory,
    accessoryColor,
    bgColor,
    lang,
    theme,
    displayName,
    ...(pixelAvatar ? {pixelAvatar} : {}),
  };
}

const DAY_ID_REGEX =
  /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const FORBIDDEN_OBJ_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_TX_KINDS = new Set(['مصروف', 'دخل', 'ادخار']);
const MAX_HABITS = 50;
const MAX_GOALS = 50;
const MAX_TASKS = 100;
const MAX_TX = 200;
const MAX_DONE_KEYS = 100;
const MAX_MEALS = 20;
const MAX_TIME_LOGS = 50;
const MAX_SUPPS = 50;

export function safeParseJson(rawText: string): unknown {
  return JSON.parse(rawText, (key, value) =>
    FORBIDDEN_OBJ_KEYS.has(key) ? undefined : value,
  );
}

export function hasValidPlannerBackup(parsed: unknown): parsed is PlannerStore {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return false;
  }
  const obj = parsed as Record<string, unknown>;
  if (
    obj.meta &&
    typeof obj.meta === 'object' &&
    !Array.isArray(obj.meta)
  ) {
    return true;
  }
  return Object.keys(obj).some((k) => {
    if (!k.startsWith('d-') || !DAY_ID_REGEX.test(k.slice(2))) return false;
    const val = obj[k];
    return !!val && typeof val === 'object' && !Array.isArray(val);
  });
}

function assertCurrentUid(uid: string): void {
  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Unauthorized account operation');
  }
}

const clampNum = (v: unknown, min: number, max: number, fallback = 0) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

const clampStr = (v: unknown, maxLen: number) =>
  String(v ?? '').slice(0, maxLen);

interface FirestoreGoal {
  title: string;
  progress: number;
}

interface FirestoreMetaDoc {
  ownerId: string;
  habits: string[];
  habitConfigs?: Record<string, HabitConfig>;
  goals: FirestoreGoal[];
  saveGoal: number;
  studyGoal: number;
  supps?: string[];
  preferences?: UserPreferences;
  shop?: ShopState;
  updatedAt: ReturnType<typeof serverTimestamp>;
}

interface FirestoreDayDoc {
  ownerId: string;
  dayKey: string;
  water: number;
  walk: boolean;
  steps?: number;
  sleep: number;
  study: number;
  gym?: boolean;
  gymm?: number;
  done: Record<string, boolean>;
  habitProgress?: Record<string, number>;
  tasks: Array<{t: string; ok: boolean}>;
  tx: Array<{k: string; n: number; note: string}>;
  mood: string;
  journal: string;
  plan: string;
  win?: string;
  meals?: Record<string, string>;
  timeLogs?: Array<{label: string; minutes: number}>;
  bal?: number;
  focusMinutes?: number;
  updatedAt: ReturnType<typeof serverTimestamp>;
}

function sanitizeHabitConfigs(
  raw: unknown,
): Record<string, HabitConfig> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, HabitConfig> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= MAX_HABITS) break;
    if (!k || FORBIDDEN_OBJ_KEYS.has(k) || !v || typeof v !== 'object') continue;
    const obj = v as Record<string, unknown>;
    const name = clampStr(obj.name, 120).trim();
    const icon = clampStr(obj.icon || 'sparkles', 32).trim() || 'sparkles';
    if (!name) continue;
    const cfg: HabitConfig = {name, icon};
    if (typeof obj.target === 'number' && Number.isFinite(obj.target) && obj.target > 0) {
      cfg.target = clampNum(obj.target, 0, 1000000, 0);
    }
    if (typeof obj.unit === 'string' && obj.unit.trim()) {
      cfg.unit = clampStr(obj.unit, 32).trim();
    }
    out[clampStr(k, 120)] = cfg;
    count++;
  }
  return count > 0 ? out : undefined;
}

export function sanitizeMetaForCloud(
  uid: string,
  rawMeta: Partial<PlannerMeta> | undefined,
): FirestoreMetaDoc {
  const m = getMeta({meta: rawMeta as PlannerMeta | undefined});
  const habits = Array.isArray(m.habits)
    ? m.habits
        .map((h) => clampStr(h, 120).trim())
        .filter(Boolean)
        .slice(0, MAX_HABITS)
    : [...DEF.habits];

  const goals: FirestoreGoal[] = Array.isArray(m.goals)
    ? m.goals.slice(0, MAX_GOALS).map((g) => {
        if (Array.isArray(g)) {
          return {
            title: clampStr(g[0], 240),
            progress: clampNum(g[1], 0, 100, 0),
          };
        }
        const obj = g as unknown as {title?: unknown; progress?: unknown};
        return {
          title: clampStr(obj?.title, 240),
          progress: clampNum(obj?.progress, 0, 100, 0),
        };
      })
    : DEF.goals.map(([title, progress]) => ({title, progress}));

  const payload: FirestoreMetaDoc = {
    ownerId: uid,
    habits,
    goals,
    saveGoal: clampNum(m.saveGoal, 0, 1000000000, 0),
    studyGoal: clampNum(m.studyGoal, 0, 24, 3),
    updatedAt: serverTimestamp(),
  };

  if (Array.isArray(m.supps)) {
    payload.supps = m.supps
      .map((s) => clampStr(s, 120).trim())
      .filter(Boolean)
      .slice(0, MAX_SUPPS);
  }
  const habitConfigs = sanitizeHabitConfigs(m.habitConfigs);
  if (habitConfigs) {
    payload.habitConfigs = habitConfigs;
  }
  if (m.preferences && typeof m.preferences === 'object') {
    payload.preferences = sanitizePreferences(m.preferences);
  }
  if (m.shop && typeof m.shop === 'object') {
    payload.shop = sanitizeShopState(m.shop);
  }

  return payload;
}

export function parseCloudMeta(
  raw: Record<string, unknown> | undefined,
): PlannerMeta {
  if (!raw) return JSON.parse(JSON.stringify(DEF));
  const goalsRaw = Array.isArray(raw.goals) ? raw.goals : DEF.goals;
  const goals: GoalEntry[] = goalsRaw.slice(0, MAX_GOALS).map((g) => {
    if (Array.isArray(g)) {
      return [clampStr(g[0], 240), clampNum(g[1], 0, 100, 0)];
    }
    const obj = g as {title?: unknown; progress?: unknown};
    return [clampStr(obj?.title, 240), clampNum(obj?.progress, 0, 100, 0)];
  });
  const habits = Array.isArray(raw.habits)
    ? raw.habits
        .slice(0, MAX_HABITS)
        .map((h) => clampStr(h, 120).trim())
        .filter(Boolean)
    : [...DEF.habits];
  const meta: PlannerMeta = {
    habits,
    goals,
    saveGoal: clampNum(raw.saveGoal, 0, 1000000000, 0),
    studyGoal: clampNum(raw.studyGoal, 0, 24, 3),
  };
  if (Array.isArray(raw.supps)) {
    meta.supps = raw.supps
      .slice(0, MAX_SUPPS)
      .map((s) => clampStr(s, 120).trim())
      .filter(Boolean);
  }
  const habitConfigs = sanitizeHabitConfigs(raw.habitConfigs);
  if (habitConfigs) {
    meta.habitConfigs = habitConfigs;
  }
  if (raw.preferences && typeof raw.preferences === 'object') {
    meta.preferences = sanitizePreferences(raw.preferences);
  }
  if (raw.shop && typeof raw.shop === 'object') {
    meta.shop = sanitizeShopState(raw.shop);
  }
  return meta;
}

export function sanitizeDayForCloud(
  uid: string,
  dayKey: string,
  rawDay: Partial<DayData> | undefined,
): FirestoreDayDoc {
  const d = getDay({[`d-${dayKey}`]: rawDay}, dayKey);

  const done: Record<string, boolean> = {};
  if (d.done && typeof d.done === 'object' && !Array.isArray(d.done)) {
    for (const [k, v] of Object.entries(d.done).slice(0, MAX_DONE_KEYS)) {
      if (k && !FORBIDDEN_OBJ_KEYS.has(k) && typeof v === 'boolean') {
        done[clampStr(k, 120)] = v;
      }
    }
  }

  const rawTasks: TaskItem[] = Array.isArray(d.tasks)
    ? d.tasks
    : [{t: ''}, {t: ''}, {t: ''}];
  const tasks = rawTasks.slice(0, MAX_TASKS).map((t) => ({
    t: clampStr(t?.t, 500),
    ok: !!t?.ok,
  }));

  const rawTx: TxItem[] = Array.isArray(d.tx) ? d.tx : [];
  const tx = rawTx.slice(0, MAX_TX).map((a) => {
    const rawKind = clampStr(a?.k || 'مصروف', 32);
    return {
      k: VALID_TX_KINDS.has(rawKind) ? rawKind : 'مصروف',
      n: clampNum(a?.n, 0, 1000000000, 0),
      note: clampStr(a?.note, 500),
    };
  });

  const docData: FirestoreDayDoc = {
    ownerId: uid,
    dayKey,
    water: clampNum(d.water, 0, 200, 0),
    walk: !!d.walk,
    sleep: clampNum(d.sleep, 0, 24, 0),
    study: clampNum(d.study, 0, 24, 0),
    done,
    tasks,
    tx,
    mood: clampStr(d.mood, 32),
    journal: clampStr(d.journal, 20000),
    plan: clampStr(d.plan, 10000),
    updatedAt: serverTimestamp(),
  };

  if (typeof d.steps === 'number' && Number.isFinite(d.steps)) {
    docData.steps = clampNum(d.steps, 0, 250000, 0);
  }
  if (typeof d.gym === 'boolean') {
    docData.gym = d.gym;
  }
  if (typeof d.gymm === 'number' && Number.isFinite(d.gymm)) {
    docData.gymm = clampNum(d.gymm, 0, 600, 0);
  }
  if (typeof d.win === 'string') {
    docData.win = clampStr(d.win, 2000);
  }
  if (d.meals && typeof d.meals === 'object' && !Array.isArray(d.meals)) {
    const meals: Record<string, string> = {};
    for (const [k, v] of Object.entries(d.meals).slice(0, MAX_MEALS)) {
      if (k && !FORBIDDEN_OBJ_KEYS.has(k)) {
        meals[clampStr(k, 64)] = clampStr(v, 500);
      }
    }
    docData.meals = meals;
  }
  if (Array.isArray(d.timeLogs)) {
    docData.timeLogs = d.timeLogs
      .slice(0, MAX_TIME_LOGS)
      .map((item) => ({
        label: clampStr(item?.label, 120).trim(),
        minutes: clampNum(item?.minutes, 0, 1440, 0),
      }))
      .filter((item) => item.label && item.minutes > 0);
  }
  if (d.habitProgress && typeof d.habitProgress === 'object' && !Array.isArray(d.habitProgress)) {
    const hp: Record<string, number> = {};
    let hpCount = 0;
    for (const [k, v] of Object.entries(d.habitProgress).slice(0, MAX_HABITS)) {
      if (k && !FORBIDDEN_OBJ_KEYS.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        hp[clampStr(k, 120)] = clampNum(v, 0, 1000000, 0);
        hpCount++;
      }
    }
    if (hpCount > 0) docData.habitProgress = hp;
  }
  if (typeof d.bal === 'number' && Number.isFinite(d.bal)) {
    docData.bal = clampNum(d.bal, 0, 5, 0);
  }
  if (typeof d.focusMinutes === 'number' && Number.isFinite(d.focusMinutes)) {
    docData.focusMinutes = Math.round(clampNum(d.focusMinutes, 0, 1440, 0));
  }

  return docData;
}

export function parseCloudDay(
  raw: Record<string, unknown> | undefined,
): DayData {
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
  if (!raw) return base;
  const done: Record<string, boolean> = {};
  if (raw.done && typeof raw.done === 'object' && !Array.isArray(raw.done)) {
    for (const [k, v] of Object.entries(raw.done as Record<string, unknown>).slice(
      0,
      MAX_DONE_KEYS,
    )) {
      if (k && !FORBIDDEN_OBJ_KEYS.has(k) && typeof v === 'boolean') {
        done[clampStr(k, 120)] = v;
      }
    }
  }
  const out: DayData = {
    ...base,
    water: clampNum(raw.water, 0, 200, 0),
    walk: !!raw.walk,
    sleep: clampNum(raw.sleep, 0, 24, 0),
    study: clampNum(raw.study, 0, 24, 0),
    done,
    tasks: Array.isArray(raw.tasks)
      ? raw.tasks.slice(0, MAX_TASKS).map((t) => ({
          t: clampStr((t as {t?: unknown})?.t, 500),
          ok: !!(t as {ok?: unknown})?.ok,
        }))
      : base.tasks,
    tx: Array.isArray(raw.tx)
      ? raw.tx.slice(0, MAX_TX).map((a) => {
          const kind = clampStr((a as {k?: unknown})?.k ?? 'مصروف', 32);
          return {
            k: VALID_TX_KINDS.has(kind) ? kind : 'مصروف',
            n: clampNum((a as {n?: unknown})?.n, 0, 1000000000, 0),
            note: clampStr((a as {note?: unknown})?.note, 500),
          };
        })
      : [],
    mood: normalizeMoodKey(clampStr(raw.mood, 32)) || clampStr(raw.mood, 32),
    journal: clampStr(raw.journal, 20000),
    plan: clampStr(raw.plan, 10000),
  };
  if (typeof raw.steps === 'number' && Number.isFinite(raw.steps)) {
    out.steps = clampNum(raw.steps, 0, 250000, 0);
  }
  if (typeof raw.gym === 'boolean') out.gym = raw.gym;
  if (typeof raw.gymm === 'number' && Number.isFinite(raw.gymm)) {
    out.gymm = clampNum(raw.gymm, 0, 600, 0);
  }
  if (typeof raw.win === 'string') out.win = clampStr(raw.win, 2000);
  if (raw.meals && typeof raw.meals === 'object' && !Array.isArray(raw.meals)) {
    const meals: Record<string, string> = {};
    for (const [k, v] of Object.entries(
      raw.meals as Record<string, unknown>,
    ).slice(0, MAX_MEALS)) {
      if (k && !FORBIDDEN_OBJ_KEYS.has(k)) {
        meals[clampStr(k, 64)] = clampStr(v, 500);
      }
    }
    out.meals = meals;
  }
  if (Array.isArray(raw.timeLogs)) {
    out.timeLogs = raw.timeLogs
      .slice(0, MAX_TIME_LOGS)
      .map((item) => ({
        label: clampStr((item as {label?: unknown})?.label, 120).trim(),
        minutes: clampNum((item as {minutes?: unknown})?.minutes, 0, 1440, 0),
      }))
      .filter((item) => item.label && item.minutes > 0);
  }
  if (raw.habitProgress && typeof raw.habitProgress === 'object' && !Array.isArray(raw.habitProgress)) {
    const hp: Record<string, number> = {};
    let hpCount = 0;
    for (const [k, v] of Object.entries(raw.habitProgress as Record<string, unknown>).slice(0, MAX_HABITS)) {
      if (k && !FORBIDDEN_OBJ_KEYS.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        hp[clampStr(k, 120)] = clampNum(v, 0, 1000000, 0);
        hpCount++;
      }
    }
    if (hpCount > 0) out.habitProgress = hp;
  }
  if (typeof raw.bal === 'number' && Number.isFinite(raw.bal)) {
    out.bal = clampNum(raw.bal, 0, 5, 0);
  }
  if (typeof raw.focusMinutes === 'number' && Number.isFinite(raw.focusMinutes)) {
    out.focusMinutes = Math.round(clampNum(raw.focusMinutes, 0, 1440, 0));
  }
  return out;
}

export async function saveMetaToCloud(
  uid: string,
  meta: PlannerMeta,
): Promise<void> {
  assertCurrentUid(uid);
  const path = `users/${uid}/planner/meta`;
  try {
    await setDoc(doc(db, 'users', uid, 'planner', 'meta'), sanitizeMetaForCloud(uid, meta));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDayToCloud(
  uid: string,
  dayKey: string,
  day: DayData,
): Promise<void> {
  assertCurrentUid(uid);
  if (!DAY_ID_REGEX.test(dayKey)) return;
  const path = `users/${uid}/days/${dayKey}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'days', dayKey),
      sanitizeDayForCloud(uid, dayKey, day),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function importStoreToCloud(
  uid: string,
  store: PlannerStore,
): Promise<number> {
  assertCurrentUid(uid);
  const dayEntries = Object.entries(store)
    .filter(
      ([key, val]) =>
        key.startsWith('d-') &&
        DAY_ID_REGEX.test(key.slice(2)) &&
        val &&
        typeof val === 'object',
    )
    .slice(0, 1500);

  const ops: Array<{type: 'meta'} | {type: 'day'; dayKey: string; val: DayData}> =
    [];
  if (store.meta && typeof store.meta === 'object') {
    ops.push({type: 'meta'});
  }
  for (const [k, v] of dayEntries) {
    ops.push({type: 'day', dayKey: k.slice(2), val: v as DayData});
  }

  // Commit in chunks of <= 350 writes
  const chunkSize = 350;
  for (let i = 0; i < ops.length; i += chunkSize) {
    const batch = writeBatch(db);
    for (const op of ops.slice(i, i + chunkSize)) {
      if (op.type === 'meta') {
        batch.set(
          doc(db, 'users', uid, 'planner', 'meta'),
          sanitizeMetaForCloud(uid, store.meta as PlannerMeta),
        );
      } else {
        batch.set(
          doc(db, 'users', uid, 'days', op.dayKey),
          sanitizeDayForCloud(uid, op.dayKey, op.val),
        );
      }
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/days`);
    }
  }

  return dayEntries.length;
}

export interface MigrationResult {
  migrated: boolean;
  daysCount: number;
  error?: boolean;
}

function readLegacyLocalData(): PlannerStore | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    const keys = Object.keys(parsed);
    if (keys.length === 0) return null;
    return parsed as PlannerStore;
  } catch {
    return null;
  }
}

export async function ensureProfileAndMigrateLocal(
  user: User,
): Promise<MigrationResult> {
  const uid = user.uid;
  const email = (user.email || `${uid}@local.user`).slice(0, 320);
  const profileRef = doc(db, 'users', uid, 'profile', 'info');
  const profilePath = `users/${uid}/profile/info`;

  let profileExists = false;
  let alreadyMigrated = false;

  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      profileExists = true;
      alreadyMigrated = !!snap.data().migratedLocal;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (!profileExists) {
    try {
      await setDoc(profileRef, {
        uid,
        email,
        migratedLocal: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, profilePath);
    }
  }

  // If already migrated previously, ensure we don't overwrite cloud data
  if (alreadyMigrated) {
    return {migrated: false, daysCount: 0};
  }

  const legacy = readLegacyLocalData();
  if (!legacy) {
    // Mark migration complete so future devices don't wait on empty local storage
    try {
      await updateDoc(profileRef, {
        email,
        migratedLocal: true,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, profilePath);
    }
    return {migrated: false, daysCount: 0};
  }

  // Fetch existing cloud meta and days so we never clobber existing cloud data
  const metaRef = doc(db, 'users', uid, 'planner', 'meta');
  const daysQuery = query(
    collection(db, 'users', uid, 'days'),
    where('ownerId', '==', uid),
    limit(400),
  );

  let hasCloudMeta = false;
  const existingCloudDayIds = new Set<string>();

  try {
    const [metaSnap, daysSnap] = await Promise.all([
      getDoc(metaRef),
      getDocs(daysQuery),
    ]);
    hasCloudMeta = metaSnap.exists();
    daysSnap.forEach((ds) => existingCloudDayIds.add(ds.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/days`);
  }

  // Prepare non-destructive migration payload (only migrate missing cloud entries)
  const toMigrate: PlannerStore = {};
  if (!hasCloudMeta && legacy.meta && typeof legacy.meta === 'object') {
    toMigrate.meta = legacy.meta as PlannerMeta;
  }
  for (const [k, v] of Object.entries(legacy)) {
    if (k.startsWith('d-')) {
      const dayKey = k.slice(2);
      if (
        DAY_ID_REGEX.test(dayKey) &&
        !existingCloudDayIds.has(dayKey) &&
        v &&
        typeof v === 'object'
      ) {
        toMigrate[k] = v;
      }
    }
  }

  const daysCount = await importStoreToCloud(uid, toMigrate);

  // Mark migratedLocal = true in profile
  try {
    await updateDoc(profileRef, {
      email,
      migratedLocal: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }

  // Verify the cloud profile marker persisted before removing local legacy data
  try {
    const verifySnap = await getDoc(profileRef);
    if (verifySnap.exists() && verifySnap.data().migratedLocal === true) {
      localStorage.removeItem(STORAGE_KEY);
      return {migrated: daysCount > 0 || !!toMigrate.meta, daysCount};
    }
  } catch {
    // Keep localStorage intact if verification read fails
  }

  return {migrated: false, daysCount: 0, error: true};
}

export function subscribeUserPlanner(
  uid: string,
  callbacks: {
    onMeta: (meta: PlannerMeta | undefined, fromCache: boolean) => void;
    onDays: (days: Record<string, DayData>, fromCache: boolean) => void;
    onError: (err: unknown) => void;
  },
): Unsubscribe {
  const metaPath = `users/${uid}/planner/meta`;
  const daysPath = `users/${uid}/days`;

  const unsubMeta = onSnapshot(
    doc(db, 'users', uid, 'planner', 'meta'),
    (snap) => {
      if (snap.exists()) {
        callbacks.onMeta(
          parseCloudMeta(snap.data() as Record<string, unknown>),
          snap.metadata.fromCache,
        );
      } else {
        callbacks.onMeta(undefined, snap.metadata.fromCache);
      }
    },
    (error) => {
      callbacks.onError(error);
      handleFirestoreError(error, OperationType.GET, metaPath);
    },
  );

  const daysQuery = query(
    collection(db, 'users', uid, 'days'),
    where('ownerId', '==', uid),
    limit(400),
  );

  const unsubDays = onSnapshot(
    daysQuery,
    (snapshot) => {
      const daysMap: Record<string, DayData> = {};
      snapshot.forEach((docSnap) => {
        daysMap[`d-${docSnap.id}`] = parseCloudDay(
          docSnap.data() as Record<string, unknown>,
        );
      });
      callbacks.onDays(daysMap, snapshot.metadata.fromCache);
    },
    (error) => {
      callbacks.onError(error);
      handleFirestoreError(error, OperationType.LIST, daysPath);
    },
  );

  return () => {
    unsubMeta();
    unsubDays();
  };
}

export async function deleteAllUserDataFromCloud(uid: string): Promise<void> {
  assertCurrentUid(uid);
  const daysCol = collection(db, 'users', uid, 'days');
  const MAX_BATCH_LOOPS = 50;

  try {
    for (let i = 0; i < MAX_BATCH_LOOPS; i++) {
      const snap = await getDocs(
        query(daysCol, where('ownerId', '==', uid), limit(350)),
      );
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();
      if (snap.size < 350) break;
    }

    const metaAndProfileBatch = writeBatch(db);
    metaAndProfileBatch.delete(doc(db, 'users', uid, 'planner', 'meta'));
    metaAndProfileBatch.delete(doc(db, 'users', uid, 'profile', 'info'));
    await metaAndProfileBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

