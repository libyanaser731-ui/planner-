import React, {useEffect, useState} from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import {auth} from '../lib/firebase';
import {TRANSLATIONS} from '../lib/i18n';
import {CloudBunnyMascot} from './CloudBunnyMascot';
import {PrivacyPage} from './PrivacyPage';
import {PWAInstallButton} from './PWAInstallButton';

type AuthMode = 'login' | 'signup' | 'reset';

const LOGIN_RATE_KEY = 'p27_auth_rate';
const MAX_FAILED_ATTEMPTS = 5;
const RESET_COOLDOWN_MS = 60_000;

interface RateState {
  failures: number;
  lockouts: number;
  lockedUntil: number;
}

function loadRateState(): RateState {
  try {
    const raw = sessionStorage.getItem(LOGIN_RATE_KEY);
    if (!raw) return {failures: 0, lockouts: 0, lockedUntil: 0};
    const parsed = JSON.parse(raw) as Partial<RateState>;
    return {
      failures: Number.isFinite(parsed.failures) ? Number(parsed.failures) : 0,
      lockouts: Number.isFinite(parsed.lockouts) ? Number(parsed.lockouts) : 0,
      lockedUntil: Number.isFinite(parsed.lockedUntil)
        ? Number(parsed.lockedUntil)
        : 0,
    };
  } catch {
    return {failures: 0, lockouts: 0, lockedUntil: 0};
  }
}

function saveRateState(state: RateState): void {
  try {
    sessionStorage.setItem(LOGIN_RATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage unavailability
  }
}

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as {code?: unknown}).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/email-already-in-use':
      return 'هذا البريد الإلكتروني مسجّل مسبقاً. يمكنك تسجيل الدخول بدلاً من ذلك.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة. يرجى استخدام 8 أحرف على الأقل.';
    case 'auth/too-many-requests':
      return 'محاولات كثيرة متكررة. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مجدداً.';
    case 'auth/operation-not-allowed':
      return 'طريقة تسجيل الدخول هذه غير مفعّلة حالياً في إعدادات Firebase Authentication.';
    case 'auth/popup-blocked':
      return 'تم حظر نافذة تسجيل الدخول بـ Google. يرجى السماح بالنوافذ المنبثقة والمحاولة مرة أخرى.';
    case 'auth/account-exists-with-different-credential':
      return 'هذا البريد مسجّل بطريقة دخول أخرى. جرّبي تسجيل الدخول بالبريد الإلكتروني وكلمة المرور.';
    default:
      return 'تعذر إتمام العملية. يرجى التحقق من البيانات والمحاولة مرة أخرى.';
  }
}

const TinyStar: React.FC<{className?: string; size?: number}> = ({
  className = '',
  size = 14,
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={`auth-mini-star ${className}`.trim()}
    aria-hidden="true"
  >
    <path d="M12 1.5l2.6 6.8L21.5 11l-6.9 2.6L12 20.5l-2.6-6.9L2.5 11l6.9-2.7L12 1.5z" />
  </svg>
);

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(() => {
    const rem = Math.ceil((loadRateState().lockedUntil - Date.now()) / 1000);
    return rem > 0 ? rem : 0;
  });
  const [resetCooldownSec, setResetCooldownSec] = useState(0);

  useEffect(() => {
    if (cooldownSec <= 0 && resetCooldownSec <= 0) return;
    const id = window.setInterval(() => {
      const rem = Math.ceil((loadRateState().lockedUntil - Date.now()) / 1000);
      setCooldownSec(rem > 0 ? rem : 0);
      setResetCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSec, resetCooldownSec]);

  const registerLoginFailure = (forceLockout = false) => {
    const current = loadRateState();
    const failures = current.failures + 1;
    if (forceLockout || failures >= MAX_FAILED_ATTEMPTS) {
      const lockouts = current.lockouts + 1;
      const durationMs = Math.min(120_000, 30_000 * lockouts);
      const next: RateState = {
        failures: 0,
        lockouts,
        lockedUntil: Date.now() + durationMs,
      };
      saveRateState(next);
      setCooldownSec(Math.ceil(durationMs / 1000));
    } else {
      saveRateState({...current, failures});
    }
  };

  const resetLoginFailures = () => {
    saveRateState({failures: 0, lockouts: 0, lockedUntil: 0});
    setCooldownSec(0);
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const handleGoogleSignIn = async () => {
    if (busy || googleBusy) return;
    setError('');
    setInfo('');
    setGoogleBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({prompt: 'select_account'});
      await signInWithPopup(auth, provider);
      resetLoginFailures();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as {code?: unknown}).code)
          : '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return;
      }
      setError(mapAuthError(err));
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim();
    if (
      !cleanEmail ||
      cleanEmail.length > 320 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)
    ) {
      setError('صيغة البريد الإلكتروني غير صحيحة.');
      return;
    }

    if (mode === 'reset') {
      if (resetCooldownSec > 0) {
        setError(`يرجى الانتظار ${resetCooldownSec} ثانية قبل إعادة إرسال الرابط.`);
        return;
      }
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        setResetCooldownSec(RESET_COOLDOWN_MS / 1000);
        setInfo(
          'إذا كان هذا البريد مسجلاً لدينا، فسيصلك رابط استعادة كلمة المرور خلال لحظات. تفقدي صندوق الوارد أو الرسائل غير المرغوب فيها.',
        );
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as {code?: unknown}).code)
            : '';
        // Prevent account enumeration on password reset
        if (code === 'auth/user-not-found') {
          setResetCooldownSec(RESET_COOLDOWN_MS / 1000);
          setInfo(
            'إذا كان هذا البريد مسجلاً لدينا، فسيصلك رابط استعادة كلمة المرور خلال لحظات. تفقدي صندوق الوارد أو الرسائل غير المرغوب فيها.',
          );
        } else {
          setError(mapAuthError(err));
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'login' && cooldownSec > 0) {
      setError(
        `تم إيقاف المحاولات مؤقتاً لحماية الحساب. يرجى الانتظار ${cooldownSec} ثانية.`,
      );
      return;
    }

    if (!password) {
      setError('يرجى إدخال كلمة المرور.');
      return;
    }

    if (password.length > 128) {
      setError('كلمة المرور طويلة جداً.');
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setError('لحماية حسابك، يجب أن تكون كلمة المرور 8 أحرف على الأقل.');
        return;
      }
      if (password !== confirmPassword) {
        setError('كلمتا المرور غير متطابقتين.');
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password,
        );
        resetLoginFailures();
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Account creation succeeded; user can resend verification inside app
        }
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        resetLoginFailures();
      }
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as {code?: unknown}).code)
          : '';
      if (mode === 'login') {
        registerLoginFailure(code === 'auth/too-many-requests');
      }
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  if (showPrivacy) {
    return (
      <PrivacyPage
        t={TRANSLATIONS.ar}
        lang="ar"
        onBack={() => setShowPrivacy(false)}
        standalone
      />
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-top-bar">
        <PWAInstallButton />
      </div>

      <section className="card auth-card">
        <div className="auth-hero">
          <div className="auth-mascot-wrap">
            <CloudBunnyMascot size={148} />
          </div>

          <div className="auth-title-row">
            <TinyStar className="s-left" size={16} />
            <TinyStar className="s-top-right" size={11} />
            <h1 className="auth-fancy-title">خطتي اليومية</h1>
            <TinyStar className="s-right" size={15} />
            <TinyStar className="s-bottom-left" size={10} />
          </div>

          <p className="auth-tagline">رتبي يومك بهدوء</p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'on' : undefined}
            onClick={() => switchMode('login')}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'on' : undefined}
            onClick={() => switchMode('signup')}
          >
            إنشاء حساب جديد
          </button>
        </div>

        {error && <div className="note">{error}</div>}
        {info && <div className="note">{info}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="auth-field">
            <span>البريد الإلكتروني</span>
            <input
              type="email"
              dir="ltr"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy || googleBusy}
              required
            />
          </label>

          {mode !== 'reset' && (
            <label className="auth-field">
              <span>كلمة المرور</span>
              <input
                type="password"
                dir="ltr"
                autoComplete={
                  mode === 'signup' ? 'new-password' : 'current-password'
                }
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy || googleBusy}
                required
              />
            </label>
          )}

          {mode === 'signup' && (
            <label className="auth-field">
              <span>تأكيد كلمة المرور</span>
              <input
                type="password"
                dir="ltr"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={busy || googleBusy}
                required
              />
            </label>
          )}

          <button
            type="submit"
            className="on auth-submit"
            disabled={
              busy ||
              googleBusy ||
              (mode === 'login' && cooldownSec > 0) ||
              (mode === 'reset' && resetCooldownSec > 0)
            }
          >
            {busy
              ? 'جاري التنفيذ…'
              : mode === 'login'
                ? cooldownSec > 0
                  ? `انتظري ${cooldownSec} ثانية`
                  : 'دخول إلى خطتي اليومية'
                : mode === 'signup'
                  ? 'إنشاء الحساب والبدء'
                  : resetCooldownSec > 0
                    ? `انتظري ${resetCooldownSec} ثانية`
                    : 'إرسال رابط الاستعادة'}
          </button>
        </form>

        {mode !== 'reset' && (
          <>
            <div className="auth-divider" aria-hidden="true">
              <span>أو</span>
            </div>
            <button
              type="button"
              className="google-btn"
              onClick={handleGoogleSignIn}
              disabled={busy || googleBusy}
            >
              <GoogleMark />
              <span>
                {googleBusy
                  ? 'جاري الاتصال بـ Google…'
                  : 'المتابعة بحساب Google'}
              </span>
            </button>
          </>
        )}

        <div className="auth-footer-links">
          {mode === 'login' && (
            <button
              type="button"
              className="auth-link"
              onClick={() => switchMode('reset')}
            >
              نسيت كلمة المرور؟
            </button>
          )}
          {mode === 'reset' && (
            <button
              type="button"
              className="auth-link"
              onClick={() => switchMode('login')}
            >
              العودة لتسجيل الدخول
            </button>
          )}
          <button
            type="button"
            className="auth-link"
            onClick={() => setShowPrivacy(true)}
          >
            سياسة الخصوصية
          </button>
        </div>

        <p className="auth-privacy">
          كل مستخدم يحصل على مساحة خاصة ومعزولة بالكامل. بياناتك تُحفظ وتُزامن
          تلقائياً عبر جميع أجهزتك.
        </p>
      </section>
    </main>
  );
};
