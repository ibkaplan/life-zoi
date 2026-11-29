# Water & steps counter

Requested on 2026-11-29. A card inside My Health Day on the members' home (`src/components/health-day/water-steps.tsx`), right below the four tiles.

## What it does

- Water: tap **+ 1 glass** each time; **Undo one** takes one away. A row of small glasses and a bar show today against the goal.
- Steps: type the number from a phone or watch (`6500`, `6 500`, `6,500`, and `6.500` are all read as 6500), or add 500, 1,000, or 2,000 after a walk. LifeZoi cannot count steps itself and says so on the card.
- Daily goal: the person's own. It starts at 8 glasses and 6,000 steps as editable examples, not a recommendation. Ranges: 1–20 glasses, 500–40,000 steps. The goal form says to follow a doctor's advice on fluids or walking when they have given any (some people are told to limit fluids).
- The last 7 days: two bars a day (water and steps) as a share of the goal, and "goal reached on N of 7 days". No streak, no score, no judgement. Screen readers get the day, glasses, and steps as text.

## Storage

`waterSteps` in the companion state (`src/lib/water-steps/water-steps.ts`): goals plus `days[YYYY-MM-DD] = { water, steps }`, at most 90 days, days with nothing noted are dropped. It is saved with the rest of the companion state, in this browser and in the `companion_state` table for a signed-in account. No migration: `companion_state.state` is JSON, and older saved copies get the empty default. With the labelled sample on, nothing is saved and the buttons are disabled. Nothing is sent to an AI or outside service.

## Checked

- `src/lib/water-steps/water-steps.test.ts` (adding, limits, typed input, goals, sanitizing, companion round trip, weekly view).
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
- Screenshots in the project files folder `water-steps/` (desktop EN, phone RU, phone UK at extra large text, Greek at 360px, empty state), taken on a temporary uncommitted preview page with browser-seeded example data.

## Not done

- ru, uk, and el text needs a read by a native speaker.
- No sync with phone health apps (Apple Health, Google Fit). That would need a native app or a paid service.
- My Health Day's reminder and the weekly doctor report do not use water or steps yet.
