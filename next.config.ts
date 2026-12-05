import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // Optimized photos are kept a month at the edge and in the browser instead of the
    // default 4 hours; the photos in public/ rarely change (docs/claude-migration/CDN_USAGE.md).
    minimumCacheTTL: 2678400,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            // Microphone is allowed for this site only (LifeZoi Mind voice input). Camera and location stay off.
            value: "camera=(), microphone=(self), geolocation=()",
          },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        // Stock photos and icons in public/: the same for everyone and rarely changed.
        // A week in the browser, so repeat visits do not ask the edge again.
        source: "/:folder(home|icons|pages|imagery|nutrition|editorial)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        // The speech worker script: a day, so a fix still reaches people quickly.
        source: "/voice/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
      {
        // The service worker must be checked for updates on every visit, never served stale.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
