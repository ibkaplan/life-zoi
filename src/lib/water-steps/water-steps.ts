import { addIsoDays, isRealISODate } from "@/lib/dates";

/**
 * Water & steps counter on My Health Day. The person types or taps their own
 * numbers: glasses of water and the step count from their phone or watch.
 * LifeZoi cannot measure either. The daily goal is the person's own choice,
 * starting from an editable example, not a medical target. Saved with the rest
 * of the companion state (this browser, and the signed-in account when the
 * companion_state table exists). Nothing is sent to an AI or outside service.
 */

export type WaterStepsDay = { water: number; steps: number };

export type WaterStepsState = {
  /** Glasses a day the person wants to aim for. */
  waterGoal: number;
  /** Steps a day the person wants to aim for. */
  stepsGoal: number;
  /** Local date (YYYY-MM-DD) → what the person noted that day. */
  days: Record<string, WaterStepsDay>;
};

/** Starting examples the person can change. Not a recommendation for anyone in particular. */
export const DEFAULT_WATER_GOAL = 8;
export const DEFAULT_STEPS_GOAL = 6000;

export const WATER_GOAL_RANGE = { min: 1, max: 20 } as const;
export const STEPS_GOAL_RANGE = { min: 500, max: 40000 } as const;
/** More than this in one day is not a real count. */
export const MAX_GLASSES = 40;
export const MAX_STEPS = 100000;
/** Days kept. The weekly view needs 7; the rest is a little history. */
export const WATER_STEPS_DAYS = 90;
/** Quick-add buttons for steps. */
export const STEP_CHUNKS = [500, 1000, 2000] as const;

export function emptyWaterSteps(): WaterStepsState {
  return { waterGoal: DEFAULT_WATER_GOAL, stepsGoal: DEFAULT_STEPS_GOAL, days: {} };
}

export function isEmptyWaterSteps(state: WaterStepsState): boolean {
  return Object.keys(state.days).length === 0 && state.waterGoal === DEFAULT_WATER_GOAL && state.stepsGoal === DEFAULT_STEPS_GOAL;
}

function whole(value: unknown, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function cleanWaterGoal(value: unknown): number {
  return whole(value, WATER_GOAL_RANGE.min, WATER_GOAL_RANGE.max) ?? DEFAULT_WATER_GOAL;
}

export function cleanStepsGoal(value: unknown): number {
  return whole(value, STEPS_GOAL_RANGE.min, STEPS_GOAL_RANGE.max) ?? DEFAULT_STEPS_GOAL;
}

export function sanitizeWaterSteps(value: unknown): WaterStepsState {
  const row = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  const rawDays = row.days && typeof row.days === "object" && !Array.isArray(row.days) ? (row.days as Record<string, unknown>) : {};
  const days: Record<string, WaterStepsDay> = {};
  const dates = Object.keys(rawDays).filter(isRealISODate).sort().slice(-WATER_STEPS_DAYS);
  for (const date of dates) {
    const day = rawDays[date];
    const item = day && typeof day === "object" ? (day as Record<string, unknown>) : {};
    const water = whole(item.water, 0, MAX_GLASSES) ?? 0;
    const steps = whole(item.steps, 0, MAX_STEPS) ?? 0;
    if (water > 0 || steps > 0) days[date] = { water, steps };
  }
  return { waterGoal: cleanWaterGoal(row.waterGoal), stepsGoal: cleanStepsGoal(row.stepsGoal), days };
}

export function dayOf(state: WaterStepsState, date: string): WaterStepsDay {
  return state.days[date] ?? { water: 0, steps: 0 };
}

function withDay(state: WaterStepsState, date: string, day: WaterStepsDay): WaterStepsState {
  const days = { ...state.days };
  if (day.water > 0 || day.steps > 0) days[date] = day;
  else delete days[date];
  return sanitizeWaterSteps({ ...state, days });
}

/** Add (or with a negative number, take away) glasses for a day. Never below zero. */
export function addWater(state: WaterStepsState, date: string, glasses: number): WaterStepsState {
  if (!isRealISODate(date)) return state;
  const day = dayOf(state, date);
  return withDay(state, date, { ...day, water: Math.min(MAX_GLASSES, Math.max(0, day.water + Math.round(glasses))) });
}

/** Add steps to a day, for example after a walk. */
export function addSteps(state: WaterStepsState, date: string, steps: number): WaterStepsState {
  if (!isRealISODate(date)) return state;
  const day = dayOf(state, date);
  return withDay(state, date, { ...day, steps: Math.min(MAX_STEPS, Math.max(0, day.steps + Math.round(steps))) });
}

/** Replace the day's step count with the number from a phone or watch. */
export function setSteps(state: WaterStepsState, date: string, steps: number): WaterStepsState {
  if (!isRealISODate(date) || !Number.isFinite(steps)) return state;
  const day = dayOf(state, date);
  return withDay(state, date, { ...day, steps: Math.min(MAX_STEPS, Math.max(0, Math.round(steps))) });
}

export function setGoals(state: WaterStepsState, goals: { water?: number; steps?: number }): WaterStepsState {
  return {
    ...state,
    waterGoal: goals.water === undefined ? state.waterGoal : cleanWaterGoal(goals.water),
    stepsGoal: goals.steps === undefined ? state.stepsGoal : cleanStepsGoal(goals.steps),
  };
}

/**
 * Typed step counts: digits only, with spaces, commas, or dots as thousands
 * separators ("6 500", "6,500", "6.500"). Returns null for anything else.
 */
export function parseStepInput(text: string): number | null {
  const cleaned = text.trim().replace(/[\s  ,.']/g, "");
  if (!/^\d{1,6}$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return value <= MAX_STEPS ? value : null;
}

export type WeekDay = WaterStepsDay & {
  date: string;
  isToday: boolean;
  /** 0–1 share of the goal reached, for drawing a bar. */
  waterShare: number;
  stepsShare: number;
};

export type WeekView = {
  days: WeekDay[];
  /** Days in these seven with each goal reached. */
  waterGoalDays: number;
  stepsGoalDays: number;
  /** Days in these seven with anything noted. */
  notedDays: number;
  totalSteps: number;
  totalWater: number;
};

/** The last seven days, oldest first, ending today. */
export function weekView(state: WaterStepsState, today: string): WeekView {
  const days: WeekDay[] = [];
  for (let back = 6; back >= 0; back -= 1) {
    const date = addIsoDays(today, -back);
    const day = dayOf(state, date);
    days.push({
      date,
      ...day,
      isToday: back === 0,
      waterShare: Math.min(1, day.water / state.waterGoal),
      stepsShare: Math.min(1, day.steps / state.stepsGoal),
    });
  }
  return {
    days,
    waterGoalDays: days.filter((day) => day.water >= state.waterGoal).length,
    stepsGoalDays: days.filter((day) => day.steps >= state.stepsGoal).length,
    notedDays: days.filter((day) => day.water > 0 || day.steps > 0).length,
    totalSteps: days.reduce((sum, day) => sum + day.steps, 0),
    totalWater: days.reduce((sum, day) => sum + day.water, 0),
  };
}
