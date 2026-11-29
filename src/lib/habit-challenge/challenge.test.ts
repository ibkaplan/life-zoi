import { statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { activityDays } from "@/lib/achievements/activity";
import { badgeStatuses } from "@/lib/achievements/badges";
import { emptyCalorieLog } from "@/lib/calories/storage";
import { emptyCompanion, isEmptyCompanion, sanitizeCompanion } from "@/lib/companion/state";
import { activeDates, activitiesIn } from "@/lib/daily/daily";
import { addIsoDays } from "@/lib/dates";
import { emptyAcademy } from "@/lib/growth-academy/progress";
import {
  CHALLENGE_DAYS,
  CHALLENGE_HABITS,
  HABIT_IDS,
  OWN_TEXT_LIMIT,
  checkIn,
  emptyHabitChallenge,
  finishDates,
  resumeChallenge,
  sanitizeHabitChallenge,
  setAside,
  startChallenge,
  summarizeRun,
  undoCheckIn,
  type HabitChallengeState,
} from "@/lib/habit-challenge/challenge";
import { emptySession } from "@/lib/types";

const APP = join(__dirname, "..", "..", "app", "(members)");
const TODAY = "2026-11-29";

function pageExists(href: string): boolean {
  try {
    return statSync(join(APP, href.split("#")[0].replace(/^\//, ""), "page.tsx")).isFile();
  } catch {
    return false;
  }
}

/** Check in on `days` consecutive days starting at `start`, as if each was "today". */
function checkInDays(state: HabitChallengeState, start: string, days: number): HabitChallengeState {
  let next = state;
  for (let i = 0; i < days; i += 1) next = checkIn(next, addIsoDays(start, i), addIsoDays(start, i));
  return next;
}

describe("21-day habit choices", () => {
  it("offers every habit once, with gentle text and links to existing members' pages", () => {
    expect(CHALLENGE_HABITS.map((habit) => habit.id)).toEqual([...HABIT_IDS]);
    for (const habit of CHALLENGE_HABITS) {
      expect(habit.title && habit.text && habit.tiny).toBeTruthy();
      if (habit.href) {
        expect(pageExists(habit.href), `${habit.id}: ${habit.href}`).toBe(true);
        expect(habit.linkLabel).toBeTruthy();
      }
    }
    expect(pageExists("/habit-challenge")).toBe(true);
  });

  it("uses no loss language, numbers to reach, or medical claims", () => {
    const words = CHALLENGE_HABITS.map((habit) => `${habit.title} ${habit.text} ${habit.tiny} ${habit.care}`)
      .join(" ")
      .toLowerCase();
    for (const word of ["lost", "missed", "fail", "broke", "cure", "treat", "risk", "%"]) expect(words).not.toContain(word);
  });
});

describe("21-day habit progress", () => {
  it("starts empty and stays out of an otherwise empty companion state", () => {
    expect(isEmptyCompanion(emptyCompanion())).toBe(true);
    const state = startChallenge(emptyHabitChallenge(), "walk", "", TODAY);
    expect(state.current).toMatchObject({ habitId: "walk", startedOn: TODAY, checkIns: [], finishedOn: "" });
    expect(isEmptyCompanion({ ...emptyCompanion(), habitChallenge: state })).toBe(false);
  });

  it("counts one check-in per day, for today or a forgotten yesterday only", () => {
    const start = "2026-11-20";
    let state = startChallenge(emptyHabitChallenge(), "water", "", start);
    state = checkIn(state, start, start);
    state = checkIn(state, start, start);
    expect(state.current?.checkIns).toEqual([start]);
    // Not before the start, not two days back, not tomorrow.
    expect(checkIn(state, addIsoDays(start, -1), start)).toBe(state);
    const later = addIsoDays(start, 5);
    expect(checkIn(state, addIsoDays(later, -2), later)).toBe(state);
    expect(checkIn(state, addIsoDays(later, 1), later)).toBe(state);
    state = checkIn(state, addIsoDays(later, -1), later);
    expect(state.current?.checkIns).toEqual([start, addIsoDays(later, -1)]);
  });

  it("finishes on the 21st day checked in, with any pauses, and earns the badge", () => {
    const start = "2026-10-01";
    let state = startChallenge(emptyHabitChallenge(), "breathe", "", start);
    state = checkInDays(state, start, 10);
    // A pause of a week takes nothing away.
    const back = addIsoDays(start, 17);
    const paused = summarizeRun(state.current!, back);
    expect(paused).toMatchObject({ count: 10, welcomeBack: true, inARow: 0, finished: false });
    state = checkInDays(state, back, 10);
    expect(summarizeRun(state.current!, addIsoDays(back, 9))).toMatchObject({ count: 20, remaining: 1, inARow: 10, welcomeBack: false });
    const last = addIsoDays(back, 10);
    state = checkIn(state, last, last);
    expect(state.current?.finishedOn).toBe(last);
    expect(summarizeRun(state.current!, last)).toMatchObject({ count: CHALLENGE_DAYS, finished: true, remaining: 0 });
    // Nothing more is added after the finish.
    expect(checkIn(state, addIsoDays(last, 1), addIsoDays(last, 1))).toBe(state);
    expect(finishDates(state)).toEqual([last]);

    const companion = { ...emptyCompanion(), habitChallenge: state };
    const days = activityDays({ companion, academy: emptyAcademy(), calories: emptyCalorieLog(), readings: [] }, last);
    expect(days.breathing).toHaveLength(CHALLENGE_DAYS);
    const badge = badgeStatuses(days, { habitFinishes: finishDates(state) }).find((item) => item.id === "habit-21");
    expect(badge).toMatchObject({ earnedOn: last, progress: 21 });
    expect(badgeStatuses(days).find((item) => item.id === "habit-21")?.earnedOn).toBe("");
  });

  it("marks the gentle milestones on the day they are reached", () => {
    let state = startChallenge(emptyHabitChallenge(), "read", "", TODAY);
    state = checkIn(state, TODAY, TODAY);
    expect(summarizeRun(state.current!, TODAY).milestoneToday).toBe(1);
    expect(summarizeRun(state.current!, addIsoDays(TODAY, 1)).milestoneToday).toBe(0);
    const start = "2026-11-01";
    const week = checkInDays(startChallenge(emptyHabitChallenge(), "read", "", start), start, 7);
    expect(summarizeRun(week.current!, addIsoDays(start, 6)).milestoneToday).toBe(7);
  });

  it("can undo today or yesterday, and undoing the 21st reopens the challenge", () => {
    const start = "2026-11-01";
    let state = checkInDays(startChallenge(emptyHabitChallenge(), "stand", "", start), start, CHALLENGE_DAYS);
    const last = addIsoDays(start, CHALLENGE_DAYS - 1);
    expect(state.current?.finishedOn).toBe(last);
    state = undoCheckIn(state, last, last);
    expect(state.current?.finishedOn).toBe("");
    expect(state.current?.checkIns).toHaveLength(CHALLENGE_DAYS - 1);
    // An older day cannot be taken back.
    expect(undoCheckIn(state, start, last)).toBe(state);
  });

  it("keeps a habit set aside with its check-ins, and can continue it", () => {
    let state = checkInDays(startChallenge(emptyHabitChallenge(), "veg", "", "2026-11-01"), "2026-11-01", 4);
    const id = state.current!.id;
    state = setAside(state);
    expect(state.current).toBeNull();
    expect(state.past[0]).toMatchObject({ id, checkIns: expect.arrayContaining(["2026-11-04"]) });
    state = startChallenge(state, "walk", "", TODAY);
    state = resumeChallenge(state, id);
    expect(state.current?.id).toBe(id);
    expect(state.current?.checkIns).toHaveLength(4);
    // The walk had no check-ins, so nothing was kept for it.
    expect(state.past).toHaveLength(0);
  });

  it("keeps the person's own habit words short, and only for 'My own habit'", () => {
    const long = "x".repeat(OWN_TEXT_LIMIT + 40);
    expect(startChallenge(emptyHabitChallenge(), "own", `  tea   after\ndinner `, TODAY).current?.ownText).toBe("tea after dinner");
    expect(startChallenge(emptyHabitChallenge(), "own", long, TODAY).current?.ownText).toHaveLength(OWN_TEXT_LIMIT);
    expect(startChallenge(emptyHabitChallenge(), "walk", "words", TODAY).current?.ownText).toBe("");
  });

  it("cleans saved data it cannot trust", () => {
    const clean = sanitizeHabitChallenge({
      current: { id: "x", habitId: "walk", startedOn: "2026-11-10", checkIns: ["2026-11-09", "2026-11-12", "2026-11-12", "not-a-date", 5], finishedOn: "2026-11-12" },
      past: [{ habitId: "unknown", startedOn: "2026-11-01" }, { id: "x", habitId: "read", startedOn: "2026-11-01", checkIns: [] }, "junk"],
    });
    expect(clean.current).toEqual({ id: "x", habitId: "walk", ownText: "", startedOn: "2026-11-10", checkIns: ["2026-11-12"], finishedOn: "" });
    expect(clean.past).toEqual([]);
    expect(sanitizeHabitChallenge(null)).toEqual(emptyHabitChallenge());
    expect(sanitizeCompanion({ habitChallenge: { current: { habitId: "water", startedOn: TODAY, checkIns: [TODAY] } } }).habitChallenge.current?.checkIns).toEqual([TODAY]);
  });

  it("adds check-ins to LifeZoi Daily's weekly counts and active days", () => {
    const state = checkInDays(startChallenge(emptyHabitChallenge(), "good-thing", "", "2026-11-23"), "2026-11-23", 3);
    const companion = { ...emptyCompanion(), habitChallenge: state };
    const window = { start: "2026-11-23", end: "2026-11-29" };
    expect(activitiesIn(emptySession(), companion, window).find((item) => item.id === "habit-challenge")?.count).toBe(3);
    expect(activeDates(emptySession(), companion, window)).toEqual(["2026-11-23", "2026-11-24", "2026-11-25"]);
  });
});
