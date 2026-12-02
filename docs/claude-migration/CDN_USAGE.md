# Vercel CDN usage

Audit of 2026-12-02 (full report: https://claude.ai/artifact/3A966181WMxR1safFVSF7N). Igor approved the plan the same day.

## Baseline (Nov 2 to Dec 1, 2026)

- 81,700 edge requests, 677 MB transfer out, 29,100 proxy (middleware) runs, 150 image transformations.
- 4 members signed in during those 30 days (7 accounts).
- No cron, no polling against Vercel, no custom firewall rules.

## Rules that keep requests low

- **Menu links do not prefetch on sight.** `src/components/nav-link.tsx` (`NavLink`) is used for the menu, section pages, and footer. It fetches a page only on hover, keyboard focus, or touch. The three phone quick tabs keep Next's default prefetch. Use `NavLink` for any new long list of links.
- **Offline pages refresh at most once a day per device** (`warmOfflinePages` in `src/lib/pwa/offline-data.ts`). Each refresh fetches every page in `OFFLINE_PAGES`, so do not make it run more often.
- **Fonts are not preloaded** (`preload: false` in `src/app/layout.tsx`). The browser downloads only the alphabets (Latin, Cyrillic, Greek) a page uses.
- **The admin flag is asked once per tab every 30 minutes** (`refreshAdmin` in `src/lib/account-store.ts`). It only decides whether admin links show; admin APIs check the role on the server.
- **The proxy skips public photo and icon folders** (`/home/`, `/icons/`, `/pages/`, `/imagery/`, `/nutrition/`, `/voice/`) and the install files (`sw.js`, the manifest, `offline.html`). They are listed in `PUBLIC_ASSET_PREFIXES` and in the matcher in `src/proxy.ts`; `src/lib/auth/route-coverage.test.ts` checks that no page lives under those folders. Never put a page or personal file there.
- **Those folders are cached in the browser** (`next.config.ts`: a week for photos and icons, a day for `/voice/`). Give a changed photo a new file name, or it can stay old for up to a week.
- **Optimized images are kept 31 days** (`images.minimumCacheTTL`). Give every `next/image` a `sizes` value so phones get a small copy.
- `/library/pdfs/` and `/audio/` stay members-only behind the proxy (owner decision, 2026-12-02).

## Measuring

Re-run the Vercel observability queries for `vercel.request.count` (by `path_type` and `route`), `vercel.request.fdt_out_bytes`, and `vercel.middleware_invocation.count` for the 7 days after a deploy, and compare with the baseline above.
