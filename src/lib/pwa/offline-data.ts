/**
 * What this browser keeps so lifeZoi works offline, and how it is removed.
 *
 * - Page frames of OFFLINE_PAGES, in the service worker's PAGES_CACHE. They hold no answers.
 * - The id of the member who last signed in here (OFFLINE_OWNER_KEY), so a diary
 *   reading typed offline is queued for the right account. It is an account id, not
 *   health information, and Supabase already keeps the same id in its sign-in cookie.
 * - Diary readings typed offline and not yet sent (src/lib/health-diary/pending.ts).
 *
 * All three are removed on sign-out, on account deletion, and by "Clear my data".
 */
import { CLEAR_PAGES_MESSAGE, PAGES_CACHE, WARM_PAGES_MESSAGE } from "./config";
import { clearPendingReadings } from "@/lib/health-diary/pending";

export const OFFLINE_OWNER_KEY = "lifezoi.offline.owner.v1";
/** Set in sessionStorage once the offline pages were refreshed in this tab. */
const WARMED_KEY = "lifezoi.offline.warmed.v1";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function local(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/** Remembers the signed-in member's id for offline use. */
export function rememberOfflineOwner(userId: string, storage: Storage | null = local()): void {
  if (!UUID.test(userId)) return;
  try {
    storage?.setItem(OFFLINE_OWNER_KEY, userId);
  } catch {
    // Storage may be blocked; offline diary entries are then not offered.
  }
}

/** The member who last signed in on this browser, or null. */
export function readOfflineOwner(storage: Storage | null = local()): string | null {
  try {
    const value = storage?.getItem(OFFLINE_OWNER_KEY) ?? null;
    return value && UUID.test(value) ? value : null;
  } catch {
    return null;
  }
}

/** Asks the service worker to refresh the offline page frames, once per tab while online. */
export function warmOfflinePages(): void {
  if (typeof window === "undefined" || isOffline() || !("serviceWorker" in navigator)) return;
  try {
    if (window.sessionStorage.getItem(WARMED_KEY)) return;
    window.sessionStorage.setItem(WARMED_KEY, "1");
  } catch {
    return;
  }
  void navigator.serviceWorker.ready
    .then((registration) => registration.active?.postMessage({ type: WARM_PAGES_MESSAGE }))
    .catch(() => undefined);
}

/** Removes everything kept for offline use: page frames, the owner id, and unsent diary readings. */
export async function clearOfflineData(): Promise<void> {
  const storage = local();
  try {
    storage?.removeItem(OFFLINE_OWNER_KEY);
  } catch {
    // Nothing to remove.
  }
  clearPendingReadings(storage);
  try {
    window.sessionStorage.removeItem(WARMED_KEY);
  } catch {
    // Nothing to remove.
  }
  try {
    navigator.serviceWorker?.controller?.postMessage({ type: CLEAR_PAGES_MESSAGE });
  } catch {
    // No service worker in this browser.
  }
  try {
    if (typeof caches !== "undefined") await caches.delete(PAGES_CACHE);
  } catch {
    // Cache storage is not available here.
  }
}
