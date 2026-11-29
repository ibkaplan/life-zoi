/*
 * lifeZoi service worker. It makes the site installable and lets a few pages open
 * without internet. What it keeps, and what it never keeps:
 *
 * - SHELL_CACHE: PRECACHE_FILES, the offline page, the manifest and the app icons.
 *   They are public and the same for everyone (see src/lib/pwa/config.ts).
 * - STATIC_CACHE: Next's build files under /_next/static/ (scripts, styles, fonts).
 *   Their names change with every build, they are public, and they hold no answers.
 * - PAGES_CACHE: the page frame of OFFLINE_PAGES only (diary, breathing, guided
 *   sessions, focus, My Day, My Health, home). The server renders these frames the
 *   same for every member: no name, no reading, no saved answer is in them. The
 *   person's data is loaded by the page itself from the account and is never cached.
 *   The page frames are removed when the person signs out (src/lib/pwa/offline-data.ts).
 * - It never stores an API answer, an answer from the account, audio, voice, images, or
 *   anything a member typed. Diary readings typed offline wait in the page's own
 *   queue (src/lib/health-diary/pending.ts), not here.
 * - Page loads always go to the network first. Only when the network fails does it
 *   answer with the saved page frame, or with the offline page.
 */
const SHELL_CACHE = "lifezoi-shell-v2";
const STATIC_CACHE = "lifezoi-static-v1";
const PAGES_CACHE = "lifezoi-pages-v1";
const KEEP = [SHELL_CACHE, STATIC_CACHE, PAGES_CACHE];
const OFFLINE_PATH = "/offline.html";
const STATIC_PREFIX = "/_next/static/";
const STATIC_LIMIT = 400;
const PRECACHE_FILES = [
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
];
const OFFLINE_PAGES = [
  "/",
  "/my-health",
  "/my-health/diary",
  "/breathe",
  "/breathe/practice",
  "/guided",
  "/focus",
  "/my-day",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_FILES.map((path) => new Request(path, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("lifezoi-") && !KEEP.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function trimPath(pathname) {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

/** A page frame worth keeping: a full, same-site HTML page that was not a redirect (for example to sign-in). */
function isKeepablePage(response, pathname) {
  if (!response || !response.ok || response.redirected || response.type !== "basic") return false;
  if (trimPath(new URL(response.url).pathname) !== pathname) return false;
  return (response.headers.get("Content-Type") || "").includes("text/html");
}

function isKeepableStatic(response) {
  return Boolean(response && response.ok && response.type === "basic");
}

async function keepStatic(request, response) {
  const cache = await caches.open(STATIC_CACHE);
  await cache.put(request, response);
  const keys = await cache.keys();
  // Oldest first: drop files from earlier builds once there are too many.
  for (const old of keys.slice(0, Math.max(0, keys.length - STATIC_LIMIT))) await cache.delete(old);
}

async function keepPage(pathname, response) {
  const cache = await caches.open(PAGES_CACHE);
  await cache.put(pathname, response);
}

async function answerPage(event, pathname) {
  try {
    const response = await fetch(event.request);
    if (OFFLINE_PAGES.includes(pathname) && isKeepablePage(response, pathname)) {
      event.waitUntil(keepPage(pathname, response.clone()));
    }
    return response;
  } catch {
    if (OFFLINE_PAGES.includes(pathname)) {
      const saved = await caches.match(pathname, { cacheName: PAGES_CACHE });
      if (saved) return saved;
    }
    const offline = await caches.match(OFFLINE_PATH, { cacheName: SHELL_CACHE });
    return offline || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
  }
}

async function answerStatic(event) {
  const saved = await caches.match(event.request, { cacheName: STATIC_CACHE });
  if (saved) return saved;
  const response = await fetch(event.request);
  if (isKeepableStatic(response)) event.waitUntil(keepStatic(event.request, response.clone()));
  return response;
}

/** Fetches the offline pages and the build files they use, while the member is online. */
async function warmPages() {
  const files = new Set();
  for (const pathname of OFFLINE_PAGES) {
    try {
      const response = await fetch(pathname, { credentials: "same-origin", cache: "no-store" });
      if (!isKeepablePage(response, pathname)) continue;
      const html = await response.clone().text();
      for (const match of html.matchAll(/\/_next\/static\/[^"'\\\s)]+/g)) files.add(match[0]);
      await keepPage(pathname, response);
    } catch {
      // Offline or the page could not load: it will be kept the next time it opens.
    }
  }
  const cache = await caches.open(STATIC_CACHE);
  for (const file of files) {
    try {
      if (await cache.match(file)) continue;
      const response = await fetch(file);
      if (isKeepableStatic(response)) await keepStatic(file, response);
    } catch {
      // Kept later, when a page asks for it.
    }
  }
}

self.addEventListener("message", (event) => {
  if (event.origin && event.origin !== self.location.origin) return;
  const type = event.data && event.data.type;
  if (type === "lifezoi:warm-pages") event.waitUntil(warmPages());
  if (type === "lifezoi:clear-pages") event.waitUntil(caches.delete(PAGES_CACHE));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // Network first, with the browser's normal cookies, so sign-in and redirects work as before.
    event.respondWith(answerPage(event, trimPath(url.pathname)));
    return;
  }

  if (url.pathname.startsWith(STATIC_PREFIX)) {
    event.respondWith(answerStatic(event));
    return;
  }

  if (PRECACHE_FILES.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname, { cacheName: SHELL_CACHE }).then((cached) => cached || fetch(request)));
  }
});
