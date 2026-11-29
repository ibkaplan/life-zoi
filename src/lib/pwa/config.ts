/**
 * Installable-app settings (PWA). lifeZoi can be added to a phone's home screen, and
 * a few pages open without internet. The service worker keeps the offline page, the
 * app icons, the manifest, Next's public build files, and the page frames in
 * OFFLINE_PAGES. A page frame is the same for every member and holds no answers;
 * it is removed on sign-out. API and Supabase answers are never kept.
 * See docs/claude-migration/INSTALLABLE_APP.md.
 */

export const APP_NAME = "lifeZoi";
export const APP_SHORT_NAME = "lifeZoi";

/** Matches `--primary` in globals.css, used for the phone's status bar. */
export const THEME_COLOR = "#6A3DA8";
/** Matches `--bg` in globals.css, shown on the splash screen while the app opens. */
export const BACKGROUND_COLOR = "#F9F7F2";

export const SERVICE_WORKER_PATH = "/sw.js";
export const MANIFEST_PATH = "/manifest.webmanifest";
export const OFFLINE_PATH = "/offline.html";
export const ICONS_PREFIX = "/icons/";

/**
 * The only files the service worker keeps on the phone. Every one is public and
 * identical for every visitor. `service-worker.test.ts` checks that `public/sw.js`
 * uses exactly this list.
 */
export const PRECACHE_FILES = [
  OFFLINE_PATH,
  MANIFEST_PATH,
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
] as const;

/** Cache names used by `public/sw.js`. Page frames live in PAGES_CACHE and are removed on sign-out. */
export const SHELL_CACHE = "lifezoi-shell-v2";
export const STATIC_CACHE = "lifezoi-static-v1";
export const PAGES_CACHE = "lifezoi-pages-v1";

/** Next's build files: public, named by their content, and the same for everyone. */
export const STATIC_PREFIX = "/_next/static/";

/**
 * Members' pages whose frame the service worker keeps so they open offline: home,
 * My Health and the diary, breathing, guided sessions, focus, and My Day. Every one
 * renders its content in the browser; the server sends the same frame to every
 * member. Add a page here only if that is true for it. `service-worker.test.ts`
 * checks that `public/sw.js` uses exactly this list.
 */
export const OFFLINE_PAGES = [
  "/",
  "/my-health",
  "/my-health/diary",
  "/breathe",
  "/breathe/practice",
  "/guided",
  "/focus",
  "/my-day",
] as const;

/** Messages a page sends to the service worker. */
export const WARM_PAGES_MESSAGE = "lifezoi:warm-pages";
export const CLEAR_PAGES_MESSAGE = "lifezoi:clear-pages";

/** Saved in this browser only: when the person closed the install hint. Never health information. */
export const INSTALL_HINT_KEY = "lifezoi.install-hint.closed.v1";

/** After closing the hint, it stays away this long. */
export const INSTALL_HINT_QUIET_DAYS = 30;
