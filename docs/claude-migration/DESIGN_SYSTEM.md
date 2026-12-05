# Design system: colours, type, and the desktop menu

## 2026-12 redesign (owner brief, approved 2026-12-02)

The owner asked for a premium, modern wellness look (60% luxury wellness, 30% health technology, 10% nature) built in seven stages. Approved choices: keep the brand palette (Royal Purple #6A3DA8, Lavender #B98EE5, Ivory #F9F7F2; Teal #2F8F83, Sage #A8BFAE, Sunrise Gold #F2B65D), Manrope headings with Inter body text in all four languages, a left sidebar on desktop, Lucide as the one icon set, and new photos only with a verified free licence and a credit.

**Stage 1 (global design system).**

- Fonts: Manrope (headings) and Inter (body) through `next/font`, Latin, Cyrillic, and Greek subsets. Fraunces and Noto Serif are no longer loaded, and the `:lang()` font switch is gone.
- Tokens in `:root` of `src/app/globals.css`: spacing `--space-1` to `--space-10` (4px grid), type `--text-xs` to `--text-3xl` (body 1.125rem), corners `--radius-sm` 10px, `--radius` 16px, `--radius-lg` 24px, `--radius-pill`, shadows `--shadow-sm`, `--shadow`, `--shadow-lg`, control heights `--control-h` and `--control-h-lg`, and quiet surfaces `--surface-2`, `--surface-tint`, `--sage-tint`, `--gold-tint`, `--line-soft`.
- Feature stylesheets now use the colour tokens instead of repeating the brand hex values, and every corner uses one of the four radius tokens. `--ivory`, `--sky`, and `--line` are left as literal values where they were, because the Calm Blue and Soft Rose backgrounds redefine those three and cards must not change colour with the backdrop.
- Old teal text values #23706A and #1E625C now use `--teal` (#1B5E58), which has more contrast.

**Stage 2 (navigation and shared components).**

- Desktop (1000px and wider at normal text size): a fixed left sidebar (`SiteSidebar` in `src/components/site-nav.tsx`, 17rem) lists the eleven sections with their full names and a Lucide icon each. The current section opens to show all its pages, so the one-line top menu and the section row with its "More" list are hidden there. The header keeps music, text size, language, Account, and Sign out. With Large or Extra large text the sidebar starts at 1125px or 1250px, as the old menu did, and below that the tab bar and fold-out menu are used.
- Phones and tablets keep the bottom tab bar and fold-out menu; their icons now come from Lucide too (`lucide-react`, the one icon set). Emoji inside content are unchanged for now.
- Buttons: one pill shape at `--control-h` (52px on phones). Primary is Royal Purple, secondary a light neutral (`--neutral`), `.btn-ghost` is the text-style tertiary button, plus danger. Hover, focus ring, pressed, and disabled states are shared.
- Cards: 24px corners, a soft edge (`--card-line`), a very light shadow, and more inner space. The 5px coloured stripe on top of every members' card was removed.
- Status notes above a page are quiet white notes; the sample-data note is a soft gold.
- Inputs: 52px tall, clearer border, a purple focus ring.
- The rules are in the "Design system 2026-12, stage 2" block at the end of `globals.css`.

**Stage 3 (Dashboard).**

- Welcome card: a short greeting by time of day ("Good morning, {name}!" with the first name from the person's own assessment, never for sample data), the line "Your wellness journey starts with small steps every day.", the existing note that lifeZoi does not diagnose or predict, and the music control (`WelcomeMusic` in `background-music/morning-welcome.tsx`). The LifeZoi Wellness Assistant sits beside it on wide screens and below it on phones; it opens the same `/ai-assistant` page as before.
- "Your day at a glance": eight cards with a Lucide icon and a soft colour each: Today's movement (`/academy/move/studio/daily-movement`), Nutrition (`/academy/meals`), Hydration (the water counter on the members' home, `/#ws-title`), Sleep & rest (`/guided`), Breathing (`/breathe`), Brain training (`/focus`), Personal growth (`/training-academy`), and Daily recommendations (the panel at the bottom of the dashboard, `#recommendations`). They are links only and show no number.
- The tiles, Wellness Score card and chart, and news stories got the quieter card style. Every calculation and data source is unchanged.
- The "Listen to this page" control on every page is a slim row instead of a lavender box.
- New strings are under `dashboard` in all four message files (`helloMorning` and the rest, `journeyLine`, `assistantArea`, `today*`). The UK, RU, and EL text was written by Claude and still needs a native speaker's read.

**Stage 4 (internal pages).**

- Page banners are now light and editorial instead of large purple-to-teal gradients with white text. This covers `.lz-hello` (My Day, My Music, Breathe for Life, the Wellness Library, games, books, food, the weekly view), `.hero-panel` (Brain & Habit Quiz, Health Library, Focus), the Wellness Assistant header, and the Movement studio banners. Each one is a white card with a soft lavender and sage wash (warm gold for Daily Movement, teal for Focus and Chair Yoga), with plum headings, teal kickers, muted text, and the standard buttons. The rules are in the "stage 4" block of `globals.css`, scoped to `.app-main` so the public pages are untouched.
- Checked with a Playwright contrast scan of every text element inside those banners on 15 members' pages: every one is WCAG AA or better (the old white text is gone).
- Fixed an older React warning on every members' page: the wide section row and the phone section list shared one key.

**Stage 5 (phones).**

- A Playwright crawl opened all 150 members' and public pages on a 320px phone in Russian and Greek and at 1024px in Greek. Before this stage almost every members' page scrolled sideways on a 320px phone (the header controls and the Listen button were 4–20px too wide with the wider Inter font and longer RU/UK/EL labels); afterwards 2 pages still do (`/food-plan` by 7px, the encyclopedia's fact badges in Russian by 5px).
- On phones up to 420px the header controls sit on their own row under the logo; the visitor header stacks up to 640px and may wrap at any width. The Listen button and the music "add to favourites" button may wrap their label. The page column (`.app-main`, `.public-main`, and nested `.stack` grids) may shrink, so a wide table scrolls inside its own box instead of widening the page.
- Known console messages that are older than the redesign and not changed here: "getServerSnapshot should be cached" on `/change-lab` and `/life-matters`, and a duplicate key on `/my-health/diary`.

**Stage 4b (Wellness Library, Find My Movement, members' home).**

- Wellness Library: the 14 activities are white cards with one Lucide icon each (no emoji) in a soft colour circle, grouped by family colour; the chosen activity is outlined and tinted instead of filled purple. Video cards have a soft edge and a gentle photo zoom on hover (the YouTube thumbnails load from `i.ytimg.com` on the live site; the build machine cannot reach it, so local screenshots show the purple fallback).
- Find My Movement: minutes, position, goal, and level sit in one filter panel with small labels and outlined chips; the safety note is a soft gold note. Filtering logic is unchanged.
- Members' home: the three LifeZoi Daily choices are white tiles with a coloured icon instead of three saturated purple, green, and navy blocks; My Health Day tiles and Water & Steps use Lucide icons.
- New photos: the lifestyle photo sources (Wikimedia Commons, Unsplash, Pexels) are blocked by this cloud environment's network policy, so no new photos were added; every page uses the licensed photos already in `src/lib/imagery/registry.ts`.

Later stages ( Home and Dashboard, internal pages, phones, accessibility and languages, full test) are listed in the Stage 0 plan and add to this section as they land.

## Premium pass (owner brief, 2026-12-05)

The owner found the first redesign too flat and pale and asked for a complete premium, photographic, dimensional look (MarTana Pet Spa as the reference, which was not opened for this pass at the owner's request). Functionality, data, calculations, and safety copy are unchanged; this pass is visual.

- **Where it lives.** `src/app/premium.css` (loaded after `globals.css`, so it wins) and the shared components in `src/components/premium/` (`premium.tsx`: `EditorialImg`, `PhotoCollage`, `FloatCard`, `PremiumHero`, `PhotoTile`, `ProgressRing`, `Reveal`, `SectionHead`; `home-hero.tsx`; `section-bands.tsx`). Class names start with `pz-`.
- **Colour.** Brand palette kept. Added deep tones for dark sections: midnight plum `#1A0E30`, plum `#2C1552`, deep emerald `#0E4A41`, dark teal `#0C3A3D`, and gold text on dark `#F7D7A0`. Paragraphs on dark use `#EEE7FA` (13:1 on midnight).
- **Type.** Noto Serif Display (Latin, Cyrillic, Greek) for h1, section h2, and the large editorial headlines; Manrope for card titles; Inter for reading text. Body size is unchanged.
- **Navigation.** Same structure. The desktop sidebar is a deep midnight-plum panel with a gold mark on the current page; the phone tab bar is a dark glass dock.
- **Banners on every members' page** (`.lz-hello`, `.hero-panel`, `.wa-hero`, `.cy-banner`, `.ency-hero`, `.mind-hero`) are dark gradient panels with soft light and a decorative ring, white headings, gold kickers, and gold primary buttons. White cards placed inside keep their dark text.
- **Editorial heroes** with layered photo collages (arched main photo, overlapping second photo, round third photo, floating glass cards) on: members' home (headline "Live Better. Feel Better. Discover Your Potential." with Explore Your Wellness → `/dashboard`, Discover Your Health → `/my-health`, Talk to LifeZoi → `/ai-assistant`), the public landing page (Log in and invitation stay the only actions), Health Encyclopedia, LifeZoi Mind (animated breathing orb instead of photos), Wellness Library, Find My Movement, Nutrition, and My Music. On phones the copy comes first and the floating cards move under the photos so they never cover text.
- **Members' home.** The hero now opens the page; LifeZoi Daily follows immediately (earlier rule: Daily came first). The older hero keeps its text with a light photo collage; a new "Four paths" photo mosaic links to the Wellness Library, Nutrition, LifeZoi Mind, Guided sessions, and My Music.
- **Dashboard.** Bento layout: dark welcome cell with a faded photo, assistant cell, eight "today" cards with a soft colour glow, a row of three cells (Wellness Score ring from the saved assessments, this month's check-in ring from saved check-ins, Life outlook photo tile), three-column tools, a dark "Your Life Matters" panel with a family photo, a "thought for today" band, and three-column Learn and plan. Every number comes from the person's saved data; empty data shows an empty ring, never an invented value.
- **Encyclopedia.** A magazine mosaic ("Explore by theme") of photo tiles linking to existing categories, Eastern & Western Medicine, Medical Discoveries, and Real People. Real Stories. The stories tile uses a landscape photo, not a portrait, so no fictional face stands in for a real person. Articles, sources, and evidence labels are unchanged.
- **Wellness Library.** The 14 activity buttons are photo cards (photo per activity in `LIBRARY_PHOTOS`), with a gold ring and dot on the chosen one. Filtering and video logic unchanged.
- **Find My Movement.** Filters sit in a floating panel; chosen chips are filled; a live "N videos match your choices" count (the real result count). Filter logic unchanged.
- **My Music.** Dark glowing player; category cards in an album style. Playback, licensing, and credits unchanged.
- **Motion.** Rise-in headline, gentle float on cards, shimmer on the gold line, ring draw, photo zoom on hover, scroll reveal. All of it stops under `prefers-reduced-motion` and in the calm layout, which also hides collages, orbs, and floating cards.

**Photos.** 29 free Unsplash photos (Unsplash License; only photos marked free, no Unsplash+), listed with alt text and source page in `src/lib/imagery/editorial.ts` and `docs/IMAGE_CREDITS.md`, checked by eye for content. At the owner's request (2026-12-05) each one is stored in the repository as `public/editorial/<key>.webp`, 1200 px wide, under 250 KB, so the app loads nothing from Unsplash, matching the rule that every photo is a local file. They were downloaded once through a browser on the owner's computer, because the cloud build machine cannot reach Unsplash. `next.config.ts` gives `/editorial/` the same long cache header as the other photo folders. If a photo cannot load, a plum-to-teal gradient shows instead.

**Checked.** `npm test` (1,241 passed), `npm run typecheck`, `npm run lint` (no new warnings), `npm run build`. Playwright at 1440, 390, and 320px (English and Russian) on home, dashboard, Wellness Library, Encyclopedia, Find My Movement, My Music, Nutrition, and the visitor landing page: no sideways scrolling. The build machine cannot load Unsplash, so local screenshots used the existing local photos as stand-ins; the real photos were checked in a browser on the owner's computer. `/mind` still crashes the headless browser, as it did before this pass. The new Ukrainian, Russian, and Greek text was written by Claude and needs a native speaker's read.

## Before the 2026-12 redesign

Owner request, 2026-11-25: keep the warm light look (ivory, Royal Purple, teal, navy, serif headings, large text, big phone buttons) but make it calmer and easier to read for younger and older members alike.

## Rules

- **Two accents.** Deep plum `--heading` (#4A2380) for every h1 and h2, and teal `--teal` (#1B5E58) for small labels (kickers), links, and the short brand lines. Royal Purple `--royal` stays for primary buttons, the logo, borders, and the current menu item. Gold is decoration only, never small text (`--gold-ink` #7A4F0B if gold text is ever needed).
- **Text colours.** Body text is navy `--ink` (#172554). Secondary paragraphs use `--muted` (#2E3A66, was #3E4E80): at least 9:1 on the Ivory, Calm Blue and Soft Rose backgrounds and 7.7:1 on lavender panels.
- **Banners.** Dark banners use one gradient (plum → Royal Purple → teal) with white text. Headings and kickers inside `.hero-panel` are white.
- **Fonts (replaced in Stage 1 of the 2026-12 redesign).** Fraunces for English headings, Noto Serif (not Noto Serif Display) for Russian, Ukrainian, and Greek headings, Source Sans 3 for everything else. The handwritten Caveat script is no longer loaded; `.script` / `.brand-line` lines are plain teal text.
- **Capitals.** Only the small kicker labels are set in capitals, by CSS. Titles, buttons, and slogans are written in normal case in all four languages (English source text and the RU/UK/EL catalogues were changed together). The branded Health Library PDFs keep their printed capitals.
- **Size floor.** No reading text below 0.95rem (15.2px). The only smaller items are the language code badge and the photo credit on a photo.
- **Desktop menu.** All eleven sections fit on one line from 1000px up in every language, using `messages.sectionsShort` (for example "Food", "Library", "Reviews", "Profile"). The full name is the link's tooltip and is still used in the phone menu, the section row, page titles, and the footer.
- **Section row.** The row of pages under the menu (for example the ten Brain & Mind pages) also stays on one line on wide screens. `WideSubnav` in `site-nav.tsx` measures each page name; the pages that fit are shown and the rest go into a "More" list at the end (`messages.shell.morePages`). The current page is always visible. Escape or a click outside closes the list. Checked at 1000, 1024, 1280 and 1440px in EN/RU/UK/EL on nine sections. Phones keep the fold-out list.
- **Illustrations.** The companion pictures in `src/components/companion/art.tsx` no longer repeat a gold sun; only "day" has one. Breathe for Life has its own picture (`breath`) instead of sharing the music one. Live photos must follow `src/lib/imagery/registry.ts` (local file, verified licence, credit in `docs/IMAGE_CREDITS.md`).

## How it was checked

A Playwright script measured the contrast of every visible text element on 30 members' pages in each of the three backgrounds (about 20,000 elements per run), including the colour stops of gradient banners. Before: 37 failures on plain backgrounds, more on banners (for example the Brain & Habit Quiz title, dark plum on purple), and about 1,170 text elements under 15px. After: no text below WCAG AA; the only remaining flags are decorative emoji and icons. `/mind` could not be measured headlessly (the page crashed the headless browser before and after this change). Text on photos was not measured.

### Stage 4c: Training Academy and Encyclopedia

- Training Academy home: the hero has a photo (`brain-reading`, already in the registry with its credit) beside the text, plus small fact chips. Learning Journey numbers each have a Lucide icon. Course cards show a course number on the cover, lift on hover, keep their buttons on one line at the bottom, and on wide screens lay out as two wide cards and three narrower ones. The five courses, fifty lessons, progress, and Continue Learning logic are unchanged.
- Encyclopedia home: the hero uses the registered `longevity` photo instead of the microscope drawing. Article cards are softer, with a display-font title, muted summary, and a secondary "Read Full Article" button so the page is not a wall of purple buttons.

### Stage 4d: Assessment and voice bar

- Lifestyle assessment: numbered step circles under the progress bar (done steps show a check, the current one is filled and named; on phones only the numbers show). They are a visual list with `aria-current="step"`, not links, so validation still runs between steps. The progress bar uses a teal-to-royal fill.
- Voice bar: while LifeZoi is reading aloud (`voice-bar-active`), the bar gets a teal ring and the play button a small pulsing gold dot; the pulse stops under reduced motion. No voice logic changed.
