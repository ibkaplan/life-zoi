# Installable app (PWA)

lifeZoi can be added to a phone's or computer's home screen and opens in its own window.

- Manifest: `src/app/manifest.ts` → `/manifest.webmanifest` (name, theme `#6A3DA8`, background `#F9F7F2`, standalone, start at `/`).
- Icons: `public/icons/` (192, 512, maskable 512, Apple touch 180), drawn from the tab icon by `node scripts/make-app-icons.mjs`.
- Service worker: `public/sw.js`, registered in production only by `ServiceWorkerRegister` in the root layout. It has three caches (names in `src/lib/pwa/config.ts`):
  - `lifezoi-shell-v2`: the offline page, manifest and icons (`PRECACHE_FILES`), filled at install.
  - `lifezoi-static-v1`: Next's build files under `/_next/static/` (scripts, styles, fonts). Public, named by content, the same for everyone. Cache first, at most 400 files; older ones are dropped.
  - `lifezoi-pages-v1`: the page frames of `OFFLINE_PAGES` only: `/` (members' home), `/my-health`, `/my-health/diary`, `/breathe`, `/breathe/practice`, `/guided`, `/focus`, `/my-day`. These pages render their content in the browser; the server sends every member the same frame, with no name, reading or answer in it (`service-worker.test.ts` checks that each page reads no cookie, header or account on the server). A frame is kept only from a 200 HTML answer that was not a redirect, so a sign-in redirect is never kept.
  - Page loads go to the network first. Only when the network fails does the worker answer with the saved frame, or with the offline page for any other page.
  - Never stored: API answers, Supabase answers, audio, voice, images, or anything a member typed.
  - After a member signs in, the page asks the worker at most once a day on that device (a time kept in localStorage) to refresh the frames and the build files they use (`lifezoi:warm-pages`), so the diary and exercises open offline even if they were not opened yet on this device.
  - Signing out and deleting the account remove the page frames, the remembered account id and unsent diary readings (`clearOfflineData` in `src/lib/pwa/offline-data.ts`).
- Offline notice: `src/components/pwa/offline-notice.tsx`, a bar at the bottom of every page while the device is offline. It says in two short sentences that pages used here before still open and that new diary readings wait on the device; the offline page lists which pages those are. "You are back online" shows for five seconds when the connection returns.
- Diary readings typed offline: see "Readings typed offline" in [HEALTH_DIARY.md](HEALTH_DIARY.md). `PendingDiarySync` in the root layout sends them as soon as the member is signed in and online, on any page.
- When the connection returns, the account store asks Supabase again who is signed in (offline, Supabase cannot confirm the sign-in, so the members' pages briefly show the signed-out state).
- Offline page: `public/offline.html`, static, in English, Ukrainian, Russian and Greek (from the saved language). It is shown for a page that was not saved, and links to the diary, breathing, guided sessions and My Day.
- Install hint: `src/components/pwa/install-hint.tsx`, on the members' home and members' pages. Uses the browser's install prompt where offered (Android, desktop Chrome/Edge), explains Share → Add to Home Screen on iPhone/iPad Safari, hides inside the installed app, and stays hidden 30 days after "Not now".
- The proxy lets visitors fetch `/manifest.webmanifest`, `/sw.js`, `/offline.html` and `/icons/` (`PUBLIC_APP_FILES`, `PUBLIC_ASSET_PREFIXES`); none holds personal data.
- On iPhone, the home-screen app keeps its own sign-in, so a member may need to log in once inside it.

## Offline: what works and what does not

| Works offline, after one visit while signed in | Needs internet |
| --- | --- |
| Members' home, My Health, the diary form and offline queue, breathing, guided sessions (built-in voice where the device has one), focus timer, My Day | Readings already in the account, charts of them, CSV of them, the weekly report's diary part, videos, music, the assistant, sign-in, every other page |

Not checked yet: a real phone in airplane mode against the Vercel preview with a signed-in account. The unit tests cover the worker's rules, the queue and the sending; the members' pages need a real sign-in.
