import {registerSW} from 'virtual:pwa-register';

export const PWA_UPDATE_EVENT = 'pwa:update-available';
export const BEFORE_UPDATE_EVENT = 'app:before-update';

// Keep active v2 runtime caches & long-lived font caches; purge any stale old caches safely.
// Never touches localStorage, IndexedDB, cookies, or Firebase Auth / Firestore data.
const KEEP_CACHE_PREFIXES = [
  'workbox-precache',
  'app-pages-v2',
  'app-manifest-v2',
  'google-fonts-cache',
  'gstatic-fonts-cache',
];

export async function cleanupOldCaches(purgePagesToo = false): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const keys = await caches.keys();
    await Promise.all(
      keys.map((key) => {
        if (purgePagesToo && (key === 'app-pages-v2' || key === 'app-manifest-v2')) {
          return caches.delete(key);
        }
        const shouldKeep = KEEP_CACHE_PREFIXES.some((prefix) =>
          key.startsWith(prefix),
        );
        return shouldKeep ? Promise.resolve(false) : caches.delete(key);
      }),
    );
  } catch {
    // Ignore CacheStorage errors on restricted webviews
  }
}

let updateSWRef: ((reloadPage?: boolean) => Promise<void>) | null = null;
let initialized = false;
let hasExistingController = false;
let refreshing = false;
let userConfirmedUpdate = false;

const reloadOnce = () => {
  if (refreshing) return;
  refreshing = true;
  window.location.reload();
};

const notifyUpdateAvailable = () => {
  (window as unknown as {__pwaUpdateReady?: boolean}).__pwaUpdateReady = true;
  window.dispatchEvent(new Event(PWA_UPDATE_EVENT));
};

export function initPWAUpdater(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Clean up any leftover legacy caches on startup (safe & non-blocking)
  void cleanupOldCaches(false);

  hasExistingController =
    'serviceWorker' in navigator && !!navigator.serviceWorker.controller;

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hasExistingController) {
        hasExistingController = true;
        return;
      }
      if (userConfirmedUpdate) {
        reloadOnce();
      }
    });
  }

  updateSWRef = registerSW({
    immediate: true,
    onNeedRefresh() {
      notifyUpdateAvailable();
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      // If a waiting worker already exists when the app opens, surface the Update button right away
      if (registration.waiting) {
        notifyUpdateAvailable();
      }

      const checkUpdate = () => {
        if (navigator.onLine) {
          void registration.update().catch(() => {
            // Ignore transient offline errors
          });
        }
      };

      // Check on startup, focus return, reconnect, and every 2 minutes
      checkUpdate();
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) checkUpdate();
      });
      window.addEventListener('online', checkUpdate);
      window.setInterval(checkUpdate, 2 * 60 * 1000);
    },
  });
}

/**
 * Flush pending user edits, delete outdated page/manifest caches,
 * activate the waiting service worker, and reload cleanly.
 */
export async function applyAppUpdate(): Promise<void> {
  userConfirmedUpdate = true;
  try {
    window.dispatchEvent(new Event(BEFORE_UPDATE_EVENT));
    await new Promise((resolve) => window.setTimeout(resolve, 180));
    await cleanupOldCaches(true);
    if (updateSWRef) {
      await updateSWRef(true);
    }
  } catch {
    // Fallback reload below ensures user always reaches latest version
  }
  window.setTimeout(reloadOnce, 1400);
}
