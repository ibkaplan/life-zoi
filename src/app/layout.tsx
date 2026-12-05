import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Manrope, Noto_Serif_Display } from "next/font/google";
import { AppearanceSync } from "@/components/appearance";
import { DisplaySync } from "@/components/display-prefs";
import { BackgroundMusicProvider } from "@/components/background-music/provider";
import { LocaleProvider } from "@/components/locale-provider";
import { SkipLink, TitleSync } from "@/components/localized-text";
import { SessionProvider } from "@/components/session-provider";
import { VoiceRouteGuard } from "@/components/voice/voice-route-guard";
import { GuidedProvider } from "@/components/guided/guided-provider";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { OfflineNotice } from "@/components/pwa/offline-notice";
import { PendingDiarySync } from "@/components/pwa/pending-diary-sync";
import { LOOK_BOOT_SCRIPT } from "@/lib/appearance";
import { DISPLAY_BOOT_SCRIPT } from "@/lib/display-prefs";
import { LOCALE_BOOT_SCRIPT } from "@/lib/i18n/boot-script";
import { APP_NAME, THEME_COLOR } from "@/lib/pwa/config";
import "./globals.css";
import "./premium.css";

/**
 * Design system 2026-12 (docs/claude-migration/DESIGN_SYSTEM.md): Manrope for headings and Inter
 * for everything else. Both have Latin, Cyrillic, and Greek letters, so English, Ukrainian,
 * Russian, and Greek pages share one type family (Fraunces and Noto Serif are no longer loaded).
 * `preload: false` stops every page from downloading all five alphabets of both fonts up front;
 * the browser fetches only the alphabets a page's text uses (docs/claude-migration/CDN_USAGE.md).
 */
const display = Manrope({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek"],
  variable: "--font-display-family",
  preload: false,
  display: "swap",
});

/**
 * Premium pass (2026-12-05): an editorial serif for page and section headlines only. Noto Serif
 * Display has Latin, Cyrillic, and Greek, so all four languages keep one look. Body text stays Inter.
 */
const serif = Noto_Serif_Display({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek"],
  variable: "--font-serif-family",
  style: ["normal", "italic"],
  preload: false,
  display: "swap",
});

const sans = Inter({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek"],
  variable: "--font-sans-family",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "lifeZoi",
    template: "%s · lifeZoi",
  },
  description:
    "lifeZoi helps you reflect on everyday habits, explore what-if lifestyle changes, and track wellness progress. Educational guidance, not medical advice.",
  robots: {
    index: false,
    follow: false,
  },
  applicationName: APP_NAME,
  // The manifest is linked automatically from src/app/manifest.ts.
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${serif.variable} ${sans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LOOK_BOOT_SCRIPT }} />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <script dangerouslySetInnerHTML={{ __html: DISPLAY_BOOT_SCRIPT }} />
      </head>
      <body>
        <LocaleProvider>
          <SkipLink />
          <TitleSync />
          <ServiceWorkerRegister />
          <OfflineNotice />
          <PendingDiarySync />
          <Suspense fallback={null}>
            <VoiceRouteGuard />
          </Suspense>
          <BackgroundMusicProvider>
            <SessionProvider>
              <AppearanceSync />
              <DisplaySync />
              <GuidedProvider>{children}</GuidedProvider>
            </SessionProvider>
          </BackgroundMusicProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
