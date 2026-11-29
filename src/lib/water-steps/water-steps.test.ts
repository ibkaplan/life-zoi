import { describe, expect, it } from "vitest";
import { emptyCompanion, isEmptyCompanion, sanitizeCompanion } from "@/lib/companion/state";
import {
  addSteps,
  addWater,
  DEFAULT_STEPS_GOAL,
  DEFAULT_WATER_GOAL,
  emptyWaterSteps,
  MAX_GLASSES,
  MAX_STEPS,
  parseStepInput,
  sanitizeWaterSteps,
  setGoals,
  setSteps,
  WATER_STEPS_DAYS,
  weekView,
} from "@/lib/water-steps/water-steps";

const today = "2026-11-29";

describe("water and steps counter", () => {
  it("starts empty with editable example goals", () => {
    const state = emptyWaterSteps();
    expect(state).toEqual({ waterGoal: DEFAULT_WATER_GOAL, stepsGoal: DEFAULT_STEPS_GOAL, days: {} });
    expect(isEmptyCompanion(emptyCompanion())).toBe(true);
  });

  it("adds and removes glasses without going below zero or past the limit", () => {
    let state = addWater(emptyWaterSteps(), today, 1);
    state = addWater(state, today, 1);
    expect(state.days[today]).toEqual({ water: 2, steps: 0 });
    state = addWater(state, today, -5);
    expect(state.days[today]).toBeUndefined();
    expect(addWater(emptyWaterSteps(), today, 500).days[today]?.water).toBe(MAX_GLASSES);
  });

  it("sets and adds steps, and ignores a bad date", () => {
    let state = setSteps(emptyWaterSteps(), today, 4321.6);
    expect(state.days[today]?.steps).toBe(4322);
    state = addSteps(state, today, 1000);
    expect(state.days[today]?.steps).toBe(5322);
    expect(setSteps(state, today, 10_000_000).days[today]?.steps).toBe(MAX_STEPS);
    expect(addSteps(state, "2026-02-30", 100)).toBe(state);
  });

  it("reads typed step counts with thousands separators", () => {
    expect(parseStepInput("6500")).toBe(6500);
    expect(parseStepInput(" 6 500 ")).toBe(6500);
    expect(parseStepInput("6,500")).toBe(6500);
    expect(parseStepInput("6.500")).toBe(6500);
    expect(parseStepInput("0")).toBe(0);
    expect(parseStepInput("")).toBeNull();
    expect(parseStepInput("-20")).toBeNull();
    expect(parseStepInput("lots")).toBeNull();
    expect(parseStepInput("200000")).toBeNull();
  });

  it("keeps goals inside their ranges", () => {
    const state = setGoals(emptyWaterSteps(), { water: 0, steps: 999_999 });
    expect(state.waterGoal).toBe(1);
    expect(state.stepsGoal).toBe(40000);
    expect(setGoals(state, { water: 6 })).toMatchObject({ waterGoal: 6, stepsGoal: 40000 });
  });

  it("cleans stored data: bad dates, bad numbers, empty days, and old history", () => {
    const days: Record<string, unknown> = {
      "2026-13-01": { water: 3, steps: 10 },
      [today]: { water: -2, steps: "many" },
      "2026-11-28": { water: 3.4, steps: 9000 },
    };
    for (let index = 0; index < WATER_STEPS_DAYS + 10; index += 1) {
      const date = new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10);
      days[date] = { water: 1, steps: 0 };
    }
    const clean = sanitizeWaterSteps({ waterGoal: "8", stepsGoal: 7000, days });
    expect(clean.waterGoal).toBe(DEFAULT_WATER_GOAL);
    expect(clean.stepsGoal).toBe(7000);
    expect(clean.days["2026-13-01"]).toBeUndefined();
    expect(clean.days[today]).toBeUndefined();
    expect(clean.days["2026-11-28"]).toEqual({ water: 3, steps: 9000 });
    expect(Object.keys(clean.days).length).toBeLessThanOrEqual(WATER_STEPS_DAYS);
    expect(sanitizeWaterSteps(null)).toEqual(emptyWaterSteps());
  });

  it("survives a round trip through the companion state", () => {
    const state = { ...emptyCompanion(), waterSteps: addWater(emptyWaterSteps(), today, 3) };
    const back = sanitizeCompanion(JSON.parse(JSON.stringify(state)));
    expect(back.waterSteps.days[today]).toEqual({ water: 3, steps: 0 });
    expect(isEmptyCompanion(back)).toBe(false);
    // Older saved copies have no waterSteps and get the empty default.
    expect(sanitizeCompanion({ ...state, waterSteps: undefined }).waterSteps).toEqual(emptyWaterSteps());
  });

  it("builds the last seven days, oldest first, and counts days at each goal", () => {
    let state = setGoals(emptyWaterSteps(), { water: 4, steps: 5000 });
    state = addWater(state, today, 5);
    state = setSteps(state, today, 2500);
    state = addWater(state, "2026-11-27", 2);
    state = setSteps(state, "2026-11-23", 6000);
    state = setSteps(state, "2026-11-22", 9000); // eight days ago: outside the week
    const week = weekView(state, today);
    expect(week.days.map((day) => day.date)).toEqual([
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
    ]);
    expect(week.days[6]).toMatchObject({ isToday: true, water: 5, steps: 2500, waterShare: 1, stepsShare: 0.5 });
    expect(week.days[4]).toMatchObject({ water: 2, waterShare: 0.5 });
    expect(week.waterGoalDays).toBe(1);
    expect(week.stepsGoalDays).toBe(1);
    expect(week.notedDays).toBe(3);
    expect(week.totalSteps).toBe(8500);
    expect(week.totalWater).toBe(7);
  });
});
