import {
  Apple,
  BookOpen,
  CheckCircle2,
  Clock,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Heart,
  Leaf,
  Moon,
  Music,
  Palette,
  Smile,
  Sparkles,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import type {TranslationDict} from '../lib/i18n';
import {num, type HabitConfig} from '../lib/planner';

export const HABIT_ICON_KEYS = [
  'droplets',
  'footprints',
  'moon',
  'book',
  'heart',
  'sparkles',
  'sun',
  'apple',
  'dumbbell',
  'coffee',
  'music',
  'leaf',
  'star',
  'check',
  'smile',
  'palette',
  'clock',
  'flame',
] as const;

export type HabitIconKey = (typeof HABIT_ICON_KEYS)[number];

export const HabitIcon: React.FC<{icon: string; size?: number}> = ({
  icon,
  size = 18,
}) => {
  switch (icon) {
    case 'droplets':
      return <Droplets size={size} aria-hidden="true" />;
    case 'footprints':
      return <Footprints size={size} aria-hidden="true" />;
    case 'moon':
      return <Moon size={size} aria-hidden="true" />;
    case 'book':
      return <BookOpen size={size} aria-hidden="true" />;
    case 'heart':
      return <Heart size={size} aria-hidden="true" />;
    case 'sun':
      return <Sun size={size} aria-hidden="true" />;
    case 'apple':
      return <Apple size={size} aria-hidden="true" />;
    case 'dumbbell':
      return <Dumbbell size={size} aria-hidden="true" />;
    case 'coffee':
      return <Coffee size={size} aria-hidden="true" />;
    case 'music':
      return <Music size={size} aria-hidden="true" />;
    case 'leaf':
      return <Leaf size={size} aria-hidden="true" />;
    case 'star':
      return <Star size={size} aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 size={size} aria-hidden="true" />;
    case 'smile':
      return <Smile size={size} aria-hidden="true" />;
    case 'palette':
      return <Palette size={size} aria-hidden="true" />;
    case 'clock':
      return <Clock size={size} aria-hidden="true" />;
    case 'flame':
      return <Flame size={size} aria-hidden="true" />;
    case 'sparkles':
    default:
      return <Sparkles size={size} aria-hidden="true" />;
  }
};

interface HabitEditorModalProps {
  t: TranslationDict;
  mode: 'add' | 'edit';
  initialConfig: HabitConfig;
  onClose: () => void;
  onSave: (config: HabitConfig) => void;
  onRequestDelete?: () => void;
}

export const HabitEditorModal: React.FC<HabitEditorModalProps> = ({
  t,
  mode,
  initialConfig,
  onClose,
  onSave,
  onRequestDelete,
}) => {
  const [name, setName] = useState(initialConfig.name);
  const [icon, setIcon] = useState(initialConfig.icon || 'sparkles');
  const [targetStr, setTargetStr] = useState(
    initialConfig.target && initialConfig.target > 0
      ? String(initialConfig.target)
      : '',
  );
  const [unit, setUnit] = useState(initialConfig.unit || '');

  useEffect(() => {
    setName(initialConfig.name);
    setIcon(initialConfig.icon || 'sparkles');
    setTargetStr(
      initialConfig.target && initialConfig.target > 0
        ? String(initialConfig.target)
        : '',
    );
    setUnit(initialConfig.unit || '');
  }, [initialConfig]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    const rawTarget = targetStr.trim();
    const parsedTarget = rawTarget ? num(rawTarget) : 0;
    const cfg: HabitConfig = {
      name: cleanName.slice(0, 120),
      icon: icon || 'sparkles',
    };
    if (parsedTarget > 0) {
      cfg.target = Math.min(1000000, Math.round(parsedTarget * 10) / 10);
      if (unit.trim()) {
        cfg.unit = unit.trim().slice(0, 32);
      }
    }
    onSave(cfg);
  };

  return (
    <div
      className="install-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
      onClick={onClose}
    >
      <div
        className="install-modal habit-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="habit-modal-head">
          <h2 id="habit-modal-title">
            {mode === 'add' ? t.habitAddTitle : t.habitEditTitle}
          </h2>
          <button
            type="button"
            className="habit-modal-close"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="habit-modal-form">
          <label className="auth-field">
            <span>{t.habitNameLabel}</span>
            <input
              type="text"
              value={name}
              placeholder={t.habitNamePlaceholder}
              maxLength={120}
              autoFocus
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <div className="habit-modal-field">
            <span className="settings-label">{t.habitIconLabel}</span>
            <div className="habit-icon-grid">
              {HABIT_ICON_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`habit-icon-btn${icon === key ? ' on' : ''}`}
                  onClick={() => setIcon(key)}
                  aria-label={key}
                >
                  <HabitIcon icon={key} size={20} />
                </button>
              ))}
            </div>
          </div>

          <div className="habit-goal-row">
            <label className="auth-field" style={{flex: 1}}>
              <span>{t.habitGoalLabel}</span>
              <input
                type="text"
                inputMode="decimal"
                value={targetStr}
                placeholder="8"
                onChange={(e) => setTargetStr(e.target.value)}
              />
            </label>
            <label className="auth-field" style={{flex: 1}}>
              <span>{t.habitUnitLabel}</span>
              <input
                type="text"
                value={unit}
                maxLength={32}
                placeholder={t.habitUnitPlaceholder}
                onChange={(e) => setUnit(e.target.value)}
              />
            </label>
          </div>
          <p className="habit-goal-hint">{t.habitGoalHint}</p>

          <div className="habit-unit-chips">
            {t.habitUnitPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`habit-unit-chip${unit === preset ? ' on' : ''}`}
                onClick={() => setUnit(preset)}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="habit-modal-actions">
            {mode === 'edit' && onRequestDelete && (
              <button
                type="button"
                className="habit-modal-del-btn"
                onClick={onRequestDelete}
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>{t.delete}</span>
              </button>
            )}
            <div className="habit-modal-right-actions">
              <button type="button" onClick={onClose}>
                {t.deleteAccountCancel}
              </button>
              <button
                type="submit"
                className="on"
                disabled={!name.trim()}
              >
                {t.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface HabitDeleteConfirmModalProps {
  t: TranslationDict;
  habitName: string;
  habitIcon: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const HabitDeleteConfirmModal: React.FC<HabitDeleteConfirmModalProps> = ({
  t,
  habitName,
  habitIcon,
  onCancel,
  onConfirm,
}) => (
  <div
    className="install-modal-backdrop"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="habit-del-title"
    onClick={onCancel}
  >
    <div
      className="install-modal habit-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="habit-del-preview">
        <span className="habit-del-icon">
          <HabitIcon icon={habitIcon} size={24} />
        </span>
        <h2 id="habit-del-title">{t.habitDeleteConfirmTitle}</h2>
      </div>
      <p className="delete-modal-msg">{t.habitDeleteConfirmMsg(habitName)}</p>
      <div className="delete-modal-actions">
        <button type="button" onClick={onCancel}>
          {t.deleteAccountCancel}
        </button>
        <button type="button" className="danger-btn" onClick={onConfirm}>
          {t.habitConfirmDeleteBtn}
        </button>
      </div>
    </div>
  </div>
);
