/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import {Award, BookOpen, Clock, Pencil, Plus, Trash2, UserRound} from 'lucide-react';
import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {AnimalAvatar} from './components/AnimalAvatar';
import {AuthScreen} from './components/AuthScreen';
import type {TimerMode, TimerStatus} from './components/FocusTimerPage';
import {
  HabitDeleteConfirmModal,
  HabitEditorModal,
  HabitIcon,
} from './components/HabitManagerModal';
import {MoodOrb, MOOD_ORB_SPECS} from './components/MoodOrb';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PixelAvatar} from './components/PixelAvatar';
import {
  ArcDial,
  Bar,
  Dots,
  SayCard,
  WaterGlass,
} from './components/PlannerWidgets';
import {PWAInstallButton} from './components/PWAInstallButton';
import {UpdatePrompt} from './components/UpdatePrompt';
import {BEFORE_UPDATE_EVENT} from './lib/pwaUpdate';

const DeenSection = lazy(() =>
  import('./components/DeenSection').then((m) => ({default: m.DeenSection})),
);
const FocusTimerPage = lazy(() =>
  import('./components/FocusTimerPage').then((m) => ({
    default: m.FocusTimerPage,
  })),
);
const MePage = lazy(() =>
  import('./components/MePage').then((m) => ({default: m.MePage})),
);
const ProgressPage = lazy(() =>
  import('./components/ProgressPage').then((m) => ({default: m.ProgressPage})),
);
const SettingsPage = lazy(() =>
  import('./components/SettingsPage').then((m) => ({default: m.SettingsPage})),
);
import {
  deleteAllUserDataFromCloud,
  ensureProfileAndMigrateLocal,
  hasValidPlannerBackup,
  importStoreToCloud,
  safeParseJson,
  saveDayToCloud,
  saveMetaToCloud,
  subscribeUserPlanner,
} from './lib/cloudPlanner';
import {
  getShopBalance,
  sanitizeShopState,
  type CompanionId,
} from './lib/companions';
import {auth} from './lib/firebase';
import {
  DEFAULT_PREFERENCES,
  LANG_OPTIONS,
  THEME_OPTIONS,
  TRANSLATIONS,
  type UserPreferences,
} from './lib/i18n';
import {
  applyTellText,
  clone,
  DayData,
  dayPct,
  formatPlannerDate,
  getDay,
  getHabitConfig,
  getMeta,
  getMonthlyPoints,
  getRange,
  getStreak,
  type HabitConfig,
  isAutoDone,
  iso,
  MEALS,
  normalizeMoodKey,
  num,
  PlannerMeta,
  PlannerStore,
  REWARDS,
  SELF_CARE,
  shift,
  spark,
  TABS,
  TxKind,
  WEEKLY_CHECKS,
} from './lib/planner';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

type SpeechCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const DEFAULT_FOCUS_MIN = 25;
const BREAK_SECONDS = 5 * 60;

interface PersistedFocusTimer {
  mode: TimerMode;
  status: TimerStatus;
  durationSec: number;
  remainingSec: number;
  endAtMs: number | null;
  sessionFocusMin: number;
  soundEnabled: boolean;
  pendingCreditMin?: number;
}

const DEFAULT_TIMER_STATE: PersistedFocusTimer = {
  mode: 'focus',
  status: 'idle',
  durationSec: DEFAULT_FOCUS_MIN * 60,
  remainingSec: DEFAULT_FOCUS_MIN * 60,
  endAtMs: null,
  sessionFocusMin: DEFAULT_FOCUS_MIN,
  soundEnabled: true,
  pendingCreditMin: 0,
};

function readPersistedTimer(accountUid: string): PersistedFocusTimer {
  try {
    const raw = localStorage.getItem(`p27_focus_${accountUid}`);
    if (!raw) return {...DEFAULT_TIMER_STATE};
    const p = JSON.parse(raw) as Partial<PersistedFocusTimer>;
    const mode: TimerMode = p.mode === 'break' ? 'break' : 'focus';
    const status: TimerStatus =
      p.status === 'running' || p.status === 'paused' ? p.status : 'idle';
    const sessionFocusMin =
      typeof p.sessionFocusMin === 'number' &&
      Number.isFinite(p.sessionFocusMin) &&
      p.sessionFocusMin >= 1 &&
      p.sessionFocusMin <= 180
        ? Math.round(p.sessionFocusMin)
        : DEFAULT_FOCUS_MIN;
    const durationSec =
      typeof p.durationSec === 'number' &&
      Number.isFinite(p.durationSec) &&
      p.durationSec >= 1 &&
      p.durationSec <= 180 * 60
        ? Math.round(p.durationSec)
        : mode === 'break'
          ? BREAK_SECONDS
          : sessionFocusMin * 60;
    const remainingSec =
      typeof p.remainingSec === 'number' &&
      Number.isFinite(p.remainingSec) &&
      p.remainingSec >= 0 &&
      p.remainingSec <= durationSec
        ? Math.round(p.remainingSec)
        : durationSec;
    const endAtMs =
      typeof p.endAtMs === 'number' && Number.isFinite(p.endAtMs)
        ? p.endAtMs
        : null;
    const pendingCreditMin =
      typeof p.pendingCreditMin === 'number' &&
      Number.isFinite(p.pendingCreditMin) &&
      p.pendingCreditMin > 0
        ? Math.min(1440, Math.round(p.pendingCreditMin))
        : 0;
    return {
      mode,
      status,
      durationSec,
      remainingSec,
      endAtMs,
      sessionFocusMin,
      soundEnabled: p.soundEnabled !== false,
      pendingCreditMin,
    };
  } catch {
    return {...DEFAULT_TIMER_STATE};
  }
}

function writePersistedTimer(accountUid: string, state: PersistedFocusTimer): void {
  try {
    localStorage.setItem(`p27_focus_${accountUid}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function playGentleChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = [
      {freq: 523.25, delay: 0, dur: 0.55},
      {freq: 659.25, delay: 0.22, dur: 0.65},
      {freq: 783.99, delay: 0.44, dur: 0.9},
    ];
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);
      gain.gain.setValueAtTime(0.0001, now + note.delay);
      gain.gain.exponentialRampToValueAtTime(0.11, now + note.delay + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.dur + 0.05);
    }
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2200);
  } catch {
    // Silently ignore if audio playback is blocked
  }
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);

  const [data, setData] = useState<PlannerStore>({});
  const [tab, setTab] = useState(0);
  const [rootView, setRootView] = useState<
    'planner' | 'timer' | 'me' | 'progress'
  >('planner');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [day, setDay] = useState(() => iso(new Date()));
  const [msg, setMsg] = useState('');
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [hasSpeech, setHasSpeech] = useState(false);

  // Local input states for controlled forms
  const [newHabit, setNewHabit] = useState('');
  const [habitModal, setHabitModal] = useState<
    {mode: 'add'} | {mode: 'edit'; id: string} | null
  >(null);
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState('');
  const [txKind, setTxKind] = useState<TxKind>('مصروف');
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');
  const [stepsInput, setStepsInput] = useState('');
  const [gymInput, setGymInput] = useState('');
  const [sleepInput, setSleepInput] = useState('');
  const [studyGoalInput, setStudyGoalInput] = useState('');
  const [saveGoalInput, setSaveGoalInput] = useState('');
  const [timeLabel, setTimeLabel] = useState('');
  const [timeAmount, setTimeAmount] = useState('');
  const [timeUnit, setTimeUnit] = useState<'hours' | 'minutes'>('minutes');

  // Persistent study focus timer state (scoped per authenticated UID)
  const [focusTimer, setFocusTimer] = useState<PersistedFocusTimer>(
    DEFAULT_TIMER_STATE,
  );
  const [timerFinishMsg, setTimerFinishMsg] = useState('');
  const focusTimerRef = useRef<PersistedFocusTimer>(DEFAULT_TIMER_STATE);
  focusTimerRef.current = focusTimer;
  const completedEndAtRef = useRef<number | null>(null);
  const langRef = useRef(DEFAULT_PREFERENCES.lang);

  // Pour animation trigger
  const [pourTick, setPourTick] = useState<{
    from: number;
    to: number;
    id: number;
  } | null>(null);
  const pourIdRef = useRef(0);

  // Track latest pointer for party() sparkles
  const pointerRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    held: false,
    last: 0,
  });

  // Debounced Firestore save queues
  const dataRef = useRef<PlannerStore>({});
  dataRef.current = data;
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const dayTimersRef = useRef<Map<string, number>>(new Map());
  const metaTimerRef = useRef<number | null>(null);
  const dirtyDaysRef = useRef<Set<string>>(new Set());
  const dirtyMetaRef = useRef(false);
  const deletingRef = useRef(false);

  const todayRef = useRef(iso(new Date()));
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const meta = useMemo(() => getMeta(data), [data]);
  const prefs = useMemo<UserPreferences>(
    () => ({...DEFAULT_PREFERENCES, ...(meta.preferences || {})}),
    [meta.preferences],
  );
  const t = TRANSLATIONS[prefs.lang];
  langRef.current = prefs.lang;
  const locale =
    LANG_OPTIONS.find((o) => o.id === prefs.lang)?.locale ??
    'ar-SA-u-ca-gregory';
  const pctSign = prefs.lang === 'ar' ? '٪' : '%';
  const displayHabit = (h: string) =>
    meta.habitConfigs?.[h]?.name?.trim() || t.habitLabels[h] || h;
  const walkGoal = useMemo(() => {
    const cfg = meta.habitConfigs?.['المشي'];
    return typeof cfg?.target === 'number' && cfg.target > 0 ? cfg.target : 6000;
  }, [meta.habitConfigs]);
  const d = useMemo(() => getDay(data, day), [data, day]);
  const yesterday = useMemo(() => getDay(data, shift(day, -1)), [data, day]);
  const weekKeys = useMemo(() => getRange(day, false), [day]);
  const monthKeys = useMemo(() => getRange(day, true), [day]);
  const todayPct = useMemo(() => dayPct(data, day), [data, day]);

  // Apply language, RTL/LTR direction, theme, meta theme-color, and title
  useEffect(() => {
    const activeLang = user ? prefs.lang : 'ar';
    const activeTheme = user ? prefs.theme : 'pink';
    document.documentElement.lang = activeLang;
    document.documentElement.dir = activeLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = activeTheme;
    document.title = TRANSLATIONS[activeLang].appName;
    const themeColor =
      THEME_OPTIONS.find((o) => o.id === activeTheme)?.metaColor ?? '#ffdce8';
    const metaTag = document.querySelector('meta[name="theme-color"]');
    if (metaTag) metaTag.setAttribute('content', themeColor);
  }, [user, prefs.lang, prefs.theme]);

  // Flush all pending debounced Firestore writes immediately
  const flushPendingWrites = useCallback(async () => {
    const uid = userRef.current?.uid;
    if (!uid || deletingRef.current) return;

    const promises: Promise<void>[] = [];

    if (metaTimerRef.current !== null) {
      window.clearTimeout(metaTimerRef.current);
      metaTimerRef.current = null;
    }
    if (dirtyMetaRef.current) {
      dirtyMetaRef.current = false;
      const latestMeta = getMeta(dataRef.current);
      promises.push(saveMetaToCloud(uid, latestMeta));
    }

    dayTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    dayTimersRef.current.clear();

    const keysToSave = Array.from(dirtyDaysRef.current);
    dirtyDaysRef.current.clear();
    for (const dayKey of keysToSave) {
      const latestDay = getDay(dataRef.current, dayKey);
      promises.push(saveDayToCloud(uid, dayKey, latestDay));
    }

    if (promises.length > 0) {
      try {
        await Promise.all(promises);
      } catch {
        setMsg('ما انحفظ آخر تعديل. تأكدي من الاتصال وعدّلي مرة ثانية.');
      }
    }
  }, []);

  const scheduleDaySave = useCallback((dayKey: string, delayMs: number) => {
    const uid = userRef.current?.uid;
    if (!uid || deletingRef.current) return;
    dirtyDaysRef.current.add(dayKey);
    const existingTimer = dayTimersRef.current.get(dayKey);
    if (existingTimer !== undefined) window.clearTimeout(existingTimer);
    const timer = window.setTimeout(() => {
      dayTimersRef.current.delete(dayKey);
      if (deletingRef.current || !dirtyDaysRef.current.has(dayKey)) return;
      dirtyDaysRef.current.delete(dayKey);
      const currentUid = userRef.current?.uid;
      if (!currentUid || deletingRef.current) return;
      void saveDayToCloud(currentUid, dayKey, getDay(dataRef.current, dayKey)).catch(
        () => {
          if (deletingRef.current) return;
          setMsg('ما انحفظ آخر تعديل. تأكدي من الاتصال وعدّلي مرة ثانية.');
        },
      );
    }, delayMs);
    dayTimersRef.current.set(dayKey, timer);
  }, []);

  const scheduleMetaSave = useCallback((delayMs: number) => {
    const uid = userRef.current?.uid;
    if (!uid || deletingRef.current) return;
    dirtyMetaRef.current = true;
    if (metaTimerRef.current !== null) window.clearTimeout(metaTimerRef.current);
    metaTimerRef.current = window.setTimeout(() => {
      metaTimerRef.current = null;
      if (deletingRef.current || !dirtyMetaRef.current) return;
      dirtyMetaRef.current = false;
      const currentUid = userRef.current?.uid;
      if (!currentUid || deletingRef.current) return;
      void saveMetaToCloud(currentUid, getMeta(dataRef.current)).catch(() => {
        if (deletingRef.current) return;
        setMsg('ما انحفظ آخر تعديل. تأكدي من الاتصال وعدّلي مرة ثانية.');
      });
    }, delayMs);
  }, []);

  // Auth state observer
  useEffect(() => {
    setHasSpeech(!!getSpeechCtor());
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setEmailVerified(!!nextUser?.emailVerified);
      setAuthReady(true);
      if (!nextUser) {
        // Clear in-memory state cleanly on logout/delete
        deletingRef.current = false;
        dayTimersRef.current.forEach((id) => window.clearTimeout(id));
        dayTimersRef.current.clear();
        if (metaTimerRef.current !== null) {
          window.clearTimeout(metaTimerRef.current);
          metaTimerRef.current = null;
        }
        dirtyDaysRef.current.clear();
        dirtyMetaRef.current = false;
        setData({});
        setCloudReady(false);
        setMsg('');
        setHeard('');
        setNewHabit('');
        setNewGoal('');
        setTxAmount('');
        setTxNote('');
        setTimeLabel('');
        setTimeAmount('');
        setTab(0);
        setSettingsOpen(false);
        setRootView('planner');
        setFocusTimer({...DEFAULT_TIMER_STATE});
        setTimerFinishMsg('');
        completedEndAtRef.current = null;
      }
    });
    return unsub;
  }, []);

  // Profile check, safe one-time localStorage migration, and live Firestore sync
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !user) return;
    let active = true;
    let unsubFirestore: (() => void) | null = null;
    let metaLoaded = false;
    let daysLoaded = false;

    setCloudReady(false);
    setMsg('');

    const boot = async () => {
      try {
        const result = await ensureProfileAndMigrateLocal(user);
        if (!active) return;
        if (result.migrated) {
          setMsg(
            result.daysCount > 0
              ? `تم نقل بياناتك السابقة (${result.daysCount} يوم) إلى حسابك السحابي بنجاح.`
              : 'تم نقل إعداداتك السابقة إلى حسابك السحابي بنجاح.',
          );
        } else if (result.error) {
          setMsg(
            'لم نتمكن من تأكيد نقل بياناتك المحلية الآن؛ بقيت محفوظة بأمان على جهازك لإعادة المحاولة.',
          );
        }
      } catch {
        if (!active) return;
        setMsg('تعذر تجهيز الحساب السحابي. تأكدي من الاتصال وأعيدي المحاولة.');
      }

      if (!active) return;

      unsubFirestore = subscribeUserPlanner(uid, {
        onMeta: (cloudMeta) => {
          if (!active) return;
          metaLoaded = true;
          if (!dirtyMetaRef.current && cloudMeta) {
            setData((prev) => ({...prev, meta: cloudMeta}));
          }
          if (metaLoaded && daysLoaded) setCloudReady(true);
        },
        onDays: (daysMap) => {
          if (!active) return;
          daysLoaded = true;
          setData((prev) => {
            const next: PlannerStore = {};
            if (prev.meta) next.meta = prev.meta;
            // Apply incoming cloud days
            for (const [key, val] of Object.entries(daysMap)) {
              if (!dirtyDaysRef.current.has(key.slice(2))) {
                next[key] = val;
              } else if (prev[key]) {
                next[key] = prev[key];
              }
            }
            // Keep any locally edited day keys awaiting debounced save
            dirtyDaysRef.current.forEach((dayKey) => {
              const storeKey = `d-${dayKey}`;
              if (prev[storeKey]) next[storeKey] = prev[storeKey];
            });
            return next;
          });
          if (metaLoaded && daysLoaded) setCloudReady(true);
        },
        onError: () => {
          if (!active || deletingRef.current) return;
          setMsg('تعذر مزامنة بياناتك. تأكدي من الاتصال بالإنترنت.');
          setCloudReady(true);
        },
      });
    };

    void boot();

    return () => {
      active = false;
      unsubFirestore?.();
    };
  }, [authReady, uid, user]);

  // Keep numeric text fields synced when changing days / values
  useEffect(() => {
    setStepsInput(d.steps ? String(d.steps) : '');
    setGymInput(d.gymm ? String(d.gymm) : '');
    setSleepInput(d.sleep ? String(d.sleep) : '');
  }, [day, d.steps, d.gymm, d.sleep]);

  useEffect(() => {
    setStudyGoalInput(String(meta.studyGoal ?? 3));
    setSaveGoalInput(meta.saveGoal ? String(meta.saveGoal) : '');
  }, [meta.studyGoal, meta.saveGoal]);

  // Midnight auto-rollover and flush pending cloud writes on hide/close
  useEffect(() => {
    const roll = () => {
      const now = iso(new Date());
      if (now === todayRef.current) return;
      const active = document.activeElement as HTMLElement | null;
      if (active && /INPUT|TEXTAREA|SELECT/.test(active.tagName)) return;
      setDay((prev) => {
        if (prev === todayRef.current) {
          setHeard('');
          return now;
        }
        return prev;
      });
      todayRef.current = now;
    };

    const timer = window.setInterval(roll, 30000);
    const onVisibility = () => {
      if (document.hidden) {
        void flushPendingWrites();
      } else {
        roll();
      }
    };
    const onPageHide = () => {
      void flushPendingWrites();
    };

    const onBeforeUpdate = () => {
      void flushPendingWrites();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener(BEFORE_UPDATE_EVENT, onBeforeUpdate);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener(BEFORE_UPDATE_EVENT, onBeforeUpdate);
    };
  }, [flushPendingWrites]);

  // Global sparkle effects matching the original HTML
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      const target = e.target as HTMLElement | null;
      pointerRef.current.held = !!target?.closest('#glass,.dial');
      if (target?.closest('button,input,textarea,select,#glass,.dial')) {
        spark(e.clientX, e.clientY, 4, 28);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!pointerRef.current.held) return;
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      if (Date.now() - pointerRef.current.last > 95) {
        pointerRef.current.last = Date.now();
        spark(e.clientX, e.clientY, 2, 20);
      }
    };

    const onUp = () => {
      pointerRef.current.held = false;
    };

    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointermove', onMove, true);
    document.addEventListener('pointerup', onUp, true);
    document.addEventListener('pointercancel', onUp, true);

    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onUp, true);
    };
  }, []);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const setD = useCallback(
    (fn: (draft: DayData) => void, targetKey = day, delayMs = 250) => {
      if (!cloudReady) return;
      setData((prev) => {
        const draft = clone(getDay(prev, targetKey));
        fn(draft);
        return {...prev, [`d-${targetKey}`]: draft};
      });
      scheduleDaySave(targetKey, delayMs);
    },
    [cloudReady, day, scheduleDaySave],
  );

  // Helper to update timer state and persist to per-UID localStorage
  const updateFocusTimer = useCallback(
    (
      updater:
        | PersistedFocusTimer
        | ((prev: PersistedFocusTimer) => PersistedFocusTimer),
    ) => {
      const accountUid = userRef.current?.uid;
      setFocusTimer((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        focusTimerRef.current = next;
        if (accountUid) writePersistedTimer(accountUid, next);
        return next;
      });
    },
    [],
  );

  // Complete a running focus or break session exactly once
  const finishTimerSession = useCallback(
    (finished: PersistedFocusTimer, playSound: boolean) => {
      if (finished.endAtMs !== null && completedEndAtRef.current === finished.endAtMs) {
        return;
      }
      if (finished.endAtMs !== null) {
        completedEndAtRef.current = finished.endAtMs;
      }
      const dict = TRANSLATIONS[langRef.current];
      if (playSound && finished.soundEnabled) {
        playGentleChime();
      }
      if (finished.mode === 'focus') {
        const cheers = dict.timerFocusDoneMsgs;
        const picked = cheers[Math.floor(Math.random() * cheers.length)] || '';
        setTimerFinishMsg(`${picked} — ${dict.timerBreakReadyMsg}`);
        updateFocusTimer((prev) => ({
          ...prev,
          mode: 'break',
          status: 'idle',
          durationSec: BREAK_SECONDS,
          remainingSec: BREAK_SECONDS,
          endAtMs: null,
          pendingCreditMin: Math.min(
            1440,
            (prev.pendingCreditMin || 0) + finished.sessionFocusMin,
          ),
        }));
      } else {
        setTimerFinishMsg(dict.timerBreakDoneMsg);
        updateFocusTimer((prev) => ({
          ...prev,
          mode: 'focus',
          status: 'idle',
          durationSec: prev.sessionFocusMin * 60,
          remainingSec: prev.sessionFocusMin * 60,
          endAtMs: null,
        }));
      }
    },
    [updateFocusTimer],
  );

  // Load persisted timer state whenever the signed-in account changes
  useEffect(() => {
    if (!uid) return;
    completedEndAtRef.current = null;
    setTimerFinishMsg('');
    const loaded = readPersistedTimer(uid);
    focusTimerRef.current = loaded;
    setFocusTimer(loaded);
    if (loaded.status === 'running' && loaded.endAtMs !== null) {
      const rem = Math.max(0, Math.ceil((loaded.endAtMs - Date.now()) / 1000));
      if (rem <= 0) {
        finishTimerSession(loaded, false);
      } else if (rem !== loaded.remainingSec) {
        updateFocusTimer({...loaded, remainingSec: rem});
      }
    }
  }, [uid, finishTimerSession, updateFocusTimer]);

  // Flush any pending earned focus minutes into today's cloud record once cloudReady
  useEffect(() => {
    if (!uid || !cloudReady) return;
    const credit = focusTimer.pendingCreditMin || 0;
    if (credit <= 0) return;
    const todayKey = iso(new Date());
    todayRef.current = todayKey;
    setD(
      (draft) => {
        draft.focusMinutes = Math.min(
          1440,
          Math.round((draft.focusMinutes || 0) + credit),
        );
      },
      todayKey,
      200,
    );
    updateFocusTimer((prev) => ({...prev, pendingCreditMin: 0}));
  }, [uid, cloudReady, focusTimer.pendingCreditMin, setD, updateFocusTimer]);

  // Accurate wall-clock countdown tick + visibilitychange sync (works across tabs & screen lock)
  useEffect(() => {
    if (!uid || focusTimer.status !== 'running' || focusTimer.endAtMs === null) {
      return;
    }
    const sync = () => {
      const current = focusTimerRef.current;
      if (current.status !== 'running' || current.endAtMs === null) return;
      const rem = Math.max(0, Math.ceil((current.endAtMs - Date.now()) / 1000));
      if (rem <= 0) {
        finishTimerSession(current, true);
      } else if (rem !== current.remainingSec) {
        setFocusTimer((prev) =>
          prev.status === 'running' && prev.endAtMs === current.endAtMs
            ? {...prev, remainingSec: rem}
            : prev,
        );
      }
    };
    const interval = window.setInterval(sync, 250);
    const onVisibility = () => {
      if (!document.hidden) sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [uid, focusTimer.status, focusTimer.endAtMs, finishTimerSession]);

  const handleTimerStart = useCallback(() => {
    setTimerFinishMsg('');
    completedEndAtRef.current = null;
    updateFocusTimer((prev) => {
      const baseRem =
        prev.remainingSec > 0 ? prev.remainingSec : prev.durationSec;
      return {
        ...prev,
        status: 'running',
        remainingSec: baseRem,
        endAtMs: Date.now() + baseRem * 1000,
      };
    });
  }, [updateFocusTimer]);

  const handleTimerPause = useCallback(() => {
    updateFocusTimer((prev) => {
      const rem =
        prev.status === 'running' && prev.endAtMs !== null
          ? Math.max(0, Math.ceil((prev.endAtMs - Date.now()) / 1000))
          : prev.remainingSec;
      return {
        ...prev,
        status: 'paused',
        remainingSec: rem,
        endAtMs: null,
      };
    });
  }, [updateFocusTimer]);

  const handleTimerReset = useCallback(() => {
    setTimerFinishMsg('');
    completedEndAtRef.current = null;
    updateFocusTimer((prev) => {
      const nextDuration =
        prev.mode === 'break' ? BREAK_SECONDS : prev.sessionFocusMin * 60;
      return {
        ...prev,
        status: 'idle',
        durationSec: nextDuration,
        remainingSec: nextDuration,
        endAtMs: null,
      };
    });
  }, [updateFocusTimer]);

  const handleTimerSelectPreset = useCallback(
    (minutes: number) => {
      const clamped = Math.max(1, Math.min(180, Math.round(minutes)));
      setTimerFinishMsg('');
      completedEndAtRef.current = null;
      updateFocusTimer((prev) => ({
        ...prev,
        mode: 'focus',
        status: 'idle',
        sessionFocusMin: clamped,
        durationSec: clamped * 60,
        remainingSec: clamped * 60,
        endAtMs: null,
      }));
    },
    [updateFocusTimer],
  );

  const handleTimerSwitchMode = useCallback(
    (nextMode: TimerMode) => {
      setTimerFinishMsg('');
      completedEndAtRef.current = null;
      updateFocusTimer((prev) => {
        const nextDuration =
          nextMode === 'break' ? BREAK_SECONDS : prev.sessionFocusMin * 60;
        return {
          ...prev,
          mode: nextMode,
          status: 'idle',
          durationSec: nextDuration,
          remainingSec: nextDuration,
          endAtMs: null,
        };
      });
    },
    [updateFocusTimer],
  );

  const handleTimerToggleSound = useCallback(() => {
    updateFocusTimer((prev) => ({...prev, soundEnabled: !prev.soundEnabled}));
  }, [updateFocusTimer]);

  const todayFocusMinutes = useMemo(
    () => getDay(data, iso(new Date())).focusMinutes || 0,
    [data],
  );

  const setM = useCallback(
    (fn: (draft: PlannerMeta) => void, delayMs = 250) => {
      if (!cloudReady) return;
      setData((prev) => {
        const draft = clone(getMeta(prev));
        fn(draft);
        return {...prev, meta: draft};
      });
      scheduleMetaSave(delayMs);
    },
    [cloudReady, scheduleMetaSave],
  );

  const party = useCallback(() => {
    spark(pointerRef.current.x, pointerRef.current.y, 11, 58);
  }, []);

  const triggerPour = useCallback((from: number, to: number) => {
    pourIdRef.current += 1;
    setPourTick({from, to, id: pourIdRef.current});
  }, []);

  const handleLogout = async () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
    await flushPendingWrites();
    try {
      await signOut(auth);
    } catch {
      setMsg('تعذر تسجيل الخروج. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleResendVerification = async (): Promise<boolean> => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.emailVerified) return false;
    try {
      await sendEmailVerification(currentUser);
      setMsg(t.emailVerifySent);
      return true;
    } catch {
      setMsg(t.emailVerifyError);
      return false;
    }
  };

  const handleRefreshVerification = async (): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      await currentUser.reload();
      setEmailVerified(!!auth.currentUser?.emailVerified);
    } catch {
      // Keep current status on network failure
    }
  };

  const isGoogleOnly = useMemo(() => {
    if (!user) return false;
    const hasGoogle = user.providerData.some(
      (p) => p.providerId === 'google.com',
    );
    const hasPassword = user.providerData.some(
      (p) => p.providerId === 'password',
    );
    return hasGoogle && !hasPassword;
  }, [user]);

  const handleDeleteAccount = async (
    password: string,
  ): Promise<string | null> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return t.deleteAccountGenericError;

    const usesGoogleOnly =
      currentUser.providerData.some((p) => p.providerId === 'google.com') &&
      !currentUser.providerData.some((p) => p.providerId === 'password');

    try {
      // Re-authenticate BEFORE deleting any Firestore data
      if (usesGoogleOnly) {
        await reauthenticateWithPopup(currentUser, new GoogleAuthProvider());
      } else {
        if (!password) {
          return t.deleteAccountPasswordRequired;
        }
        if (!currentUser.email) {
          return t.deleteAccountGenericError;
        }
        const credential = EmailAuthProvider.credential(
          currentUser.email,
          password,
        );
        await reauthenticateWithCredential(currentUser, credential);
      }

      // Cancel all pending debounced writes so nothing writes back mid-delete
      deletingRef.current = true;
      dayTimersRef.current.forEach((id) => window.clearTimeout(id));
      dayTimersRef.current.clear();
      if (metaTimerRef.current !== null) {
        window.clearTimeout(metaTimerRef.current);
        metaTimerRef.current = null;
      }
      dirtyDaysRef.current.clear();
      dirtyMetaRef.current = false;

      // Delete only this user's own Firestore records, then delete Auth user
      await deleteAllUserDataFromCloud(currentUser.uid);
      await deleteUser(currentUser);

      setData({});
      setSettingsOpen(false);
      setRootView('planner');
      setTab(0);
      setMsg('');
      setHeard('');
      return null;
    } catch (error) {
      deletingRef.current = false;
      const code = (error as {code?: string} | null)?.code;
      if (
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential' ||
        code === 'auth/invalid-login-credentials'
      ) {
        return t.deleteAccountWrongPassword;
      }
      if (code === 'auth/requires-recent-login') {
        return t.deleteAccountRecentLogin;
      }
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return t.deleteAccountPopupClosed;
      }
      return t.deleteAccountGenericError;
    }
  };

  const handleSavePreferences = useCallback(
    (next: UserPreferences) => {
      setM((m) => {
        m.preferences = next;
      }, 0);
    },
    [setM],
  );

  const toggleMic = () => {
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setHasSpeech(false);
      return;
    }

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang =
        prefs.lang === 'ar'
          ? 'ar-SA'
          : prefs.lang === 'tr'
            ? 'tr-TR'
            : prefs.lang === 'es'
              ? 'es-ES'
              : 'en-US';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let added = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            added += `${added ? ' ' : ''}${event.results[i][0].transcript}`;
          }
        }
        if (added) {
          setHeard((prev) => `${prev ? `${prev} ` : ''}${added}`);
        }
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setHasSpeech(false);
    }
  };

  const handleTell = () => {
    const text = heard.trim();
    if (!text) return;
    setHeard('');
    let walked = false;
    setD((draft) => {
      const res = applyTellText(draft, text);
      walked = res.walked;
      Object.assign(draft, res.next);
    });
    if (walked) party();
  };

  const handleWaterDelta = (delta: number) => {
    const prev = d.water || 0;
    const next = Math.max(0, prev + delta);
    setD((draft) => {
      draft.water = next;
    });
    triggerPour(prev, next);
  };

  const handleWaterSet = (cups: number) => {
    const next = Math.max(0, cups);
    setD((draft) => {
      draft.water = next;
    });
    triggerPour(next, next);
  };

  const handleStepDelta = (delta: number) => {
    const was = !!d.walk;
    const next = Math.max(0, (d.steps || 0) + delta);
    setD((draft) => {
      draft.steps = next;
      draft.walk = next >= walkGoal;
    });
    if (!was && next >= walkGoal) party();
  };

  const handleStepSet = (rawValue: string | number) => {
    const was = !!d.walk;
    const next = Math.max(
      0,
      Math.round(num(String(rawValue).replace(/[,٬\s]/g, ''))),
    );
    setD((draft) => {
      draft.steps = next;
      draft.walk = next >= walkGoal;
    });
    if (!was && next >= walkGoal) party();
  };

  const handleHabitClick = (h: string) => {
    if (h === 'ماء' || h === 'ساعات النوم') {
      setTab(1);
      return;
    }
    if (h === 'المشي') {
      const on = !d.walk;
      setD((draft) => {
        draft.walk = on;
      });
      if (on) party();
      return;
    }
    if (h === 'المذاكرة' && d.study > 0) {
      setMsg('المذاكرة معلّمة لأنك سجلتي ساعات. عدّليها من «وقتي».');
    }
    const cfg = meta.habitConfigs?.[h];
    const hasTarget = typeof cfg?.target === 'number' && cfg.target > 0;
    setD((draft) => {
      draft.done = draft.done || {};
      const nextDone = !draft.done[h];
      draft.done[h] = nextDone;
      if (hasTarget) {
        draft.habitProgress = draft.habitProgress || {};
        draft.habitProgress[h] = nextDone ? (cfg!.target as number) : 0;
      }
    });
  };

  const handleHabitProgressDelta = (h: string, delta: number, target: number) => {
    const cur = d.habitProgress?.[h] || 0;
    const next = Math.max(0, Math.round((cur + delta) * 10) / 10);
    setD((draft) => {
      draft.habitProgress = draft.habitProgress || {};
      draft.habitProgress[h] = next;
      draft.done = draft.done || {};
      draft.done[h] = next >= target;
    });
    if (cur < target && next >= target) party();
  };

  const handleAddHabit = () => {
    const v = newHabit.trim();
    if (!v) return;
    setM((m) => {
      if (!m.habits.includes(v)) m.habits.push(v);
    });
    setNewHabit('');
  };

  const handleSaveHabitModal = (cfg: HabitConfig) => {
    if (!habitModal) return;
    if (habitModal.mode === 'add') {
      const baseId = cfg.name.trim().slice(0, 120);
      setM((m) => {
        let nextId = baseId;
        let idx = 2;
        while (m.habits.includes(nextId)) {
          nextId = `${baseId.slice(0, 110)} (${idx})`;
          idx++;
        }
        m.habits.push(nextId);
        m.habitConfigs = m.habitConfigs || {};
        m.habitConfigs[nextId] = cfg;
      });
    } else {
      const targetId = habitModal.id;
      setM((m) => {
        m.habitConfigs = m.habitConfigs || {};
        m.habitConfigs[targetId] = cfg;
      });
    }
    setHabitModal(null);
  };

  const handleConfirmDeleteHabit = () => {
    if (!habitToDelete) return;
    const targetId = habitToDelete;
    // Remove only from active meta list — never touch past days' records!
    setM((m) => {
      m.habits = m.habits.filter((item) => item !== targetId);
      if (m.habitConfigs && targetId in m.habitConfigs) {
        delete m.habitConfigs[targetId];
      }
    });
    setHabitToDelete(null);
    setHabitModal(null);
  };

  const shop = useMemo(() => sanitizeShopState(meta.shop), [meta.shop]);
  const shopInfo = useMemo(() => getShopBalance(data), [data]);

  const handleBuyCompanion = (id: CompanionId, price: number) => {
    const current = sanitizeShopState(dataRef.current.meta?.shop);
    if (current.owned.includes(id)) return;
    const {balance} = getShopBalance(dataRef.current);
    if (balance < price) return;
    setM((m) => {
      const s = sanitizeShopState(m.shop);
      if (!s.owned.includes(id)) {
        s.owned = [...s.owned, id];
        s.spent = s.spent + price;
        if (!s.active) s.active = id;
      }
      m.shop = s;
    });
    party();
  };

  const handleEquipCompanion = (id: CompanionId | undefined) => {
    setM((m) => {
      const s = sanitizeShopState(m.shop);
      if (id && s.owned.includes(id)) {
        s.active = id;
      } else {
        delete s.active;
      }
      m.shop = s;
    });
  };

  const handleAddTx = () => {
    const n = num(txAmount);
    if (n <= 0) return;
    setD((draft) => {
      draft.tx = draft.tx || [];
      draft.tx.push({k: txKind, n, note: txNote});
    });
    setTxAmount('');
    setTxNote('');
  };

  const handleAddGoal = () => {
    const v = newGoal.trim();
    if (!v) return;
    setM((m) => {
      m.goals.push([v, 0]);
    });
    setNewGoal('');
  };

  const formatMinutes = (totalMins: number) => {
    const mins = Math.round(totalMins);
    if (mins < 60) return `${mins} ${t.minutesLabel}`;
    const h = Math.floor(mins / 60);
    const rem = mins % 60;
    if (rem === 0) return `${h} ${t.hoursLabel}`;
    return `${h} ${t.hoursLabel} ${rem} ${t.minutesLabel}`;
  };

  const handleAddTimeLog = () => {
    const label = timeLabel.trim();
    const raw = num(timeAmount);
    if (!label || raw <= 0) return;
    const mins = Math.min(
      1440,
      Math.max(1, Math.round(timeUnit === 'hours' ? raw * 60 : raw)),
    );
    setD((draft) => {
      const existing = Array.isArray(draft.timeLogs) ? [...draft.timeLogs] : [];
      if (existing.length === 0 && draft.study > 0) {
        existing.push({
          label: 'وقت مسجل سابقاً',
          minutes: Math.round(draft.study * 60),
        });
      }
      existing.push({label: label.slice(0, 120), minutes: mins});
      draft.timeLogs = existing.slice(0, 50);
      const totalMins = draft.timeLogs.reduce((s, x) => s + x.minutes, 0);
      draft.study = Math.min(24, +(totalMins / 60).toFixed(2));
    });
    setTimeLabel('');
    setTimeAmount('');
  };

  const handleDeleteTimeLog = (idx: number) => {
    setD((draft) => {
      const list = Array.isArray(draft.timeLogs) ? [...draft.timeLogs] : [];
      list.splice(idx, 1);
      draft.timeLogs = list;
      const totalMins = list.reduce((s, x) => s + x.minutes, 0);
      draft.study = Math.min(24, +(totalMins / 60).toFixed(2));
    });
  };

  const handleExportBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(dataRef.current, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `planner-2027-backup-${iso(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg(t.backupExported);
    } catch {
      setMsg(t.backupExportFail);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      setMsg(t.backupInvalid);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = safeParseJson(String(reader.result));
        if (!hasValidPlannerBackup(parsed)) {
          setMsg(t.backupInvalid);
          return;
        }
        await importStoreToCloud(user.uid, parsed);
        setMsg(t.backupRestored);
      } catch {
        setMsg(t.backupRestoreFail);
      }
    };
    reader.readAsText(file);
  };

  const renderCheckList = (
    items: string[],
    labelMap?: Record<string, string>,
  ) =>
    items.map((x) => {
      const key = `x:${x}`;
      const active = !!d.done?.[key];
      const label = labelMap?.[x] ?? x;
      return (
        <div key={x} style={{marginBottom: '8px'}}>
          <button
            type="button"
            style={{width: '100%', textAlign: 'start'}}
            className={active ? 'on' : undefined}
            onClick={() =>
              setD((draft) => {
                draft.done = draft.done || {};
                draft.done[key] = !draft.done[key];
              })
            }
          >
            {active ? '◉' : '○'} {label}
          </button>
        </div>
      );
    });

  const renderReviewCard = (title: string, keys: string[]) => {
    const ds = keys.map((k) => getDay(data, k));
    const sum = (f: (item: DayData) => number) =>
      ds.reduce((s, item) => s + f(item), 0);
    const sleepDays = ds.filter((item) => item.sleep > 0);
    const avgPct = keys.length
      ? Math.round(keys.reduce((s, k) => s + dayPct(data, k), 0) / keys.length)
      : 0;
    const totalStudy = +sum((item) => item.study || 0).toFixed(1);
    const walkDays = sum((item) => (item.walk ? 1 : 0));
    const gymDays = sum((item) => (item.gym ? 1 : 0));
    const gymMins = sum((item) => item.gymm || 0);
    const waterLiters = sum((item) => item.water || 0) * 0.25;
    const avgSleep = sleepDays.length
      ? (sum((item) => item.sleep || 0) / sleepDays.length).toFixed(1)
      : '0';
    const totalExpenses = sum((item) =>
      (item.tx || [])
        .filter((tx) => tx.k === 'مصروف')
        .reduce((s, tx) => s + tx.n, 0),
    );

    return (
      <section className="card">
        <h2>{title}</h2>
        <div className="big">
          {avgPct}
          {pctSign}
        </div>
        <div className="chart">
          {keys.map((k) => {
            const p = dayPct(data, k);
            return (
              <i key={k} title={`${k}: ${p}%`} style={{height: `${p}%`}} />
            );
          })}
        </div>
        <p>
          {t.reviewStats.myTime}: {totalStudy} {t.reviewStats.hr}
          <br />
          {t.reviewStats.walkDays}: {walkDays}
          <br />
          {t.reviewStats.gymDays}: {gymDays}, {gymMins} {t.reviewStats.min}
          <br />
          {t.reviewStats.water}: {waterLiters} {t.reviewStats.liter}
          <br />
          {t.reviewStats.avgSleep}: {avgSleep} {t.reviewStats.hr}
          <br />
          {t.reviewStats.expenses}: {totalExpenses}
        </p>
      </section>
    );
  };

  // Finance memo calculations
  const monthTx = useMemo(
    () => monthKeys.flatMap((k) => getDay(data, k).tx || []),
    [data, monthKeys],
  );
  const sumTx = (kind: TxKind) =>
    monthTx.filter((a) => a.k === kind).reduce((s, a) => s + a.n, 0);
  const income = sumTx('دخل');
  const expense = sumTx('مصروف');
  const saving = sumTx('ادخار');
  const left = income - expense - saving;
  const allSavings = useMemo(
    () =>
      Object.keys(data)
        .filter((k) => k.startsWith('d-'))
        .flatMap((k) => ((data[k] as DayData | undefined)?.tx || []))
        .filter((a) => a.k === 'ادخار')
        .reduce((s, a) => s + a.n, 0),
    [data],
  );

  const monthPoints = useMemo(() => getMonthlyPoints(data), [data]);
  const weekStartKey = weekKeys[0];
  const weekReviewDay = useMemo(
    () => getDay(data, weekStartKey),
    [data, weekStartKey],
  );

  // Loading gate while Firebase Auth initializes
  if (!authReady) {
    return (
      <main className="auth-shell">
        <section className="card auth-card" style={{textAlign: 'center'}}>
          <Dots value={2027} />
          <p style={{marginBottom: 0}}>{t.loadingApp}</p>
        </section>
      </main>
    );
  }

  // Unauthenticated gate -> pink glassmorphism Login/Sign-Up screen
  if (!user) {
    return <AuthScreen />;
  }

  const selectRootView = (next: 'planner' | 'timer' | 'me' | 'progress') => {
    setRootView(next);
    setSettingsOpen(false);
  };

  return (
    <main id="app" className="app-with-bottom-nav">
      <header className="planner-header">
        <h1>{t.appName}</h1>
        <div className="header-actions">
          <PWAInstallButton t={t} />
          <button
            type="button"
            className={`avatar-btn${rootView === 'me' ? ' is-active' : ''}`}
            onClick={() => selectRootView('me')}
            aria-label={t.navMe}
            title={(prefs.displayName ?? '').trim() || t.navMe}
          >
            {prefs.pixelAvatar ? (
              <PixelAvatar
                config={prefs.pixelAvatar}
                size={42}
                mode="avatar"
                showBg
              />
            ) : (
              <AnimalAvatar
                animal={prefs.animal}
                accessory={prefs.accessory}
                accessoryColor={prefs.accessoryColor}
                bgColor={prefs.bgColor}
                size={40}
              />
            )}
          </button>
        </div>
      </header>

      {!cloudReady && <div className="note">{t.loadingCloud}</div>}
      {user.email && !emailVerified && !isGoogleOnly && rootView === 'planner' && (
        <div
          className="note"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span>{t.emailUnverifiedBanner}</span>
          <div className="row">
            <button type="button" onClick={() => void handleResendVerification()}>
              {t.emailVerifyResend}
            </button>
            <button type="button" onClick={() => void handleRefreshVerification()}>
              {t.emailVerifyRefresh}
            </button>
          </div>
        </div>
      )}
      {msg && <div className="note">{msg}</div>}

      {rootView === 'me' && settingsOpen && (
        <Suspense fallback={null}>
          <SettingsPage
            email={user.email || ''}
            emailVerified={emailVerified}
            preferences={prefs}
            t={t}
            isGoogleOnly={isGoogleOnly}
            onSavePreferences={handleSavePreferences}
            onBack={() => setSettingsOpen(false)}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
            onResendVerification={handleResendVerification}
            onRefreshVerification={handleRefreshVerification}
          />
        </Suspense>
      )}

      {rootView === 'me' && !settingsOpen && (
        <Suspense fallback={null}>
          <MePage
            preferences={prefs}
            t={t}
            shop={shop}
            shopBalance={shopInfo.balance}
            onBuyCompanion={handleBuyCompanion}
            onEquipCompanion={handleEquipCompanion}
            onSavePreferences={handleSavePreferences}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </Suspense>
      )}

      {rootView === 'timer' && (
        <Suspense fallback={null}>
          <FocusTimerPage
            t={t}
            preferences={prefs}
            companionId={shop.active}
            mode={focusTimer.mode}
            status={focusTimer.status}
            durationSec={focusTimer.durationSec}
            remainingSec={focusTimer.remainingSec}
            sessionFocusMin={focusTimer.sessionFocusMin}
            todayFocusMinutes={todayFocusMinutes}
            finishMsg={timerFinishMsg}
            soundEnabled={focusTimer.soundEnabled}
            onToggleSound={handleTimerToggleSound}
            onDismissFinishMsg={() => setTimerFinishMsg('')}
            onStart={handleTimerStart}
            onPause={handleTimerPause}
            onReset={handleTimerReset}
            onSelectPreset={handleTimerSelectPreset}
            onSwitchMode={handleTimerSwitchMode}
          />
        </Suspense>
      )}

      {rootView === 'progress' && (
        <Suspense fallback={null}>
          <ProgressPage
            t={t}
            locale={locale}
            dir={prefs.lang === 'ar' ? 'rtl' : 'ltr'}
            data={data}
          />
        </Suspense>
      )}

      {rootView === 'planner' && (
        <>
          <div className="row" style={{marginTop: '10px'}}>
            <button
              type="button"
              onClick={() => {
                setDay((prev) => shift(prev, -1));
                setHeard('');
              }}
            >
              {t.prev}
            </button>
            <b className="date-label">{formatPlannerDate(day, locale)}</b>
            <button
              type="button"
              onClick={() => {
                setDay((prev) => shift(prev, 1));
                setHeard('');
              }}
            >
              {t.next}
            </button>
            <button
              type="button"
              onClick={() => {
                setDay(iso(new Date()));
                setHeard('');
              }}
            >
              {t.today}
            </button>
          </div>

          <nav aria-label={t.appName}>
            {TABS.map((key, i) => (
              <button
                key={key}
                type="button"
                className={i === tab ? 'on' : undefined}
                onClick={() => setTab(i)}
              >
                {t.tabs[key] ?? key}
              </button>
            ))}
          </nav>

          <div className="grid">
            {TABS[tab] === 'اليوم' && (
              <>
                <section className="card wide">
                  <div className="hero">
                    <div>
                      <Dots value={2027} />
                      <p>{t.heroSubtitle}</p>
                    </div>
                    <div
                      className="ring"
                      style={{['--p' as string]: todayPct} as React.CSSProperties}
                    >
                      {todayPct}
                      {pctSign}
                    </div>
                  </div>
                </section>

                <SayCard
                  wide
                  t={t}
                  heard={heard}
                  onChangeHeard={setHeard}
                  onSubmit={handleTell}
                  buttonLabel={t.sayOrganize}
                  placeholder={t.sayPlaceholder}
                  hasDictation={hasSpeech}
                  listening={listening}
                  onToggleMic={toggleMic}
                  noMicHint={t.micHint}
                />

                <section className="card wide">
                  <div className="habit-card-head">
                    <h2>{t.habitsTitle}</h2>
                    <button
                      type="button"
                      className="habit-add-new-btn"
                      onClick={() => setHabitModal({mode: 'add'})}
                    >
                      <Plus size={16} aria-hidden="true" />
                      <span>{t.habitAddNewBtn}</span>
                    </button>
                  </div>
                  <div className="habits-rich-grid">
                    {meta.habits.map((h) => {
                      const cfg = getHabitConfig(h, meta.habitConfigs);
                      const done = isAutoDone(h, d, meta.habitConfigs);
                      const isBuiltIn =
                        h === 'ماء' || h === 'المشي' || h === 'ساعات النوم';
                      const curVal =
                        h === 'ماء'
                          ? d.water || 0
                          : h === 'المشي'
                            ? d.steps || 0
                            : h === 'ساعات النوم'
                              ? d.sleep || 0
                              : d.habitProgress?.[h] || 0;
                      const hasTarget =
                        typeof cfg.target === 'number' && cfg.target > 0;
                      return (
                        <div
                          key={h}
                          className={`habit-item-card${done ? ' is-done' : ''}`}
                        >
                          <button
                            type="button"
                            className={`habit-item-main${done ? ' on' : ''}`}
                            onClick={() => handleHabitClick(h)}
                          >
                            <span className="habit-item-icon">
                              <HabitIcon icon={cfg.icon} size={18} />
                            </span>
                            <span className="habit-item-text">
                              <strong className="habit-item-name">
                                {displayHabit(h)}
                                {done ? ' ✓' : ''}
                              </strong>
                              {hasTarget && (
                                <span className="habit-item-goal">
                                  {curVal} / {cfg.target}
                                  {cfg.unit ? ` ${cfg.unit}` : ''}
                                </span>
                              )}
                            </span>
                          </button>
                          <div className="habit-item-actions">
                            {!isBuiltIn && hasTarget && (
                              <div className="habit-stepper">
                                <button
                                  type="button"
                                  className="habit-mini-btn"
                                  aria-label="-1"
                                  onClick={() =>
                                    handleHabitProgressDelta(
                                      h,
                                      -1,
                                      cfg.target as number,
                                    )
                                  }
                                >
                                  −
                                </button>
                                <button
                                  type="button"
                                  className="habit-mini-btn"
                                  aria-label="+1"
                                  onClick={() =>
                                    handleHabitProgressDelta(
                                      h,
                                      1,
                                      cfg.target as number,
                                    )
                                  }
                                >
                                  +
                                </button>
                              </div>
                            )}
                            <button
                              type="button"
                              className="habit-mini-btn"
                              aria-label={`${t.habitEditAria} ${displayHabit(h)}`}
                              title={t.habitEditAria}
                              onClick={() => setHabitModal({mode: 'edit', id: h})}
                            >
                              <Pencil size={14} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="habit-mini-btn is-danger"
                              aria-label={`${t.habitDeleteAria} ${displayHabit(h)}`}
                              title={t.habitDeleteAria}
                              onClick={() => setHabitToDelete(h)}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="row" style={{marginTop: '10px'}}>
                    <input
                      id="nh"
                      value={newHabit}
                      placeholder={t.newHabitPlaceholder}
                      onChange={(e) => setNewHabit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddHabit();
                      }}
                    />
                    <button type="button" onClick={handleAddHabit}>
                      {t.add}
                    </button>
                  </div>
                </section>

                <section className="card">
                  <div className="habit-card-head">
                    <h2>{t.topTasksTitle}</h2>
                    <button
                      type="button"
                      className="habit-add-new-btn is-compact"
                      onClick={() => setHabitModal({mode: 'add'})}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>{t.habitAddNewBtn}</span>
                    </button>
                  </div>
                  {(d.tasks || [{t: ''}, {t: ''}, {t: ''}]).map((task, i) => (
                    <div key={i} className="row" style={{marginBottom: '8px'}}>
                      <button
                        type="button"
                        className={task.ok ? 'on' : undefined}
                        onClick={() =>
                          setD((draft) => {
                            draft.tasks[i].ok = !draft.tasks[i].ok;
                          })
                        }
                      >
                        {task.ok ? '✓' : '○'}
                      </button>
                      <input
                        id={`t${i}`}
                        value={task.t || ''}
                        placeholder={t.taskPlaceholder(i + 1)}
                        onChange={(e) => {
                          const val = e.target.value;
                          setD(
                            (draft) => {
                              draft.tasks[i].t = val;
                            },
                            day,
                            1000,
                          );
                        }}
                      />
                    </div>
                  ))}
                </section>

                <section className="card">
                  <h2>{t.yesterdayPlanTitle}</h2>
                  <p style={{whiteSpace: 'pre-wrap'}}>
                    {yesterday.plan || t.noYesterdayPlan}
                  </p>
                </section>

                <section className="card wide">
                  <h2>{t.streaksTitle}</h2>
                  <div className="habits">
                    {meta.habits.map((h) => {
                      const cfg = getHabitConfig(h, meta.habitConfigs);
                      return (
                        <div key={h}>
                          <span className="streak-habit-title">
                            <HabitIcon icon={cfg.icon} size={15} />
                            {displayHabit(h)}
                          </span>
                          <br />
                          <Dots value={getStreak(data, day, h)} />
                          <br />
                          {t.consecutiveDays}
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="card wide">
                  <h2>{t.smallWinTitle}</h2>
                  <input
                    id="win"
                    value={d.win || ''}
                    placeholder={t.writeHere}
                    style={{width: '100%'}}
                    onChange={(e) => {
                      const val = e.target.value;
                      setD(
                        (draft) => {
                          draft.win = val;
                        },
                        day,
                        1000,
                      );
                    }}
                  />
                </section>
              </>
            )}

            {TABS[tab] === 'صحتي' && (
              <>
                <section className="card">
                  <h2>{t.waterTitle}</h2>
                  <WaterGlass
                    t={t}
                    water={d.water || 0}
                    pourTick={pourTick}
                    onSetWater={handleWaterSet}
                  />
                  <div className="water-actions">
                    <button type="button" onClick={() => handleWaterDelta(1)}>
                      {t.plusCup}
                    </button>
                    <button type="button" onClick={() => handleWaterDelta(2)}>
                      {t.plusHalfLiter}
                    </button>
                    <button type="button" onClick={() => handleWaterDelta(-1)}>
                      {t.undo}
                    </button>
                  </div>
                </section>

                <section className="card">
                  <h2>{t.walkTitle}</h2>
                  <div className="row">
                    <button type="button" onClick={() => handleStepDelta(-500)}>
                      −
                    </button>
                    <Dots value={d.steps || 0} />
                    <button type="button" onClick={() => handleStepDelta(500)}>
                      +
                    </button>
                    <span id="ml">{d.steps || 0}</span> {t.stepsWord}
                  </div>
                  <input
                    type="range"
                    id="steps"
                    min={0}
                    max={20000}
                    step={100}
                    value={Math.min(20000, d.steps || 0)}
                    aria-label={t.walkTitle}
                    onInput={(e) => {
                      const target = e.target as HTMLInputElement;
                      const r = target.getBoundingClientRect();
                      if (Date.now() - pointerRef.current.last >= 60) {
                        pointerRef.current.last = Date.now();
                        spark(
                          r.right -
                            12 -
                            ((Number(target.value) - Number(target.min)) /
                              (Number(target.max) - Number(target.min))) *
                              (r.width - 24),
                          r.top + r.height / 2,
                          3,
                          22,
                        );
                      }
                    }}
                    onChange={(e) => handleStepSet(e.target.value)}
                  />
                  <div className="row">
                    <input
                      id="stepsn"
                      inputMode="numeric"
                      value={stepsInput}
                      placeholder={t.stepsExactPlaceholder}
                      onChange={(e) => setStepsInput(e.target.value)}
                      onBlur={(e) => handleStepSet(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleStepSet(stepsInput);
                      }}
                    />
                  </div>
                  <p>{d.walk ? t.walkDone : t.walkHint}</p>
                </section>

                <section className="card">
                  <h2>{t.gymTitle}</h2>
                  <ArcDial
                    t={t}
                    kind="gym"
                    value={d.gymm || 0}
                    onChange={(v) =>
                      setD((draft) => {
                        draft.gymm = v;
                        draft.gym = v > 0;
                      })
                    }
                  />
                  <div className="row">
                    <input
                      id="gymm"
                      inputMode="numeric"
                      value={gymInput}
                      placeholder={t.minsPlaceholder}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGymInput(val);
                        const n = Math.min(600, num(val));
                        setD(
                          (draft) => {
                            draft.gymm = n;
                            draft.gym = n > 0;
                          },
                          day,
                          1000,
                        );
                      }}
                    />
                  </div>
                </section>

                <section className="card">
                  <h2>{t.sleepTitle}</h2>
                  <ArcDial
                    t={t}
                    kind="sleep"
                    value={d.sleep || 0}
                    onChange={(v) =>
                      setD((draft) => {
                        draft.sleep = v;
                      })
                    }
                  />
                  {renderCheckList(['نمت بوقت مناسب'], {
                    'نمت بوقت مناسب': t.sleptOnTime,
                  })}
                  <div className="row">
                    <input
                      id="sleep"
                      inputMode="decimal"
                      value={sleepInput}
                      placeholder={t.hoursPlaceholder}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSleepInput(val);
                        setD(
                          (draft) => {
                            draft.sleep = Math.min(24, num(val));
                          },
                          day,
                          1000,
                        );
                      }}
                    />
                  </div>
                </section>

                <section className="card">
                  <h2>{t.mealsTitle}</h2>
                  {MEALS.map((meal) => (
                    <div key={meal} className="row" style={{marginBottom: '8px'}}>
                      <span>{t.mealNames[meal] ?? meal}</span>
                      <input
                        id={`m${meal}`}
                        value={(d.meals || {})[meal] || ''}
                        placeholder={t.mealPlaceholder}
                        onChange={(e) => {
                          const val = e.target.value;
                          setD(
                            (draft) => {
                              draft.meals = draft.meals || {};
                              draft.meals[meal] = val;
                            },
                            day,
                            1000,
                          );
                        }}
                      />
                    </div>
                  ))}
                </section>

                <section className="card">
                  <h2>{t.selfCareTitle}</h2>
                  {renderCheckList(SELF_CARE, t.selfCareItems)}
                </section>
              </>
            )}

            {TABS[tab] === 'وقتي' && (
              <>
                <section className="card wide">
                  <h2>{t.myTimeToday}</h2>
                  <div className="row">
                    <input
                      id="tl-label"
                      value={timeLabel}
                      placeholder={t.myTimePlaceholder}
                      onChange={(e) => setTimeLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddTimeLog();
                      }}
                    />
                    <input
                      id="tl-amount"
                      inputMode="decimal"
                      value={timeAmount}
                      placeholder={t.durationPlaceholder}
                      style={{maxWidth: '110px'}}
                      onChange={(e) => setTimeAmount(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddTimeLog();
                      }}
                    />
                    <select
                      id="tl-unit"
                      value={timeUnit}
                      onChange={(e) =>
                        setTimeUnit(e.target.value as 'hours' | 'minutes')
                      }
                    >
                      <option value="minutes">{t.minutesLabel}</option>
                      <option value="hours">{t.hoursLabel}</option>
                    </select>
                    <button type="button" onClick={handleAddTimeLog}>
                      {t.add}
                    </button>
                  </div>

                  {(d.timeLogs || []).length > 0 ? (
                    <div style={{marginTop: '12px'}}>
                      {(d.timeLogs || []).map((entry, i) => (
                        <div
                          key={`${entry.label}-${i}`}
                          className="row"
                          style={{marginTop: '8px'}}
                        >
                          <span style={{flex: 1}}>
                            {entry.label}: {formatMinutes(entry.minutes)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTimeLog(i)}
                          >
                            {t.delete}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{marginBottom: 0, opacity: 0.9}}>
                      {t.myTimeEmpty}
                    </p>
                  )}
                </section>

                <section className="card">
                  <h2>{t.totalMyTime}</h2>
                  <div className="big">
                    {d.study} {t.hoursUnit}
                  </div>
                  <Bar percent={(d.study / (meta.studyGoal || 3)) * 100} />
                  <div className="row">
                    <button
                      type="button"
                      onClick={() =>
                        setD((draft) => {
                          draft.study = Math.min(
                            24,
                            Math.max(0, +(draft.study + 0.5).toFixed(2)),
                          );
                        })
                      }
                    >
                      {t.plusHalfHour}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setD((draft) => {
                          draft.study = Math.min(
                            24,
                            Math.max(0, +(draft.study + 1).toFixed(2)),
                          );
                        })
                      }
                    >
                      {t.plusHour}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setD((draft) => {
                          draft.study = Math.max(
                            0,
                            +(draft.study - 0.5).toFixed(2),
                          );
                        })
                      }
                    >
                      {t.minusHalfHour}
                    </button>
                  </div>
                </section>

                <section className="card">
                  <h2>{t.dailyGoalTitle}</h2>
                  <div className="row">
                    <input
                      id="sg"
                      inputMode="decimal"
                      value={studyGoalInput}
                      placeholder={t.hoursUnit}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStudyGoalInput(val);
                        setM((m) => {
                          m.studyGoal = num(val) || 3;
                        }, 1000);
                      }}
                    />
                    <span>{t.hoursUnit}</span>
                  </div>
                  <p>
                    {t.thisWeekTotal(
                      +weekKeys
                        .reduce((s, k) => s + (getDay(data, k).study || 0), 0)
                        .toFixed(1),
                    )}
                  </p>
                </section>
              </>
            )}

            {TABS[tab] === 'فلوسي' && (
              <>
                <section className="card">
                  <h2>{t.remainingMonthTitle}</h2>
                  <div className="big" dir="ltr" style={{textAlign: 'start'}}>
                    {+left.toFixed(2)}
                  </div>
                  <p>{t.moneySummary(income, expense, saving)}</p>
                </section>

                <section className="card">
                  <h2>{t.savingsGoalTitle}</h2>
                  <input
                    id="sv"
                    inputMode="decimal"
                    value={saveGoalInput}
                    placeholder={t.targetAmountPlaceholder}
                    style={{width: '100%'}}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSaveGoalInput(val);
                      setM((m) => {
                        m.saveGoal = num(val);
                      }, 1000);
                    }}
                  />
                  <Bar
                    percent={
                      meta.saveGoal ? (allSavings / meta.saveGoal) * 100 : 0
                    }
                  />
                  <p>
                    {t.savingsProgress(
                      allSavings,
                      Math.max(0, (meta.saveGoal || 0) - allSavings),
                    )}
                  </p>
                </section>

                <section className="card wide">
                  <h2>{t.logAmountTitle}</h2>
                  <div className="row">
                    <select
                      id="tk"
                      value={txKind}
                      onChange={(e) => setTxKind(e.target.value as TxKind)}
                    >
                      <option value="مصروف">{t.txKinds['مصروف']}</option>
                      <option value="دخل">{t.txKinds['دخل']}</option>
                      <option value="ادخار">{t.txKinds['ادخار']}</option>
                    </select>
                    <input
                      id="ta"
                      inputMode="decimal"
                      value={txAmount}
                      placeholder={t.amountPlaceholder}
                      onChange={(e) => setTxAmount(e.target.value)}
                    />
                    <input
                      id="tn"
                      value={txNote}
                      placeholder={t.txNotePlaceholder}
                      onChange={(e) => setTxNote(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddTx();
                      }}
                    />
                    <button type="button" onClick={handleAddTx}>
                      {t.recordBtn}
                    </button>
                  </div>
                  {(d.tx || []).map((a, i) => (
                    <div key={i} className="row" style={{marginTop: '8px'}}>
                      <span style={{flex: 1}}>
                        {t.txKinds[a.k] ?? a.k}: {a.n} {a.note || ''}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setD((draft) => {
                            draft.tx.splice(i, 1);
                          })
                        }
                      >
                        {t.delete}
                      </button>
                    </div>
                  ))}
                </section>
              </>
            )}

            {TABS[tab] === 'يومياتي' && (
              <>
                <section className="card wide">
                  <h2>{t.moodTitle}</h2>
                  <div className="mood-orbs-grid">
                    {MOOD_ORB_SPECS.map((spec) => {
                      const activeMood = normalizeMoodKey(d.mood);
                      const isSelected = activeMood === spec.key;
                      return (
                        <button
                          key={spec.key}
                          type="button"
                          className={`mood-orb-btn${isSelected ? ' is-selected' : ''}`}
                          aria-pressed={isSelected}
                          onClick={() =>
                            setD((draft) => {
                              draft.mood = spec.key;
                            })
                          }
                        >
                          <MoodOrb mood={spec.key} size={46} />
                          <span className="mood-orb-label">
                            {t.moodLabels[spec.key]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <SayCard
                  t={t}
                  heard={heard}
                  onChangeHeard={setHeard}
                  onSubmit={handleTell}
                  buttonLabel={t.sayMarkHabits}
                  placeholder={t.sayPlaceholderDiary}
                  hasDictation={hasSpeech}
                  listening={listening}
                  onToggleMic={toggleMic}
                  noMicHint={t.micHintDiary}
                >
                  <p style={{whiteSpace: 'pre-wrap'}}>{d.journal}</p>
                </SayCard>

                <section className="card">
                  <h2>{t.tomorrowPlanTitle}</h2>
                  <textarea
                    id="plan"
                    value={d.plan || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setD(
                        (draft) => {
                          draft.plan = val;
                        },
                        day,
                        1000,
                      );
                    }}
                  />
                </section>
              </>
            )}

            {TABS[tab] === 'أهدافي' && (
              <>
                {meta.goals.map((g, i) => (
                  <section key={`${g[0]}-${i}`} className="card">
                    <h2>{g[0]}</h2>
                    <div className="big">
                      {g[1]}
                      {pctSign}
                    </div>
                    <Bar percent={g[1]} />
                    <div className="row">
                      <button
                        type="button"
                        onClick={() =>
                          setM((m) => {
                            m.goals[i][1] = Math.max(
                              0,
                              Math.min(100, m.goals[i][1] + 5),
                            );
                          })
                        }
                      >
                        + 5{pctSign}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setM((m) => {
                            m.goals[i][1] = Math.max(
                              0,
                              Math.min(100, m.goals[i][1] - 5),
                            );
                          })
                        }
                      >
                        − 5{pctSign}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setM((m) => {
                            m.goals.splice(i, 1);
                          })
                        }
                      >
                        {t.delete}
                      </button>
                    </div>
                  </section>
                ))}

                <section className="card wide">
                  <h2>{t.newGoalTitle}</h2>
                  <div className="row">
                    <input
                      id="ng"
                      value={newGoal}
                      placeholder={t.writeGoalPlaceholder}
                      onChange={(e) => setNewGoal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddGoal();
                      }}
                    />
                    <button type="button" onClick={handleAddGoal}>
                      {t.add}
                    </button>
                  </div>
                </section>
              </>
            )}

            {TABS[tab] === 'المكافآت' && (
              <>
                <section className="card wide">
                  <h2>{t.monthlyPointsTitle}</h2>
                  <div className="big">{monthPoints}</div>
                  <p>{t.pointsFormula}</p>
                </section>

                {REWARDS.map(([name, cost]) => (
                  <section key={name} className="card">
                    <h2>{t.rewardNames[name] ?? name}</h2>
                    <Bar percent={(monthPoints / cost) * 100} />
                    <p>
                      {monthPoints >= cost
                        ? t.rewardEarned
                        : t.rewardRemaining(cost - monthPoints)}
                    </p>
                  </section>
                ))}
              </>
            )}

            {TABS[tab] === 'المراجعة' && (
              <>
                <section className="card wide">
                  <h2>{t.weeklyReviewTitle}</h2>
                  {WEEKLY_CHECKS.map((item) => {
                    const active = !!weekReviewDay.done?.[item];
                    return (
                      <div key={item} style={{marginBottom: '8px'}}>
                        <button
                          type="button"
                          className={active ? 'on' : undefined}
                          onClick={() =>
                            setD((draft) => {
                              draft.done = draft.done || {};
                              draft.done[item] = !draft.done[item];
                            }, weekStartKey)
                          }
                        >
                          {active ? '◉ ' : '○ '}
                          {t.weeklyChecks[item] ?? item}
                        </button>
                      </div>
                    );
                  })}
                  <p>{t.lifeBalance}</p>
                  <div className="row">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={weekReviewDay.bal === n ? 'on' : undefined}
                        onClick={() =>
                          setD((draft) => {
                            draft.bal = n;
                          }, weekStartKey)
                        }
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </section>
                {renderReviewCard(t.thisWeek, weekKeys)}
                {renderReviewCard(t.thisMonth, monthKeys)}
              </>
            )}

            {TABS[tab] === 'ديني' && (
              <Suspense fallback={null}>
                <DeenSection
                  t={t}
                  done={d.done || {}}
                  onToggleKey={(key, value) =>
                    setD((draft) => {
                      draft.done = draft.done || {};
                      draft.done[key] =
                        typeof value === 'boolean' ? value : !draft.done[key];
                    })
                  }
                />
              </Suspense>
            )}
          </div>

          <div className="backup-bar">
            <button type="button" onClick={handleExportBackup}>
              {t.backupExport}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              {t.backupImport}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden-input"
              onChange={handleImportBackup}
            />
          </div>
        </>
      )}

      <nav className="bottom-nav" aria-label={t.appName}>
        <button
          type="button"
          className={`bottom-nav-btn${rootView === 'planner' ? ' is-active' : ''}`}
          aria-current={rootView === 'planner' ? 'page' : undefined}
          onClick={() => selectRootView('planner')}
        >
          <BookOpen size={20} aria-hidden="true" />
          <span>{t.navPlanner}</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn${rootView === 'timer' ? ' is-active' : ''}`}
          aria-current={rootView === 'timer' ? 'page' : undefined}
          onClick={() => selectRootView('timer')}
        >
          <Clock size={20} aria-hidden="true" />
          <span>{t.navTimer}</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn${rootView === 'me' ? ' is-active' : ''}`}
          aria-current={rootView === 'me' ? 'page' : undefined}
          onClick={() => selectRootView('me')}
        >
          <UserRound size={20} aria-hidden="true" />
          <span>{t.navMe}</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn${rootView === 'progress' ? ' is-active' : ''}`}
          aria-current={rootView === 'progress' ? 'page' : undefined}
          onClick={() => selectRootView('progress')}
        >
          <Award size={20} aria-hidden="true" />
          <span>{t.navProgress}</span>
        </button>
      </nav>

      {habitModal && (
        <HabitEditorModal
          t={t}
          mode={habitModal.mode}
          initialConfig={
            habitModal.mode === 'edit'
              ? {
                  ...getHabitConfig(habitModal.id, meta.habitConfigs),
                  name: displayHabit(habitModal.id),
                }
              : {name: '', icon: 'sparkles'}
          }
          onClose={() => setHabitModal(null)}
          onSave={handleSaveHabitModal}
          onRequestDelete={
            habitModal.mode === 'edit'
              ? () => setHabitToDelete(habitModal.id)
              : undefined
          }
        />
      )}

      {habitToDelete && (
        <HabitDeleteConfirmModal
          t={t}
          habitName={displayHabit(habitToDelete)}
          habitIcon={getHabitConfig(habitToDelete, meta.habitConfigs).icon}
          onCancel={() => setHabitToDelete(null)}
          onConfirm={handleConfirmDeleteHabit}
        />
      )}

      <UpdatePrompt
        message={t.updateAvailableMsg}
        buttonLabel={t.updateBtnLabel}
      />
      <OfflineIndicator text={t.offlineToast} />
    </main>
  );
}
