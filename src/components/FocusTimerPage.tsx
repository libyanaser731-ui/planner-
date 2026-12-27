import {
  Coffee,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import type {CompanionId} from '../lib/companions';
import type {TranslationDict, UserPreferences} from '../lib/i18n';
import {num} from '../lib/planner';
import {StudyDeskScene} from './StudyDeskScene';

export type TimerMode = 'focus' | 'break';
export type TimerStatus = 'idle' | 'running' | 'paused';

const PRESETS = [25, 45, 60];

interface FocusTimerPageProps {
  t: TranslationDict;
  preferences: UserPreferences;
  companionId?: CompanionId;
  mode: TimerMode;
  status: TimerStatus;
  durationSec: number;
  remainingSec: number;
  sessionFocusMin: number;
  todayFocusMinutes: number;
  finishMsg: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onDismissFinishMsg: () => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSelectPreset: (minutes: number) => void;
  onSwitchMode: (mode: TimerMode) => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusTimerPage: React.FC<FocusTimerPageProps> = ({
  t,
  preferences,
  companionId,
  mode,
  status,
  durationSec,
  remainingSec,
  sessionFocusMin,
  todayFocusMinutes,
  finishMsg,
  soundEnabled,
  onToggleSound,
  onDismissFinishMsg,
  onStart,
  onPause,
  onReset,
  onSelectPreset,
  onSwitchMode,
}) => {
  const [customInput, setCustomInput] = useState(
    PRESETS.includes(sessionFocusMin) ? '' : String(sessionFocusMin),
  );

  useEffect(() => {
    if (!PRESETS.includes(sessionFocusMin)) {
      setCustomInput(String(sessionFocusMin));
    }
  }, [sessionFocusMin]);

  const progress =
    durationSec > 0
      ? Math.min(100, Math.max(0, ((durationSec - remainingSec) / durationSec) * 100))
      : 0;

  const statusLabel =
    status === 'running'
      ? mode === 'focus'
        ? t.timerStudyingStatus
        : t.timerRestingStatus
      : status === 'paused'
        ? t.timerPausedStatus
        : mode === 'break'
          ? t.timerBreakReadyMsg
          : t.timerReadyStatus;

  const handleApplyCustom = () => {
    const parsed = Math.round(num(customInput));
    if (parsed < 1) return;
    const clamped = Math.min(180, parsed);
    setCustomInput(String(clamped));
    onSelectPreset(clamped);
  };

  return (
    <div className="timer-page">
      <section className="card timer-card" aria-labelledby="timer-title">
        <div className="timer-head-row">
          <h2 id="timer-title" className="timer-heading">
            {t.navTimer}
          </h2>
          <button
            type="button"
            className={`timer-sound-btn${soundEnabled ? ' is-on' : ''}`}
            onClick={onToggleSound}
            aria-label={t.timerSoundLabel}
            title={t.timerSoundLabel}
          >
            {soundEnabled ? (
              <Volume2 size={18} aria-hidden="true" />
            ) : (
              <VolumeX size={18} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Focus / 5-min Break mode toggle */}
        <div className="timer-mode-toggle" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'focus'}
            className={mode === 'focus' ? 'on' : undefined}
            onClick={() => onSwitchMode('focus')}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>{t.timerFocusMode}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'break'}
            className={mode === 'break' ? 'on' : undefined}
            onClick={() => onSwitchMode('break')}
          >
            <Coffee size={15} aria-hidden="true" />
            <span>{t.timerBreakMode}</span>
          </button>
        </div>

        {/* Encouraging completion banner */}
        {finishMsg && (
          <div className="timer-cheer-banner" role="status">
            <span>{finishMsg}</span>
            <button
              type="button"
              className="timer-cheer-close"
              onClick={onDismissFinishMsg}
              aria-label={t.close}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Animated study desk featuring the user's saved character */}
        <StudyDeskScene
          preferences={preferences}
          companionId={companionId}
          mode={mode}
          status={status}
          statusLabel={statusLabel}
        />

        {/* Countdown display & smooth progress bar */}
        <div className="timer-clock-wrap">
          <div className={`timer-clock${mode === 'break' ? ' is-break' : ''}`} dir="ltr">
            {formatClock(remainingSec)}
          </div>
          <div className="timer-progress-track" aria-hidden="true">
            <div
              className={`timer-progress-fill${mode === 'break' ? ' is-break' : ''}`}
              style={{width: `${progress}%`}}
            />
          </div>
        </div>

        {/* Start / Pause / Reset controls */}
        <div className="timer-controls">
          {status === 'running' ? (
            <button
              type="button"
              className="timer-main-btn on"
              onClick={onPause}
            >
              <Pause size={20} aria-hidden="true" />
              <span>{t.timerPause}</span>
            </button>
          ) : (
            <button
              type="button"
              className="timer-main-btn on"
              onClick={onStart}
            >
              <Play size={20} aria-hidden="true" />
              <span>{status === 'paused' ? t.timerResume : t.timerStart}</span>
            </button>
          )}
          <button
            type="button"
            className="timer-reset-btn"
            onClick={onReset}
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span>{t.timerReset}</span>
          </button>
        </div>

        {/* Quick transition link between focus and break */}
        <div className="timer-skip-row">
          <button
            type="button"
            className="timer-skip-btn"
            onClick={() => onSwitchMode(mode === 'focus' ? 'break' : 'focus')}
          >
            {mode === 'focus' ? t.timerSkipToBreak : t.timerSkipToFocus}
          </button>
        </div>
      </section>

      {/* Preset & custom duration picker */}
      <section className="card timer-presets-card">
        <div className="settings-label">{t.timerPresetLabel}</div>
        <div className="timer-presets">
          {PRESETS.map((min) => {
            const selected = mode === 'focus' && sessionFocusMin === min;
            return (
              <button
                key={min}
                type="button"
                className={`timer-preset-btn${selected ? ' on' : ''}`}
                onClick={() => {
                  setCustomInput('');
                  onSelectPreset(min);
                }}
              >
                <strong>{min}</strong>
                <span>{t.timerMinutesUnit}</span>
              </button>
            );
          })}
        </div>

        <div className="timer-custom-row">
          <input
            type="text"
            inputMode="numeric"
            aria-label={t.timerCustomLabel}
            placeholder={t.timerCustomPlaceholder}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApplyCustom();
            }}
          />
          <button
            type="button"
            className="timer-apply-btn"
            onClick={handleApplyCustom}
          >
            {t.timerApply}
          </button>
        </div>
      </section>

      {/* Today's saved focus minutes */}
      <section className="card timer-today-card">
        <div className="timer-today-info">
          <span className="timer-today-label">{t.timerTodayFocus}</span>
          <strong className="timer-today-value">
            {todayFocusMinutes} {t.timerMinutesUnit}
          </strong>
        </div>
        <div className="timer-today-badge" aria-hidden="true">
          <Sparkles size={22} />
        </div>
      </section>
    </div>
  );
};
