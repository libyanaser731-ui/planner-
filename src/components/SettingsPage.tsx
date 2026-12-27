import {sendPasswordResetEmail} from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Candy,
  Cherry,
  ChevronLeft,
  ChevronRight,
  Citrus,
  Cloud,
  Coffee,
  Flower2,
  Globe,
  Heart,
  KeyRound,
  Leaf,
  LogOut,
  MailCheck,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  Trash2,
  UserRound,
  Waves,
  X,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {auth} from '../lib/firebase';
import {
  LANG_OPTIONS,
  THEME_OPTIONS,
  type AppLang,
  type AppTheme,
  type TranslationDict,
  type UserPreferences,
} from '../lib/i18n';
import {AnimalAvatar} from './AnimalAvatar';
import {PixelAvatar} from './PixelAvatar';
import {PrivacyPage} from './PrivacyPage';

type SettingsView = 'menu' | 'account' | 'language' | 'theme' | 'privacy';

const THEME_ICONS: Record<
  AppTheme,
  React.FC<{size?: number; className?: string}>
> = {
  pink: Heart,
  lavender: Sparkles,
  peach: Sun,
  sea_breeze: Waves,
  pistachio: Leaf,
  lemon: Citrus,
  sakura: Flower2,
  clouds: Cloud,
  berry: Cherry,
  mocha: Coffee,
  mint: Sprout,
  cotton_candy: Candy,
  green: Leaf,
  yellow: Citrus,
  blue: Waves,
  purple: Sparkles,
};

const LEGACY_THEME_MAP: Partial<Record<AppTheme, AppTheme>> = {
  green: 'pistachio',
  yellow: 'lemon',
  blue: 'sea_breeze',
  purple: 'lavender',
};

interface SettingsPageProps {
  email: string;
  emailVerified?: boolean;
  preferences: UserPreferences;
  t: TranslationDict;
  isGoogleOnly?: boolean;
  onSavePreferences: (next: UserPreferences) => void;
  onBack: () => void;
  onLogout: () => void;
  onDeleteAccount: (password: string) => Promise<string | null>;
  onResendVerification?: () => Promise<boolean>;
  onRefreshVerification?: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  email,
  emailVerified = true,
  preferences,
  t,
  isGoogleOnly = false,
  onSavePreferences,
  onBack,
  onLogout,
  onDeleteAccount,
  onResendVerification,
  onRefreshVerification,
}) => {
  const [view, setView] = useState<SettingsView>('menu');
  const [resetMsg, setResetMsg] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);

  const isRtl = preferences.lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const ForwardChevron = isRtl ? ChevronLeft : ChevronRight;

  useEffect(() => {
    if (!showDeleteModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleteBusy) {
        setShowDeleteModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showDeleteModal, deleteBusy]);

  const handleResendVerify = async () => {
    if (!onResendVerification || verifyBusy) return;
    setVerifyBusy(true);
    setVerifyMsg('');
    const ok = await onResendVerification();
    setVerifyMsg(ok ? t.emailVerifySent : t.emailVerifyError);
    setVerifyBusy(false);
  };

  const handleRefreshVerify = async () => {
    if (!onRefreshVerification || verifyBusy) return;
    setVerifyBusy(true);
    await onRefreshVerification();
    setVerifyBusy(false);
  };

  const openDeleteModal = () => {
    setDeletePassword('');
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (deleteBusy) return;
    setShowDeleteModal(false);
    setDeletePassword('');
    setDeleteError('');
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteBusy) return;
    if (!isGoogleOnly && !deletePassword) {
      setDeleteError(t.deleteAccountPasswordRequired);
      return;
    }
    setDeleteBusy(true);
    setDeleteError('');
    const err = await onDeleteAccount(deletePassword);
    setDeleteBusy(false);
    if (err) {
      setDeleteError(err);
    } else {
      setShowDeleteModal(false);
      setDeletePassword('');
    }
  };

  const handleResetPassword = async () => {
    if (!email || resetBusy) return;
    setResetBusy(true);
    setResetMsg('');
    try {
      await sendPasswordResetEmail(auth, email);
      setResetMsg(t.resetPasswordSent);
    } catch {
      setResetMsg(t.resetPasswordError);
    } finally {
      setResetBusy(false);
    }
  };

  const handleChangeLang = (lang: AppLang) => {
    onSavePreferences({...preferences, lang});
  };

  const handleChangeTheme = (theme: AppTheme) => {
    onSavePreferences({...preferences, theme});
  };

  if (view === 'privacy') {
    return (
      <PrivacyPage
        t={t}
        lang={preferences.lang}
        onBack={() => setView('menu')}
      />
    );
  }

  const menuRows: Array<{
    id: Exclude<SettingsView, 'menu'>;
    label: string;
    icon: React.FC<{size?: number; className?: string}>;
  }> = [
    {id: 'account', label: t.accountSection, icon: UserRound},
    {id: 'language', label: t.languageSection, icon: Globe},
    {id: 'theme', label: t.themeSection, icon: Palette},
    {id: 'privacy', label: t.privacyTitle, icon: ShieldCheck},
  ];

  const currentHeading =
    view === 'menu'
      ? t.settingsTitle
      : view === 'account'
        ? t.accountSection
        : view === 'language'
          ? t.languageSection
          : t.themeSection;

  const handleTopBack = () => {
    if (view === 'menu') {
      onBack();
    } else {
      setView('menu');
    }
  };

  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <div className="settings-topbar">
        <button
          type="button"
          className="settings-back-btn"
          onClick={handleTopBack}
        >
          <BackIcon size={18} aria-hidden="true" />
          <span>{t.back}</span>
        </button>
        <h2 id="settings-title" className="settings-heading">
          {currentHeading}
        </h2>
      </div>

      {view === 'menu' && (
        <section className="card settings-menu-card">
          <div className="settings-menu-list">
            {menuRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.id}
                  type="button"
                  className="settings-menu-row"
                  onClick={() => setView(row.id)}
                >
                  <span className="settings-menu-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="settings-menu-label">{row.label}</span>
                  <ForwardChevron
                    size={18}
                    className="settings-menu-chevron"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {view === 'account' && (
        <section className="card settings-account-card">
          <div className="settings-account-row">
            <div className="settings-avatar-ring">
              {preferences.pixelAvatar ? (
                <PixelAvatar
                  config={preferences.pixelAvatar}
                  size={84}
                  mode="avatar"
                  showBg
                />
              ) : (
                <AnimalAvatar
                  animal={preferences.animal}
                  accessory={preferences.accessory}
                  accessoryColor={preferences.accessoryColor}
                  bgColor={preferences.bgColor}
                  size={88}
                />
              )}
            </div>
            <div className="settings-account-info">
              {(preferences.displayName ?? '').trim() && (
                <div className="settings-display-name">
                  {(preferences.displayName ?? '').trim()}
                </div>
              )}
              {email && (
                <div className="settings-email" dir="ltr">
                  {email}
                </div>
              )}
              {email && (emailVerified || isGoogleOnly) && (
                <div
                  className="settings-hint"
                  style={{fontWeight: 700, opacity: 0.95}}
                >
                  {t.emailVerifiedBadge}
                </div>
              )}
              <p className="settings-hint">{t.logoutKeepData}</p>
            </div>
          </div>

          <div className="row" style={{marginTop: '16px'}}>
            {email && !emailVerified && !isGoogleOnly && onResendVerification && (
              <button
                type="button"
                className="logout-btn"
                onClick={handleResendVerify}
                disabled={verifyBusy}
              >
                <MailCheck size={16} aria-hidden="true" />
                <span>{t.emailVerifyResend}</span>
              </button>
            )}
            {email && !emailVerified && !isGoogleOnly && onRefreshVerification && (
              <button
                type="button"
                className="logout-btn"
                onClick={handleRefreshVerify}
                disabled={verifyBusy}
              >
                <RefreshCw size={16} aria-hidden="true" />
                <span>{t.emailVerifyRefresh}</span>
              </button>
            )}
            {email && (
              <button
                type="button"
                className="logout-btn"
                onClick={handleResetPassword}
                disabled={resetBusy}
              >
                <KeyRound size={16} aria-hidden="true" />
                <span>{t.resetPasswordBtn}</span>
              </button>
            )}
            <button
              type="button"
              className="logout-btn"
              onClick={onLogout}
              title={t.logoutTitle}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{t.logout}</span>
            </button>
            <button
              type="button"
              className="danger-btn"
              onClick={openDeleteModal}
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>{t.deleteAccountBtn}</span>
            </button>
          </div>

          {verifyMsg && (
            <div className="note" style={{marginTop: '12px', marginBottom: 0}}>
              {verifyMsg}
            </div>
          )}
          {resetMsg && (
            <div className="note" style={{marginTop: '12px', marginBottom: 0}}>
              {resetMsg}
            </div>
          )}
        </section>
      )}

      {view === 'language' && (
        <section className="card">
          <div className="settings-lang-grid">
            {LANG_OPTIONS.map((opt) => {
              const active = preferences.lang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={active ? 'on' : undefined}
                  aria-pressed={active}
                  onClick={() => handleChangeLang(opt.id)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {view === 'theme' && (
        <section className="card">
          <div className="settings-theme-grid">
            {THEME_OPTIONS.map((opt) => {
              const effectiveTheme =
                LEGACY_THEME_MAP[preferences.theme] ?? preferences.theme;
              const active = effectiveTheme === opt.id;
              const ThemeIcon = THEME_ICONS[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-tile${active ? ' on' : ''}`}
                  aria-pressed={active}
                  onClick={() => handleChangeTheme(opt.id)}
                >
                  <span
                    className="theme-dot"
                    style={{background: opt.swatch}}
                    aria-hidden="true"
                  >
                    <ThemeIcon size={13} className="theme-dot-icon" />
                  </span>
                  <span className="theme-tile-name">{t.themes[opt.id]}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {showDeleteModal && (
        <div
          className="install-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-modal-title"
          onClick={closeDeleteModal}
        >
          <form
            className="install-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmDelete}
          >
            <div className="planner-header" style={{marginBottom: '12px'}}>
              <h2 id="delete-account-modal-title" style={{margin: 0}}>
                {t.deleteAccountTitle}
              </h2>
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteBusy}
                aria-label={t.close}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="delete-modal-msg">{t.deleteAccountConfirmMsg}</p>

            {isGoogleOnly ? (
              <p className="delete-modal-msg" style={{opacity: 0.9}}>
                {t.deleteAccountGoogleHint}
              </p>
            ) : (
              <label className="delete-modal-field">
                <span className="delete-modal-label">
                  {t.deleteAccountPasswordLabel}
                </span>
                <input
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  autoFocus
                  value={deletePassword}
                  placeholder={t.deleteAccountPasswordPlaceholder}
                  disabled={deleteBusy}
                  onChange={(e) => {
                    setDeletePassword(e.target.value);
                    if (deleteError) setDeleteError('');
                  }}
                />
              </label>
            )}

            {deleteError && (
              <div className="delete-modal-error" role="alert">
                {deleteError}
              </div>
            )}

            <div className="delete-modal-actions">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteBusy}
              >
                {t.deleteAccountCancel}
              </button>
              <button
                type="submit"
                className="danger-btn"
                disabled={deleteBusy}
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>
                  {deleteBusy ? t.deleteAccountBusy : t.deleteAccountConfirmBtn}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
