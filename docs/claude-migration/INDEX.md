# lifeZoi Claude Code migration index

Read this file first.

## Project

lifeZoi is a responsive web app for habit reflection, WHAT IF? lifestyle illustrations, evidence-informed educational guidance, and simple progress tracking. WHAT IF? is a feature, not the product name. The app must not diagnose, promise a lifespan, or present uncertain estimates as medical facts.

| | |
| --- | --- |
| Repository | https://github.com/ibkaplan/life-zoi |
| Default branch | `main` |
| Visibility | Public |
| Production site | https://www.lifezoi.com (lifezoi.com and life-zoi.vercel.app redirect there with 308) |
| Product owner named in the project brief | Igor Kaplansky (GitHub login `ibkaplan`) |
| Other contributor | Igor’s wife, in a separate Cursor setup. Her agents and tracker are not visible from this project. |
| Snapshot used for these docs | `main` at `1d6a333` (2026-11-05 inspection) |

## Architecture in brief

`main` is a Next.js 16 App Router application (TypeScript, React 19, Tailwind CSS 4). The session adapter is Supabase. Signed-in assessment answers, scenarios, goals, and check-ins are stored with the anon key and row level security when the public URL and anon key are set. Otherwise those answers stay in `sessionStorage`. `GET /api/status` reports `authentication: "supabase"` and `persistence: "account"` only in that connected case. Change Lab, Your Life Matters, wellness notes, and the assistant thread stay in the tab. The assistant is a development mock and refuses any other `AI_PROVIDER`. MedlinePlus is queried by LOINC code only. Search indexing is off (`robots` metadata and `X-Robots-Tag`).

https://github.com/ibkaplan/life-zoi/pull/1 was a second implementation. On 2026-11-05 it was closed and had never been merged. `main` is the tree to edit. The owner confirmed that on 2026-11-05 (LZ-3).

## Migration status

Migration documentation landed in pull request #2 (`c9f003a`) and was refreshed in #11. On 2026-11-05 the owner approved the Claude readiness report and LZ-3 (`main` is canonical). Claude verified `main` locally and in production and recorded it in #12 and the close-out pull request. The Claude side of [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md) is complete. The owner still has to save any Cursor chat notes worth keeping and archive the Cursor agents. Claude cannot reach Cursor.

## Documents

| Document | Use it for |
| --- | --- |
| [CLAUDE.md](../../CLAUDE.md) | Short operating rules for every Claude Code session |
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) | Product, stack, architecture, and what is actually built |
| [PROJECT_KNOWLEDGE.md](PROJECT_KNOWLEDGE.md) | Permanent rules, decisions, pitfalls, and gaps |
| [ACTIVE_WORK.md](ACTIVE_WORK.md) | Open pull request, unfinished work, and next actions |
| [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md) | Runtimes, commands, integrations, and manual setup |
| [AGENT_ARCHITECTURE.md](AGENT_ARCHITECTURE.md) | Cursor coordinator and agents that were visible |
| [CLAUDE_WORKFLOW.md](CLAUDE_WORKFLOW.md) | Coordinator and worker workflow in Claude Code |
| [AUTOMATIONS.md](AUTOMATIONS.md) | Schedules and triggers, including those that do not exist |
| [CDN_USAGE.md](CDN_USAGE.md) | Vercel request and transfer baseline, and the rules that keep them low |
| [CHAIR_YOGA_LIBRARY.md](CHAIR_YOGA_LIBRARY.md) | Chair Yoga Studio videos, what was verified, and how to add more |
| [DAILY_MOVEMENT_LIBRARY.md](DAILY_MOVEMENT_LIBRARY.md) | Daily Movement videos, the morning and evening plan rules, and what was verified |
| [WELLNESS_VIDEO_LIBRARY.md](WELLNESS_VIDEO_LIBRARY.md) | Wellness Library video collection (14 activities × 6 lengths), what was verified, missing lengths, and how to add videos |
| [BRAIN_QUIZ_DAILY.md](BRAIN_QUIZ_DAILY.md) | Brain & Habit Quiz daily training: fresh five a day in local time, rotation, built Logic/Numbers puzzles, My Brain Journey history and milestones, saved in companion_state |
| [LIFEZOI_DAILY.md](LIFEZOI_DAILY.md) | LifeZoi Daily: one idea a day from the assessment, optional feeling tap, three separate progress indicators, weekly report |
| [MINI_COURSES.md](MINI_COURSES.md) | 7-day mini-courses on the dashboard: three courses, one short practice a day, gentle progress with no streaks |
| [HABIT_CHALLENGE.md](HABIT_CHALLENGE.md) | 21-day habit challenge at `/habit-challenge`: pick one habit, check in on any 21 days, medal and badge at the end, counts toward My Streaks & Achievements, saved in companion_state |
| [TRAINING_ACADEMY.md](TRAINING_ACADEMY.md) | Training Academy: five personal-growth courses, 50 lessons, practice feedback, achievements, My Growth Journey, academy_state storage, voice |
| [SITE_ACHIEVEMENTS.md](SITE_ACHIEVEMENTS.md) | My Streaks & Achievements at `/progress/achievements`: site-wide active days, gentle runs, 31 badges, read from existing records with no migration |
| [TRAINING_ACADEMY_TRANSLATION_REVIEW.md](TRAINING_ACADEMY_TRANSLATION_REVIEW.md) | Training Academy lessons in Russian, Ukrainian, Greek: phrases a native speaker should check |
| [GUIDED_SESSIONS.md](GUIDED_SESSIONS.md) | Voice-guided Pilates, yoga, stretching, breathing, relaxation, and meditation: one player, the LifeZoi voice, music ducking, My Day launch, saved history, and voice upgrade options |
| [MY_HEALTH_DAY.md](MY_HEALTH_DAY.md) | My Health Day on the members' home: today's habits, movement, breathing, food, Fact of the Day; feeling-matched breathing, music, movement (fixed rules, no AI) |
| [WATER_STEPS.md](WATER_STEPS.md) | Water & steps counter in My Health Day: tap a glass, type steps from a phone or watch, own daily goal, last 7 days, saved in companion_state |
| [VOICE_COMPANION.md](VOICE_COMPANION.md) | Voice companion: spoken welcome by profile status, hands-free listening, local voice commands in four languages, guided-session start event, LifeZoi AI microphone |
| [HEALTH_AGE_QUIZ.md](HEALTH_AGE_QUIZ.md) | Public 2-minute “What is your health age?” check at `/free/health-age`: the one-year rule, what is never stored, share card, owner decision 2026-11-25 |
| [READING_COMFORT.md](READING_COMFORT.md) | Text size (normal, large, extra large) and the calm layout: the "Aa" header button, Settings, saved on the device and in companion_state, and how the one-line desktop menu stays on one line |
| [HEALTH_DIARY.md](HEALTH_DIARY.md) | Blood pressure, sugar & cholesterol diary at `/my-health/diary`: what the site cannot measure, ranges and sources, safety notes, health_readings table, export and delete |
| [WEEKLY_REPORT.md](WEEKLY_REPORT.md) | Weekly one-page report for a doctor at `/my-health/report`: diary readings plus sleep and mood, print, CSV, not a diagnosis |
| [FREE_TOOLS.md](FREE_TOOLS.md) | Free public calculators under `/free`: calories, water, sleep, blood pressure ranges; sources, SEO, the shared hub list |
| [INSTALLABLE_APP.md](INSTALLABLE_APP.md) | Installable app and offline use: what the service worker keeps, offline pages, offline notice, sign-out clearing |
| [REMINDERS.md](REMINDERS.md) | My reminders at `/my-health/reminders`: timed reminders for blood pressure, blood sugar, and daily habits; banner and optional browser notification; browser storage only, no migration |
| [DAILY_TIP.md](DAILY_TIP.md) | Daily tip by email or Telegram at `/daily/tip`: tip bank in four languages, choices, Telegram linking, messaging adapter, dry-run send, and what must be set up before anything is sent |
| [CALORIE_COUNTER.md](CALORIE_COUNTER.md) | Nutrition calorie counter: food search, photo of a plate through the free Gemini tier, its conditions, storage, and what is not done yet |
| [FIND_MY_MOVEMENT_VIDEOS.md](FIND_MY_MOVEMENT_VIDEOS.md) | Find My Movement: 60 videos, filters, licensing, gaps, and voice |
| [LIFEZOI_MIND.md](LIFEZOI_MIND.md) | LifeZoi Mind: rule-based voice and text companion, PHQ-9 and GAD-7, safety handling, exercises, 7-day plan, Psychology Encyclopedia, consented progress, provider research |
| [EMAIL_CHALLENGE.md](EMAIL_CHALLENGE.md) | 7-day email challenge at `/free/challenge`: consent, confirmation, one-click stop, challenge_signups table, sending switched off until the owner sets Resend and a schedule |
| [REVIEWS_FEEDBACK.md](REVIEWS_FEEDBACK.md) | Reviews & Feedback: ratings, reviews, suggestions, moderation dashboard, You asked, we listened!, storage and privacy rules |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Colours, heading and text tones, fonts, capitals, minimum text size, the one-line desktop menu, illustration variety |
| [PAGE_BACKGROUNDS.md](PAGE_BACKGROUNDS.md) | Page backgrounds: Calm Blue, Soft Rose, Classic Ivory, the Automatic rule, contrast limits |
| [HEALTH_TIPS.md](HEALTH_TIPS.md) | Public Health tips blog at `/blog`: articles, video links, share buttons, sitemap, why indexing is still off |
| [HEALTH_ENCYCLOPEDIA.md](HEALTH_ENCYCLOPEDIA.md) | Health Encyclopedia and LifeZoi AI: content rules, editorial workflow, migration, AI library mode, free-model research, and what is not done yet |
| [MEET_LIFEZOI.md](MEET_LIFEZOI.md) | Public voice demo at /free/meet: scripted conversation in four languages, browser speech, captions, no AI or microphone |
| [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md) | Checks before relying on Claude Code and retiring Cursor |
| [INVITE_A_FRIEND.md](INVITE_A_FRIEND.md) | Invite a Friend at `/friends`: personal link, 7-day Together challenge, friend badges, friend_challenge table and counts-only summary |
| [DOCUMENT_PROCESSING_PLAN.md](DOCUMENT_PROCESSING_PLAN.md) | Future rules for lab documents. Not implemented. |

## Recommended reading order

1. This index.
2. [CLAUDE.md](../../CLAUDE.md) — rules that apply to every change.
3. [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) — what the software is.
4. [PROJECT_KNOWLEDGE.md](PROJECT_KNOWLEDGE.md) — constraints that are easy to violate.
5. [ACTIVE_WORK.md](ACTIVE_WORK.md) — the open canonical-tree checkbox and launch reviews.
6. [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md) — how to run it.
7. [DOCUMENT_PROCESSING_PLAN.md](DOCUMENT_PROCESSING_PLAN.md) — do not build upload from this plan alone.
8. [AGENT_ARCHITECTURE.md](AGENT_ARCHITECTURE.md) and [CLAUDE_WORKFLOW.md](CLAUDE_WORKFLOW.md) — how work was coordinated and how to continue.
9. [AUTOMATIONS.md](AUTOMATIONS.md) — do not expect hidden schedulers.
10. [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md) — prove the new environment before leaving Cursor.

## Agents that existed

Visible from this Cursor project on 2026-11-05. Igor’s wife has a second Cursor setup whose agents are not in this list.

| Agent | Role | Status seen |
| --- | --- | --- |
| [lifeZoi web app](https://cursor.com/agents/bc-df653408-8f63-4fd1-bd42-4e04dfa09f6e) (`bc-df653408-8f63-4fd1-bd42-4e04dfa09f6e`) | Coordinator. Tracker is the project store `notes.md`, not git. | Idle. Model recorded as Claude Opus. No branch on the agent record. |
| [Merge stacked app work](https://cursor.com/agents/bc-ba2e5916-e902-5eca-96cb-2eace1639ac8) (`bc-ba2e5916-e902-5eca-96cb-2eace1639ac8`) | Integrated the stacked app into `main` as pull request #8. | Idle. |
| [Blue button contrast](https://cursor.com/agents/bc-b910e6d5-7db7-5dc7-9f80-11f1a4f1a0b1) (`bc-b910e6d5-7db7-5dc7-9f80-11f1a4f1a0b1`) | Primary button contrast, pull request #9. | Idle. |
| [LifeZoi web app](https://cursor.com/agents/bc-efe0545d-9f0c-5bcb-9551-93e15378ce49) (`bc-efe0545d-9f0c-5bcb-9551-93e15378ce49`) | Built the alternative app, pull request #1. | Idle. That pull request is closed and was not merged. |
| [Verify merged lifeZoi pages](https://cursor.com/agents/bc-3073812f-5e00-5bf8-9506-46876dee1c1b) (`bc-3073812f-5e00-5bf8-9506-46876dee1c1b`) | Visible idle run. No branch on the record. Work product not read. | Idle. |
| [lifeZoi application](https://cursor.com/agents/bc-bc67516b-2cce-5d31-9ade-5337fb5df8d6) (`bc-bc67516b-2cce-5d31-9ade-5337fb5df8d6`) | No branch or pull request in accessible metadata. | Idle. |
| Local lifeZoi clone (`bc-52dc787f-c35a-51fa-8c57-6796ebe25a65`) | Cloned the repo to `~/github/life-zoi` on Igor’s MacBook Air through a Cursor self-hosted worker. | Not in the agent list this run could read. No self-hosted worker was connected at inspection. |
| Claude Code migration (`bc-d9827e20-0c85-51e9-8d6d-eaa0b1f3ed8c`) | Wrote and is refreshing this documentation. | This task. |

See [AGENT_ARCHITECTURE.md](AGENT_ARCHITECTURE.md).

## Active priorities

1. Edit `main`. Pull request #1 is already closed and was not merged.
2. LZ-3 is answered: on 2026-11-05 the owner approved `main` as canonical. Do not revive pull request #1.
3. Before any public launch: privacy, security, scientific, and legal review. Keep `noindex`. Review 988 wording and the population life-table copy.
4. Do not turn on a paid AI provider or document upload without the controls in [DOCUMENT_PROCESSING_PLAN.md](DOCUMENT_PROCESSING_PLAN.md).

## Known missing information

- Cursor conversation transcripts and the coordinator’s full operating prompt were not in git and were not copied here.
- Which person or agent pushed `2ed8ef7` and `a6bfdcc` directly to `main` is not linked from the accessible agent metadata.
- The idle agent `bc-bc67516b-2cce-5d31-9ade-5337fb5df8d6` has no recorded artifact.
- On 2026-11-05 GitHub reported `main` as `protected: false`. GitHub requires no review or check, so the coordinator runs the checks before merging.
- No Cursor automation id was available to look up. None were found in GitHub Actions or in this agent’s subscriptions.
- Supabase and AI secret values were not read. The README says a live Supabase project already has the account tables. This refresh did not query that database.
- Igor’s wife’s Cursor agents and tracker.
- The local-clone agent’s transcript. The tracker marks LZ-6 done.
- The live homepage was not browsed on 2026-11-05.

## Integrations that still need a person

Tab-only mode needs no secrets. Accounts need the public Supabase URL and anon key in the host, not in git. A paid model and document upload are not configured. Vercel already hosts the repo. Details: [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md).

## Initialize the Claude coordinator

1. Open the GitHub repository in a Claude Code Project after this documentation is on `main`.
2. Confirm the session loaded root `CLAUDE.md`.
3. Read this index, then [ACTIVE_WORK.md](ACTIVE_WORK.md) and [PROJECT_KNOWLEDGE.md](PROJECT_KNOWLEDGE.md).
4. Use one coordinator session. Do not start parallel implementation workers on the same files. Do not reopen pull request #1 unless the owner asks.
5. Track new work in GitHub issues or pull requests so it survives outside Cursor’s project store.
6. Follow [CLAUDE_WORKFLOW.md](CLAUDE_WORKFLOW.md) for model choice and delegation. The Claude Ultra subscription is not an unlimited pool.

## First verification task

From a clean checkout of `main`:

```bash
npm ci
npm test
npm run typecheck
npm run lint
```

Then start `npm run dev` and request `GET /api/status`. With Supabase variables unset, expect `persistence` `development` and `authentication` `not-configured`. With the public URL and anon key set, expect `persistence` `account` and `authentication` `supabase`. Confirm sample data is labeled. A population figure, if shown, must keep the “not an individual prediction” label. Confirm `GET /api/ai-assistant` reports mock mode.

## Before retiring Cursor

Complete [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md). Leave Cursor agents running until a person confirms Claude can edit, test, and open pull requests. Do not delete the Cursor project store until LZ-3 is answered and the safety rules are accepted in Claude. A local checkout belongs in Claude Desktop or local Claude Code, not in a Cursor self-hosted worker.
