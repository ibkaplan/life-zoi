# 21-day habit challenge

Owner request, 2026-11-29 (item 5 of the suggestion list): the member picks one habit, checks in daily, sees progress, and gets a reward at the end. In four languages, responsive, with large text, and tied into My Streaks & Achievements.

## Where it is

| Part | Where |
| --- | --- |
| Page | `/habit-challenge` (Dashboard section of the menu, and the footer) |
| Dashboard card | After the 7-day mini-courses on `/dashboard`: today's check-in, or an invitation to choose a habit |
| Rules and habit list | `src/lib/habit-challenge/challenge.ts` |
| Page and card | `src/components/habit-challenge/habit-challenge.tsx`, `habit-challenge.css` |
| Tests | `src/lib/habit-challenge/challenge.test.ts` |
| Translations | `src/lib/i18n/catalog/{uk,ru,el}/habit-challenge.json`, menu label in `src/lib/i18n/messages/*.ts` |

## Habits to choose from

Ten small habits plus "My own habit": a 10-minute walk, a glass of water in the morning, vegetables or fruit with one meal, five minutes of gentle stretching, three minutes of calm breathing, a regular bedtime, no screens for 30 minutes before bed, standing up and moving every hour, noting one good thing from the day, and reading for 10 minutes. Each has a "On a hard day" smaller version, a care line where it needs one (movement, breathing, water for people told to limit fluids), and a link to an existing LifeZoi page where one fits (checked by a test).

"My own habit" takes up to 80 characters. The field asks people not to write health details there.

## Rules (tested)

- One habit at a time. Progress is the number of different days checked in, on any days. There is no deadline and the days do not have to be in a row.
- A check-in is for today, or for yesterday when it was forgotten. Never a future day or a day before the start. Today's or yesterday's check-in can be undone.
- 21 check-ins finish the challenge. The reward is a medal card with the dates, and the "21-day habit" badge on My Streaks & Achievements (dated the day of the 21st check-in).
- Gentle notes at day 1, 7, and 14. "Days in a row now" shows from two days on, as encouragement only. After a pause the page says "Welcome back. Every check-in you made is still here." The words lost, missed, failed, and broken are not used.
- Choosing a different habit keeps the old one's check-ins in "My earlier habits", where it can be continued. Finished habits stay there with their date.

## Streaks and achievements

- Check-ins count as active days on My Streaks & Achievements: walking, stretching, and standing habits under Movement, calm breathing under Breathing and calm, the others under Check-ins. So they also feed the site-wide runs and day-count badges.
- New badge "21-day habit" (32 badges now).
- LifeZoi Daily counts "21-day habit check-ins" in the weekly report and as Daily Engagement days.

## Storage and privacy

A `habitChallenge` field inside the existing companion state (`src/lib/companion/state.ts`): on the account's `companion_state` row when signed in, otherwise in the browser. No migration. Nothing is sent to an AI or any outside service. The labeled sample writes nothing. "Clear my data" clears it with the rest of the companion state.

## Not checked

- Screenshots (project files folder `habit-challenge/`) were taken locally with a temporary sign-in bypass that was not committed, with browser storage. Check on the pull request's preview while signed in, on a phone and a computer.
- uk, ru, and el text was written by Claude and needs a read by a native speaker. The Russian and Ukrainian "I did it yesterday too" line uses (а)/(-ла) for both genders.
