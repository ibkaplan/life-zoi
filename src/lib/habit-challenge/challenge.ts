import { addIsoDays, isRealISODate } from "@/lib/dates";
import { msg } from "@/lib/i18n/translate";

/**
 * 21-day habit challenge: the person picks one small habit and checks in on
 * the days they did it. After 21 check-in days they get a calm reward (a badge
 * here and on My Streaks & Achievements).
 *
 * Rules, checked by tests:
 * - One habit at a time. Progress is the number of different days checked in,
 *   on any days the person chose. There is no deadline.
 * - A check-in is for today, or for yesterday when it was forgotten. Never a
 *   future day, never a day before the challenge started.
 * - A pause takes nothing away. The words "lost", "missed", "failed", and
 *   "broken" are never used; after a pause the page says "Welcome back".
 * - Days in a row are shown as encouragement only. They do not change progress.
 * - Nothing is measured, scored, or sent anywhere. The state is saved inside
 *   the companion state, like the 7-day mini-courses.
 */

export const CHALLENGE_DAYS = 21;
/** Gentle milestones on the way, besides the finish. */
export const MILESTONES = [1, 7, 14] as const;
export const OWN_TEXT_LIMIT = 80;
const PAST_LIMIT = 30;

export const HABIT_IDS = ["walk", "water", "veg", "stretch", "breathe", "bedtime", "screens", "stand", "good-thing", "read", "own"] as const;
export type ChallengeHabitId = (typeof HABIT_IDS)[number];

/** Which area of My Streaks & Achievements a check-in counts toward. */
export type HabitArea = "movement" | "breathing" | "checkin";

export type ChallengeHabit = {
  id: ChallengeHabitId;
  icon: string;
  title: string;
  /** What to do on a normal day. */
  text: string;
  /** The smallest version, for a busy or low day. */
  tiny: string;
  /** A short safety line, when the habit needs one. */
  care: string;
  area: HabitArea;
  /** An existing LifeZoi page that helps, or "" when none fits. */
  href: string;
  linkLabel: string;
};

const MOVE_CARE = msg("Move gently and stay within what feels comfortable. Stop if anything hurts or you feel dizzy.");

export const CHALLENGE_HABITS: readonly ChallengeHabit[] = [
  {
    id: "walk",
    icon: "🚶",
    title: msg("A 10-minute walk"),
    text: msg("Take an easy walk, outside or around your home, at a pace where you can still talk."),
    tiny: msg("On a busy day, two minutes of walking still counts."),
    care: MOVE_CARE,
    area: "movement",
    href: "/academy/move",
    linkLabel: msg("Open Movement"),
  },
  {
    id: "water",
    icon: "💧",
    title: msg("A glass of water in the morning"),
    text: msg("Drink a glass of water soon after you wake up. Keep a glass or bottle where you will see it."),
    tiny: msg("A few sips still counts."),
    care: msg("If your doctor has asked you to limit fluids, follow their advice instead."),
    area: "checkin",
    href: "",
    linkLabel: "",
  },
  {
    id: "veg",
    icon: "🥕",
    title: msg("Vegetables or fruit with one meal"),
    text: msg("Add a portion of vegetables or fruit to one meal of the day."),
    tiny: msg("A handful of anything fresh, frozen, or tinned still counts."),
    care: "",
    area: "checkin",
    href: "/academy/meals",
    linkLabel: msg("Open Nutrition"),
  },
  {
    id: "stretch",
    icon: "🧘",
    title: msg("Five minutes of gentle stretching"),
    text: msg("Stretch slowly for five minutes, standing or seated. A short chair yoga video can guide you."),
    tiny: msg("One slow stretch of your neck and shoulders still counts."),
    care: MOVE_CARE,
    area: "movement",
    href: "/academy/move/studio/chair-yoga",
    linkLabel: msg("Open Chair Yoga Studio"),
  },
  {
    id: "breathe",
    icon: "🌬️",
    title: msg("Three minutes of calm breathing"),
    text: msg("Breathe slowly through your nose for three minutes, with the out-breath a little longer than the in-breath."),
    tiny: msg("Three slow breaths still count."),
    care: msg("Breathe softly and never hold your breath. If you feel dizzy or uncomfortable, stop and breathe normally."),
    area: "breathing",
    href: "/breathe/practice",
    linkLabel: msg("Open Breathe for Life"),
  },
  {
    id: "bedtime",
    icon: "🌙",
    title: msg("A regular bedtime"),
    text: msg("Go to bed at about the same time each night, give or take half an hour."),
    tiny: msg("Starting to wind down at your usual time still counts."),
    care: "",
    area: "checkin",
    href: "",
    linkLabel: "",
  },
  {
    id: "screens",
    icon: "📵",
    title: msg("No screens for 30 minutes before bed"),
    text: msg("Put the phone, tablet, and TV away half an hour before sleep. Read, listen to calm music, or simply rest."),
    tiny: msg("Ten screen-free minutes before bed still count."),
    care: "",
    area: "checkin",
    href: "/library/music",
    linkLabel: msg("Open My Music"),
  },
  {
    id: "stand",
    icon: "🪑",
    title: msg("Stand up and move every hour"),
    text: msg("When you sit for a long time, stand up and move for a minute or two once an hour."),
    tiny: msg("Standing up and stretching once still counts."),
    care: MOVE_CARE,
    area: "movement",
    href: "/academy/move/breaks",
    linkLabel: msg("Open movement breaks"),
  },
  {
    id: "good-thing",
    icon: "🌼",
    title: msg("Note one good thing from the day"),
    text: msg("Before bed, think of or write down one good thing that happened today, however small."),
    tiny: msg("Thinking of one good moment still counts."),
    care: "",
    area: "checkin",
    href: "",
    linkLabel: "",
  },
  {
    id: "read",
    icon: "📖",
    title: msg("Read for 10 minutes"),
    text: msg("Read something you enjoy for ten minutes: a book, a magazine, or an article."),
    tiny: msg("One page still counts."),
    care: "",
    area: "checkin",
    href: "/library",
    linkLabel: msg("Open the Health Library"),
  },
  {
    id: "own",
    icon: "✏️",
    title: msg("My own habit"),
    text: msg("Choose one small, kind habit of your own. Small enough to do on a busy day."),
    tiny: msg("Doing a smaller version still counts."),
    care: "",
    area: "checkin",
    href: "",
    linkLabel: "",
  },
];

export const CHALLENGE_NOTE = msg("General wellness ideas, not medical advice. If you have a health condition, check with your doctor before changing your routine.");

export function isChallengeHabitId(value: unknown): value is ChallengeHabitId {
  return typeof value === "string" && (HABIT_IDS as readonly string[]).includes(value);
}

export function challengeHabit(id: ChallengeHabitId): ChallengeHabit {
  return CHALLENGE_HABITS.find((habit) => habit.id === id) ?? CHALLENGE_HABITS[CHALLENGE_HABITS.length - 1];
}

// ---------- state ----------

export type ChallengeRun = {
  /** The day it started, plus the habit, so two runs never share an id. */
  id: string;
  habitId: ChallengeHabitId;
  /** The person's own words, only for "My own habit". */
  ownText: string;
  startedOn: string;
  /** Distinct local dates checked in, sorted, at most 21. */
  checkIns: string[];
  /** The day of the 21st check-in, or "". */
  finishedOn: string;
};

export type HabitChallengeState = {
  current: ChallengeRun | null;
  /** Finished runs and runs set aside, newest first. */
  past: ChallengeRun[];
};

export function emptyHabitChallenge(): HabitChallengeState {
  return { current: null, past: [] };
}

export function isEmptyHabitChallenge(state: HabitChallengeState): boolean {
  return !state.current && state.past.length === 0;
}

export function cleanOwnText(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, OWN_TEXT_LIMIT) : "";
}

function sanitizeRun(value: unknown): ChallengeRun | null {
  const row = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  if (!row || !isChallengeHabitId(row.habitId)) return null;
  if (typeof row.startedOn !== "string" || !isRealISODate(row.startedOn)) return null;
  const startedOn = row.startedOn;
  const checkIns = [...new Set((Array.isArray(row.checkIns) ? row.checkIns : []).filter((date): date is string => typeof date === "string" && isRealISODate(date) && date >= startedOn))]
    .sort()
    .slice(0, CHALLENGE_DAYS);
  const finishedOn = checkIns.length >= CHALLENGE_DAYS ? checkIns[CHALLENGE_DAYS - 1] : "";
  const id = typeof row.id === "string" && /^[a-z0-9-]{1,40}$/.test(row.id) ? row.id : `${startedOn}-${row.habitId}`;
  const ownText = row.habitId === "own" ? cleanOwnText(row.ownText) : "";
  return { id, habitId: row.habitId, ownText, startedOn, checkIns, finishedOn };
}

export function sanitizeHabitChallenge(value: unknown): HabitChallengeState {
  const row = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  const current = sanitizeRun(row.current);
  const seen = new Set(current ? [current.id] : []);
  const past = (Array.isArray(row.past) ? row.past : [])
    .map(sanitizeRun)
    .filter((run): run is ChallengeRun => run !== null && !seen.has(run.id) && Boolean(seen.add(run.id)))
    .slice(0, PAST_LIMIT);
  return { current, past };
}

// ---------- updates (pure) ----------

function toPast(state: HabitChallengeState): ChallengeRun[] {
  const { current } = state;
  // A run with no check-ins leaves nothing worth keeping.
  if (!current || current.checkIns.length === 0) return state.past;
  return [current, ...state.past.filter((run) => run.id !== current.id)].slice(0, PAST_LIMIT);
}

/** Start a new 21 days with one habit. A run already under way is kept in the past list. */
export function startChallenge(state: HabitChallengeState, habitId: ChallengeHabitId, ownText: string, today: string): HabitChallengeState {
  const text = habitId === "own" ? cleanOwnText(ownText) : "";
  let id = `${today}-${habitId}`;
  const taken = new Set([...state.past.map((run) => run.id), state.current?.id ?? ""]);
  for (let n = 2; taken.has(id); n += 1) id = `${today}-${habitId}-${n}`;
  return { current: { id, habitId, ownText: text, startedOn: today, checkIns: [], finishedOn: "" }, past: toPast(state) };
}

/** Put the current habit aside. Its check-ins are kept and it can be continued later. */
export function setAside(state: HabitChallengeState): HabitChallengeState {
  return { current: null, past: toPast(state) };
}

/** Continue a habit that was set aside, with the days already checked in. */
export function resumeChallenge(state: HabitChallengeState, id: string): HabitChallengeState {
  const run = state.past.find((item) => item.id === id);
  if (!run || run.finishedOn) return state;
  return { current: run, past: toPast({ ...state, past: state.past.filter((item) => item.id !== id) }) };
}

/** The days a check-in may be added for: today, and yesterday when it is not before the start. */
export function canCheckIn(run: ChallengeRun, date: string, today: string): boolean {
  if (run.finishedOn) return false;
  if (date !== today && date !== addIsoDays(today, -1)) return false;
  return date >= run.startedOn && !run.checkIns.includes(date);
}

export function checkIn(state: HabitChallengeState, date: string, today: string): HabitChallengeState {
  const run = state.current;
  if (!run || !canCheckIn(run, date, today)) return state;
  const checkIns = [...run.checkIns, date].sort();
  const finishedOn = checkIns.length >= CHALLENGE_DAYS ? checkIns[CHALLENGE_DAYS - 1] : "";
  return { ...state, current: { ...run, checkIns, finishedOn } };
}

/** Take back a check-in for today or yesterday, for a tap by mistake. */
export function undoCheckIn(state: HabitChallengeState, date: string, today: string): HabitChallengeState {
  const run = state.current;
  if (!run || (date !== today && date !== addIsoDays(today, -1)) || !run.checkIns.includes(date)) return state;
  const checkIns = run.checkIns.filter((item) => item !== date);
  return { ...state, current: { ...run, checkIns, finishedOn: "" } };
}

// ---------- reading ----------

/** Days in a row up to today. When today is still open, the run up to yesterday counts. */
function daysInARow(dates: readonly string[], today: string): number {
  const set = new Set(dates);
  let cursor = set.has(today) ? today : addIsoDays(today, -1);
  let count = 0;
  while (cursor && set.has(cursor)) {
    count += 1;
    cursor = addIsoDays(cursor, -1);
  }
  return count;
}

export type ChallengeSummary = {
  count: number;
  remaining: number;
  finished: boolean;
  checkedToday: boolean;
  /** Yesterday can still be added (it was not checked in, and is not before the start). */
  canAddYesterday: boolean;
  /** Days in a row up to today, counting yesterday when today is still open. Encouragement only. */
  inARow: number;
  /** The last check-in was before yesterday: the page says "Welcome back". */
  welcomeBack: boolean;
  /** The milestone just reached today (1, 7, or 14), or 0. */
  milestoneToday: number;
};

export function summarizeRun(run: ChallengeRun, today: string): ChallengeSummary {
  const count = run.checkIns.length;
  const checkedToday = run.checkIns.includes(today);
  const yesterday = addIsoDays(today, -1);
  const last = run.checkIns.at(-1) ?? "";
  const reachedToday = checkedToday && last === today ? count : 0;
  return {
    count,
    remaining: Math.max(0, CHALLENGE_DAYS - count),
    finished: Boolean(run.finishedOn),
    checkedToday,
    canAddYesterday: canCheckIn(run, yesterday, today),
    inARow: daysInARow(run.checkIns, today),
    welcomeBack: count > 0 && !checkedToday && last < yesterday,
    milestoneToday: (MILESTONES as readonly number[]).includes(reachedToday) ? reachedToday : 0,
  };
}

/** Every run, current first. */
export function allRuns(state: HabitChallengeState): ChallengeRun[] {
  return state.current ? [state.current, ...state.past] : [...state.past];
}

/** Check-in dates per achievements area, from every run. */
export function checkInDaysByArea(state: HabitChallengeState): Record<HabitArea, string[]> {
  const out: Record<HabitArea, string[]> = { movement: [], breathing: [], checkin: [] };
  for (const run of allRuns(state)) out[challengeHabit(run.habitId).area].push(...run.checkIns);
  return out;
}

/** The days each 21-day habit was finished, sorted. */
export function finishDates(state: HabitChallengeState): string[] {
  return allRuns(state)
    .map((run) => run.finishedOn)
    .filter(Boolean)
    .sort();
}

/** Check-ins between two dates, inclusive. */
export function checkInsIn(state: HabitChallengeState, start: string, end: string): string[] {
  return allRuns(state).flatMap((run) => run.checkIns.filter((date) => date >= start && date <= end));
}
