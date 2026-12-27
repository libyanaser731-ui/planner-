import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Flame,
  Trophy,
} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {
  ADHKAR_AM_KEY,
  ADHKAR_PM_KEY,
  DEEN_CHECKLIST,
} from '../lib/adhkar';
import type {TranslationDict} from '../lib/i18n';
import {
  at,
  formatPlannerDate,
  getDay,
  getHabitConfig,
  getMeta,
  getRange,
  isAutoDone,
  iso,
  normalizeMoodKey,
  shift,
  type DayData,
  type MoodKey,
  type PlannerMeta,
  type PlannerStore,
} from '../lib/planner';
import {HabitIcon} from './HabitManagerModal';
import {MoodOrb} from './MoodOrb';

interface ProgressPageProps {
  t: TranslationDict;
  locale: string;
  dir: 'rtl' | 'ltr';
  data: PlannerStore;
}

interface DayBreakdown {
  hasData: boolean;
  mood: MoodKey | '';
  qualifiesForStreak: boolean;
  deenDone: number;
  deenTotal: number;
  deenPct: number;
  deenItems: Array<{key: string; label: string; done: boolean}>;
  healthDone: number;
  healthTotal: number;
  healthPct: number;
  healthItems: Array<{key: string; label: string; value: string; done: boolean}>;
  tasksDone: number;
  tasksTotal: number;
  tasksPct: number;
  habitItems: Array<{key: string; name: string; icon: string; done: boolean; detail?: string}>;
  taskItems: Array<{key: string; text: string; done: boolean}>;
  focusMinutes: number;
  studyPct: number;
}

function rawDayExists(data: PlannerStore, dayKey: string): boolean {
  const rec = data[`d-${dayKey}`];
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return false;
  const d = rec as Partial<DayData>;
  const hasDone = !!d.done && Object.values(d.done).some(Boolean);
  const hasProgress =
    !!d.habitProgress && Object.values(d.habitProgress).some((v) => v > 0);
  const hasTasks =
    Array.isArray(d.tasks) && d.tasks.some((tk) => !!tk?.t?.trim() || !!tk?.ok);
  const hasHealth =
    (d.water || 0) > 0 ||
    !!d.walk ||
    (d.steps || 0) > 0 ||
    (d.sleep || 0) > 0 ||
    !!d.gym ||
    (d.gymm || 0) > 0;
  const hasFocus = (d.focusMinutes || 0) > 0;
  const hasMood = !!normalizeMoodKey(d.mood);
  const hasText = !!(d.journal?.trim() || d.plan?.trim() || d.win?.trim());
  return hasDone || hasProgress || hasTasks || hasHealth || hasFocus || hasMood || hasText;
}

function computeDayBreakdown(
  data: PlannerStore,
  meta: PlannerMeta,
  dayKey: string,
  t: TranslationDict,
  studyTargetMins: number,
): DayBreakdown {
  const hasData = rawDayExists(data, dayKey);
  if (!hasData) {
    return {
      hasData: false,
      mood: '',
      qualifiesForStreak: false,
      deenDone: 0,
      deenTotal: 0,
      deenPct: 0,
      deenItems: [],
      healthDone: 0,
      healthTotal: 0,
      healthPct: 0,
      healthItems: [],
      tasksDone: 0,
      tasksTotal: 0,
      tasksPct: 0,
      habitItems: [],
      taskItems: [],
      focusMinutes: 0,
      studyPct: 0,
    };
  }

  const d = getDay(data, dayKey);
  const doneMap = d.done || {};
  const mood = normalizeMoodKey(d.mood);

  // Deen (Faith): Morning & Evening Adhkar + 7 checklist items
  const deenItems: Array<{key: string; label: string; done: boolean}> = [
    {key: ADHKAR_AM_KEY, label: t.adhkarMorning, done: !!doneMap[ADHKAR_AM_KEY]},
    {key: ADHKAR_PM_KEY, label: t.adhkarEvening, done: !!doneMap[ADHKAR_PM_KEY]},
    ...DEEN_CHECKLIST.map((item) => ({
      key: item.key,
      label: t.deenItems[item.key] ?? item.label,
      done: !!doneMap[item.key],
    })),
  ];
  const deenDone = deenItems.filter((i) => i.done).length;
  const deenTotal = deenItems.length;
  const deenPct = deenTotal ? Math.round((deenDone / deenTotal) * 100) : 0;

  // Health: Water, Walking, Sleep, Workout (respecting edited goals if present)
  const waterGoal = meta.habitConfigs?.['ماء']?.target || 8;
  const walkGoal = meta.habitConfigs?.['المشي']?.target || 6000;
  const sleepGoal = meta.habitConfigs?.['ساعات النوم']?.target || 7;
  const waterDone = (d.water || 0) >= waterGoal;
  const walkDone = (d.steps || 0) > 0 ? (d.steps || 0) >= walkGoal : !!d.walk;
  const sleepDone = (d.sleep || 0) >= sleepGoal;
  const gymDone = !!d.gym || (d.gymm || 0) > 0;
  const healthItems = [
    {
      key: 'water',
      label: t.progHealthWater,
      value: `${d.water || 0} / ${waterGoal}`,
      done: waterDone,
    },
    {
      key: 'walk',
      label: t.progHealthWalk,
      value:
        (d.steps || 0) > 0
          ? `${d.steps} / ${walkGoal}`
          : walkDone
            ? '✓'
            : '—',
      done: walkDone,
    },
    {
      key: 'sleep',
      label: t.progHealthSleep,
      value: `${d.sleep || 0} / ${sleepGoal} ${t.reviewStats.hr}`,
      done: sleepDone,
    },
    {
      key: 'gym',
      label: t.progHealthGym,
      value: (d.gymm || 0) > 0 ? `${d.gymm} ${t.reviewStats.min}` : gymDone ? '✓' : '—',
      done: gymDone,
    },
  ];
  const healthDone = healthItems.filter((i) => i.done).length;
  const healthTotal = healthItems.length;
  const healthPct = Math.round((healthDone / healthTotal) * 100);

  // Habits & Tasks
  const habitItems = meta.habits.map((h) => {
    const cfg = getHabitConfig(h, meta.habitConfigs);
    const displayName =
      meta.habitConfigs?.[h]?.name?.trim() || t.habitLabels[h] || h;
    const isDone = isAutoDone(h, d, meta.habitConfigs);
    const curVal =
      h === 'ماء'
        ? d.water || 0
        : h === 'المشي'
          ? d.steps || 0
          : h === 'ساعات النوم'
            ? d.sleep || 0
            : d.habitProgress?.[h] || 0;
    const detail =
      cfg.target && cfg.target > 0
        ? `${curVal} / ${cfg.target}${cfg.unit ? ` ${cfg.unit}` : ''}`
        : undefined;
    return {key: h, name: displayName, icon: cfg.icon, done: isDone, detail};
  });

  const taskItems = (d.tasks || [])
    .map((tk, idx) => ({
      key: `task-${idx}`,
      text: (tk?.t || '').trim(),
      done: !!tk?.ok,
    }))
    .filter((tk) => tk.text.length > 0);

  const tasksDone =
    habitItems.filter((h) => h.done).length +
    taskItems.filter((tk) => tk.done).length;
  const tasksTotal = habitItems.length + taskItems.length;
  const tasksPct = tasksTotal ? Math.round((tasksDone / tasksTotal) * 100) : 0;

  // Study (Focus Timer minutes saved for this day)
  const focusMinutes = Math.max(0, Math.round(d.focusMinutes || 0));
  const studyPct =
    focusMinutes > 0
      ? Math.min(100, Math.round((focusMinutes / Math.max(1, studyTargetMins)) * 100))
      : 0;

  // Streak qualification: at least half (50%) of the day's habits & non-empty tasks completed
  const qualifiesForStreak = tasksTotal > 0 && tasksDone / tasksTotal >= 0.5;

  return {
    hasData: true,
    mood,
    qualifiesForStreak,
    deenDone,
    deenTotal,
    deenPct,
    deenItems,
    healthDone,
    healthTotal,
    healthPct,
    healthItems,
    tasksDone,
    tasksTotal,
    tasksPct,
    habitItems,
    taskItems,
    focusMinutes,
    studyPct,
  };
}

export const ProgressPage: React.FC<ProgressPageProps> = ({
  t,
  locale,
  dir,
  data,
}) => {
  const todayStr = useMemo(() => iso(new Date()), []);
  const [chartRange, setChartRange] = useState<'week' | 'month'>('week');
  const [viewMonth, setViewMonth] = useState(() => todayStr.slice(0, 7)); // YYYY-MM
  const [selectedDay, setSelectedDay] = useState(() => todayStr);

  const meta = useMemo(() => getMeta(data), [data]);
  const studyTargetMins = useMemo(
    () => Math.max(60, Math.round((meta.studyGoal || 1) * 60)),
    [meta.studyGoal],
  );

  // All real saved day keys in ascending order
  const savedDayKeys = useMemo(
    () =>
      Object.keys(data)
        .filter((k) => k.startsWith('d-') && rawDayExists(data, k.slice(2)))
        .map((k) => k.slice(2))
        .sort(),
    [data],
  );

  // Precompute breakdowns for every saved day (fast, purely from loaded data)
  const breakdownMap = useMemo(() => {
    const map = new Map<string, DayBreakdown>();
    for (const key of savedDayKeys) {
      map.set(key, computeDayBreakdown(data, meta, key, t, studyTargetMins));
    }
    return map;
  }, [savedDayKeys, data, meta, t, studyTargetMins]);

  // Current streak & best streak (day counts if >= 50% of its habits+tasks done)
  const {currentStreak, bestStreak} = useMemo(() => {
    const qualifies = (k: string) => breakdownMap.get(k)?.qualifiesForStreak === true;

    // Current streak: start from today, or yesterday if today isn't completed yet
    let cur = 0;
    let cursor = todayStr;
    if (!qualifies(cursor)) {
      cursor = shift(cursor, -1);
    }
    while (qualifies(cursor) && cur < 4000) {
      cur++;
      cursor = shift(cursor, -1);
    }

    // Best streak across all saved days
    let best = 0;
    let run = 0;
    let prevKey = '';
    for (const key of savedDayKeys) {
      if (qualifies(key)) {
        if (prevKey && shift(prevKey, 1) === key) {
          run++;
        } else {
          run = 1;
        }
        if (run > best) best = run;
        prevKey = key;
      } else {
        run = 0;
        prevKey = '';
      }
    }

    return {currentStreak: cur, bestStreak: best};
  }, [breakdownMap, savedDayKeys, todayStr]);

  // Chart days for weekly (current week around today/selectedDay) or monthly (viewMonth)
  const chartDays = useMemo(() => {
    if (chartRange === 'week') {
      return getRange(todayStr, false);
    }
    return getRange(`${viewMonth}-15`, true);
  }, [chartRange, todayStr, viewMonth]);

  const chartStats = useMemo(() => {
    const active = chartDays
      .map((k) => breakdownMap.get(k))
      .filter((b): b is DayBreakdown => !!b && b.hasData);
    if (active.length === 0) {
      return {hasAny: false, avgDeen: 0, avgHealth: 0, avgTasks: 0, totalStudyMins: 0};
    }
    const avg = (fn: (b: DayBreakdown) => number) =>
      Math.round(active.reduce((s, b) => s + fn(b), 0) / active.length);
    return {
      hasAny: true,
      avgDeen: avg((b) => b.deenPct),
      avgHealth: avg((b) => b.healthPct),
      avgTasks: avg((b) => b.tasksPct),
      totalStudyMins: active.reduce((s, b) => s + b.focusMinutes, 0),
    };
  }, [chartDays, breakdownMap]);

  // Monthly calendar grid cells
  const {monthLabel, weekdayLabels, calendarCells} = useMemo(() => {
    const [y, m] = viewMonth.split('-').map(Number);
    const firstDate = new Date(y, m - 1, 1, 12, 0);
    const daysInMonth = new Date(y, m, 0).getDate();
    const startOffset = firstDate.getDay(); // 0 = Sunday

    const mLabel = firstDate.toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric',
    });

    const wLabels: string[] = [];
    for (let i = 0; i < 7; i++) {
      const wd = new Date(2026, 0, 4 + i, 12, 0); // Jan 4 2026 is Sunday
      wLabels.push(wd.toLocaleDateString(locale, {weekday: 'narrow'}));
    }

    const cells: Array<{dayKey: string | null; dayNum: number}> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({dayKey: null, dayNum: 0});
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dayKey: `${viewMonth}-${String(d).padStart(2, '0')}`,
        dayNum: d,
      });
    }
    return {monthLabel: mLabel, weekdayLabels: wLabels, calendarCells: cells};
  }, [viewMonth, locale]);

  const shiftMonth = (delta: number) => {
    const [y, m] = viewMonth.split('-').map(Number);
    const next = new Date(y, m - 1 + delta, 1, 12, 0);
    setViewMonth(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`,
    );
  };

  const selectedBreakdown = breakdownMap.get(selectedDay);
  const pctSign = dir === 'rtl' ? '٪' : '%';

  return (
    <div className="progress-page">
      {/* 1. Streak Counter Card with Flame & Best Streak */}
      <section className="card prog-streak-card" aria-labelledby="streak-heading">
        <div className="prog-streak-main">
          <div className={`prog-flame-wrap${currentStreak > 0 ? ' is-lit' : ''}`}>
            <Flame size={34} aria-hidden="true" />
          </div>
          <div className="prog-streak-info">
            <span id="streak-heading" className="prog-streak-label">
              {t.progStreakTitle}
            </span>
            <div className="prog-streak-number">
              <strong>{currentStreak}</strong>
              <span>{t.progStreakDays}</span>
            </div>
          </div>
        </div>
        <div className="prog-best-badge">
          <Trophy size={16} aria-hidden="true" />
          <span>
            {t.progBestStreak}: <strong>{bestStreak}</strong>
          </span>
        </div>
        <p className="prog-streak-hint">{t.progStreakRuleHint}</p>
      </section>

      {/* 2. Weekly & Monthly Commitment Chart */}
      <section className="card prog-chart-card">
        <div className="prog-card-head">
          <h2>{t.progChartTitle}</h2>
          <div className="prog-range-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={chartRange === 'week'}
              className={chartRange === 'week' ? 'on' : undefined}
              onClick={() => setChartRange('week')}
            >
              {t.progWeekly}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartRange === 'month'}
              className={chartRange === 'month' ? 'on' : undefined}
              onClick={() => setChartRange('month')}
            >
              {t.progMonthly}
            </button>
          </div>
        </div>

        {/* Category color legend & real averages */}
        <div className="prog-legend">
          <span className="prog-legend-item">
            <i className="prog-dot is-deen" />
            {t.progCatDeen}
            {chartStats.hasAny && <b>{chartStats.avgDeen}{pctSign}</b>}
          </span>
          <span className="prog-legend-item">
            <i className="prog-dot is-health" />
            {t.progCatHealth}
            {chartStats.hasAny && <b>{chartStats.avgHealth}{pctSign}</b>}
          </span>
          <span className="prog-legend-item">
            <i className="prog-dot is-tasks" />
            {t.progCatTasks}
            {chartStats.hasAny && <b>{chartStats.avgTasks}{pctSign}</b>}
          </span>
          <span className="prog-legend-item">
            <i className="prog-dot is-study" />
            {t.progCatStudy}
            {chartStats.hasAny && <b>{chartStats.totalStudyMins} {t.reviewStats.min}</b>}
          </span>
        </div>

        {!chartStats.hasAny ? (
          <div className="prog-empty-box">{t.progChartEmpty}</div>
        ) : (
          <div
            className={`prog-chart-scroll${chartRange === 'month' ? ' is-month' : ''}`}
          >
            <div className={`prog-bars-grid${chartRange === 'month' ? ' is-month' : ''}`}>
              {chartDays.map((dayKey) => {
                const b = breakdownMap.get(dayKey);
                const dayNum = Number(dayKey.slice(8, 10));
                const shortLabel =
                  chartRange === 'week'
                    ? at(dayKey).toLocaleDateString(locale, {weekday: 'narrow'})
                    : String(dayNum);
                const isSel = selectedDay === dayKey;
                return (
                  <button
                    key={dayKey}
                    type="button"
                    className={`prog-bar-col${isSel ? ' is-selected' : ''}${!b ? ' is-empty' : ''}`}
                    title={
                      b
                        ? `${dayKey} — ${t.progCatDeen}: ${b.deenPct}%, ${t.progCatHealth}: ${b.healthPct}%, ${t.progCatTasks}: ${b.tasksPct}%, ${t.progCatStudy}: ${b.focusMinutes}m`
                        : dayKey
                    }
                    onClick={() => setSelectedDay(dayKey)}
                  >
                    <span className="prog-bar-group">
                      {b ? (
                        <>
                          <i
                            className="prog-bar is-deen"
                            style={{height: `${Math.max(b.deenPct > 0 ? 8 : 0, b.deenPct)}%`}}
                          />
                          <i
                            className="prog-bar is-health"
                            style={{height: `${Math.max(b.healthPct > 0 ? 8 : 0, b.healthPct)}%`}}
                          />
                          <i
                            className="prog-bar is-tasks"
                            style={{height: `${Math.max(b.tasksPct > 0 ? 8 : 0, b.tasksPct)}%`}}
                          />
                          <i
                            className="prog-bar is-study"
                            style={{height: `${Math.max(b.studyPct > 0 ? 8 : 0, b.studyPct)}%`}}
                          />
                        </>
                      ) : null}
                    </span>
                    <span className="prog-bar-label">{shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. Monthly Mood Calendar */}
      <section className="card prog-cal-card">
        <div className="prog-cal-head">
          <h2>{t.progCalendarTitle}</h2>
          <div className="prog-cal-nav">
            <button
              type="button"
              className="prog-cal-nav-btn"
              aria-label={t.prev}
              onClick={() => shiftMonth(-1)}
            >
              {dir === 'rtl' ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
            <strong className="prog-cal-month">{monthLabel}</strong>
            <button
              type="button"
              className="prog-cal-nav-btn"
              aria-label={t.next}
              onClick={() => shiftMonth(1)}
            >
              {dir === 'rtl' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          </div>
        </div>

        <div className="prog-cal-weekdays">
          {weekdayLabels.map((lbl, idx) => (
            <span key={idx}>{lbl}</span>
          ))}
        </div>

        <div className="prog-cal-grid">
          {calendarCells.map((cell, idx) => {
            if (!cell.dayKey) {
              return <div key={`pad-${idx}`} className="prog-cal-cell is-pad" />;
            }
            const b = breakdownMap.get(cell.dayKey);
            const isSel = selectedDay === cell.dayKey;
            const isToday = cell.dayKey === todayStr;
            return (
              <button
                key={cell.dayKey}
                type="button"
                className={[
                  'prog-cal-cell',
                  b ? 'has-data' : 'is-empty',
                  b?.qualifiesForStreak ? 'is-streak' : '',
                  isToday ? 'is-today' : '',
                  isSel ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelectedDay(cell.dayKey!)}
                aria-pressed={isSel}
              >
                <span className="prog-cal-num">{cell.dayNum}</span>
                {b?.mood ? (
                  <MoodOrb mood={b.mood} size={24} />
                ) : (
                  <span className="prog-cal-orb-spacer" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Selected Day Details & Committed vs Uncommitted Checklist */}
      <section className="card prog-details-card">
        <div className="prog-details-head">
          <div>
            <h2>{t.progDayDetailsTitle}</h2>
            <p className="prog-details-date">
              {formatPlannerDate(selectedDay, locale)}
            </p>
          </div>
          {selectedBreakdown?.mood ? (
            <div className="prog-details-mood">
              <MoodOrb mood={selectedBreakdown.mood} size={42} />
              <span>{t.moodLabels[selectedBreakdown.mood]}</span>
            </div>
          ) : selectedBreakdown ? (
            <span className="prog-details-nomood">{t.progNoMood}</span>
          ) : null}
        </div>

        {!selectedBreakdown ? (
          <div className="prog-empty-box">{t.progDayEmpty}</div>
        ) : (
          <div className="prog-details-groups">
            {/* Study / Focus Minutes */}
            <div className="prog-group is-study">
              <div className="prog-group-head">
                <span>
                  <i className="prog-dot is-study" />
                  {t.progCatStudy}
                </span>
                <b>{t.progFocusMinsLabel(selectedBreakdown.focusMinutes)}</b>
              </div>
            </div>

            {/* Habits & Tasks */}
            <div className="prog-group is-tasks">
              <div className="prog-group-head">
                <span>
                  <i className="prog-dot is-tasks" />
                  {t.progCatTasks}
                </span>
                <b>{t.progDoneCount(selectedBreakdown.tasksDone, selectedBreakdown.tasksTotal)}</b>
              </div>
              <div className="prog-check-list">
                {selectedBreakdown.habitItems.map((item) => (
                  <div
                    key={item.key}
                    className={`prog-check-row${item.done ? ' is-done' : ''}`}
                  >
                    {item.done ? (
                      <CheckCircle2 size={17} className="prog-chk-ic" aria-hidden="true" />
                    ) : (
                      <Circle size={17} className="prog-chk-ic" aria-hidden="true" />
                    )}
                    <span className="prog-chk-icon">
                      <HabitIcon icon={item.icon} size={14} />
                    </span>
                    <span className="prog-chk-label">{item.name}</span>
                    {item.detail && <span className="prog-chk-meta">{item.detail}</span>}
                  </div>
                ))}
                {selectedBreakdown.taskItems.map((tk) => (
                  <div
                    key={tk.key}
                    className={`prog-check-row${tk.done ? ' is-done' : ''}`}
                  >
                    {tk.done ? (
                      <CheckCircle2 size={17} className="prog-chk-ic" aria-hidden="true" />
                    ) : (
                      <Circle size={17} className="prog-chk-ic" aria-hidden="true" />
                    )}
                    <span className="prog-chk-label">{tk.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Health */}
            <div className="prog-group is-health">
              <div className="prog-group-head">
                <span>
                  <i className="prog-dot is-health" />
                  {t.progCatHealth}
                </span>
                <b>{t.progDoneCount(selectedBreakdown.healthDone, selectedBreakdown.healthTotal)}</b>
              </div>
              <div className="prog-check-list">
                {selectedBreakdown.healthItems.map((item) => (
                  <div
                    key={item.key}
                    className={`prog-check-row${item.done ? ' is-done' : ''}`}
                  >
                    {item.done ? (
                      <CheckCircle2 size={17} className="prog-chk-ic" aria-hidden="true" />
                    ) : (
                      <Circle size={17} className="prog-chk-ic" aria-hidden="true" />
                    )}
                    <span className="prog-chk-label">{item.label}</span>
                    <span className="prog-chk-meta">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Deen (Faith) */}
            <div className="prog-group is-deen">
              <div className="prog-group-head">
                <span>
                  <i className="prog-dot is-deen" />
                  {t.progCatDeen}
                </span>
                <b>{t.progDoneCount(selectedBreakdown.deenDone, selectedBreakdown.deenTotal)}</b>
              </div>
              <div className="prog-check-list">
                {selectedBreakdown.deenItems.map((item) => (
                  <div
                    key={item.key}
                    className={`prog-check-row${item.done ? ' is-done' : ''}`}
                  >
                    {item.done ? (
                      <CheckCircle2 size={17} className="prog-chk-ic" aria-hidden="true" />
                    ) : (
                      <Circle size={17} className="prog-chk-ic" aria-hidden="true" />
                    )}
                    <span className="prog-chk-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
