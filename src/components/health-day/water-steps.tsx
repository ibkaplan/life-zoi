"use client";

import { useState, type FormEvent } from "react";
import { Droplets, Footprints } from "lucide-react";
import { useLocale, useT } from "@/components/locale-provider";
import { commitCompanion, useCompanion } from "@/lib/companion/store";
import { localISODate } from "@/lib/dates";
import { LOCALE_META } from "@/lib/i18n/config";
import {
  addSteps,
  addWater,
  dayOf,
  parseStepInput,
  setGoals,
  setSteps,
  STEP_CHUNKS,
  STEPS_GOAL_RANGE,
  WATER_GOAL_RANGE,
  weekView,
  type WaterStepsState,
} from "@/lib/water-steps/water-steps";

/**
 * Water & steps counter on My Health Day. The person taps a glass of water
 * or types the step count from their own phone or watch. LifeZoi cannot
 * measure either, so nothing is guessed. The goal is the person's own.
 */
export function WaterStepsCounter() {
  const t = useT();
  const { locale } = useLocale();
  const companion = useCompanion();
  const [stepText, setStepText] = useState("");
  const [stepError, setStepError] = useState("");
  const [goalsOpen, setGoalsOpen] = useState(false);
  const [waterGoalText, setWaterGoalText] = useState("");
  const [stepsGoalText, setStepsGoalText] = useState("");
  const [goalError, setGoalError] = useState("");
  const [announce, setAnnounce] = useState("");
  if (!companion.ready) return null;

  const lang = LOCALE_META[locale].htmlLang;
  const number = new Intl.NumberFormat(lang);
  const today = localISODate();
  const state = companion.state.waterSteps;
  const day = dayOf(state, today);
  const week = weekView(state, today);
  const readOnly = companion.saveMode === "sample";
  const dayName = (date: string) => new Intl.DateTimeFormat(lang, { weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  const longDay = (date: string) =>
    new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

  const change = (update: (current: WaterStepsState) => WaterStepsState, message: string) => {
    const saved = commitCompanion((current) => ({ ...current, waterSteps: update(current.waterSteps) }));
    if (saved) setAnnounce(message);
  };

  const water = (delta: number) => {
    const next = Math.max(0, day.water + delta);
    change((current) => addWater(current, today, delta), t("Water today: {count} of {goal} glasses", { count: next, goal: state.waterGoal }));
  };

  const quickSteps = (chunk: number) => {
    const next = day.steps + chunk;
    change((current) => addSteps(current, today, chunk), t("Steps today: {count}", { count: number.format(next) }));
  };

  const saveSteps = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = parseStepInput(stepText);
    if (value === null) {
      setStepError(t("Please type the number of steps, for example 4500."));
      return;
    }
    setStepError("");
    setStepText("");
    change((current) => setSteps(current, today, value), t("Steps today: {count}", { count: number.format(value) }));
  };

  const openGoals = () => {
    setWaterGoalText(String(state.waterGoal));
    setStepsGoalText(String(state.stepsGoal));
    setGoalError("");
    setGoalsOpen(true);
  };

  const saveGoals = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const waterGoal = Number(waterGoalText.trim());
    const stepsGoal = parseStepInput(stepsGoalText);
    const waterOk = Number.isInteger(waterGoal) && waterGoal >= WATER_GOAL_RANGE.min && waterGoal <= WATER_GOAL_RANGE.max;
    const stepsOk = stepsGoal !== null && stepsGoal >= STEPS_GOAL_RANGE.min && stepsGoal <= STEPS_GOAL_RANGE.max;
    if (!waterOk || !stepsOk) {
      setGoalError(
        t("Choose {waterMin}–{waterMax} glasses and {stepsMin}–{stepsMax} steps.", {
          waterMin: WATER_GOAL_RANGE.min,
          waterMax: WATER_GOAL_RANGE.max,
          stepsMin: number.format(STEPS_GOAL_RANGE.min),
          stepsMax: number.format(STEPS_GOAL_RANGE.max),
        }),
      );
      return;
    }
    change((current) => setGoals(current, { water: waterGoal, steps: stepsGoal as number }), t("Your goals are saved."));
    setGoalsOpen(false);
  };

  const waterShare = Math.min(1, day.water / state.waterGoal);
  const stepsShare = Math.min(1, day.steps / state.stepsGoal);

  return (
    <article className="lzd-card ws" aria-labelledby="ws-title">
      <div className="ws-head">
        <p className="hd-match-kind">
          
          {t("Water & steps")}
        </p>
        <h3 id="ws-title">{t("Water and steps today")}</h3>
        <p className="hd-hint">{t("Tap a glass when you drink one. For steps, copy the number from your phone or watch. LifeZoi cannot count them for you.")}</p>
      </div>

      {readOnly ? <p className="hd-hint" role="note">{t("The sample is on, so nothing you tap is saved.")}</p> : null}

      <div className="ws-today">
        <section className="ws-box ws-water" aria-labelledby="ws-water-title">
          <h4 id="ws-water-title">
            <Droplets className="ws-ico" size={18} aria-hidden="true" focusable="false" /> 
            {t("Water")}
          </h4>
          <p className="ws-count">
            {t("{count} of {goal} glasses", { count: day.water, goal: state.waterGoal })}
          </p>
          <div
            className="ws-bar"
            role="progressbar"
            aria-label={t("Water today")}
            aria-valuemin={0}
            aria-valuemax={state.waterGoal}
            aria-valuenow={Math.min(day.water, state.waterGoal)}
            aria-valuetext={t("{count} of {goal} glasses", { count: day.water, goal: state.waterGoal })}
          >
            <span style={{ width: `${Math.round(waterShare * 100)}%` }} />
          </div>
          <div className="ws-glasses" aria-hidden="true">
            {Array.from({ length: Math.max(state.waterGoal, day.water) }, (_, index) => (
              <span key={index} className={index < day.water ? "ws-glass ws-glass-full" : "ws-glass"} />
            ))}
          </div>
          <div className="ws-actions">
            <button type="button" className="ws-btn ws-btn-main" onClick={() => water(1)} disabled={readOnly}>
              {t("+ 1 glass")}
            </button>
            <button type="button" className="ws-btn" onClick={() => water(-1)} disabled={readOnly || day.water === 0}>
              {t("Undo one")}
            </button>
          </div>
          {day.water >= state.waterGoal ? <p className="ws-done">{t("You reached your water goal today.")}</p> : null}
        </section>

        <section className="ws-box ws-steps" aria-labelledby="ws-steps-title">
          <h4 id="ws-steps-title">
            <Footprints className="ws-ico" size={18} aria-hidden="true" focusable="false" /> 
            {t("Steps")}
          </h4>
          <p className="ws-count">
            {t("{count} of {goal} steps", { count: number.format(day.steps), goal: number.format(state.stepsGoal) })}
          </p>
          <div
            className="ws-bar ws-bar-steps"
            role="progressbar"
            aria-label={t("Steps today")}
            aria-valuemin={0}
            aria-valuemax={state.stepsGoal}
            aria-valuenow={Math.min(day.steps, state.stepsGoal)}
            aria-valuetext={t("{count} of {goal} steps", { count: number.format(day.steps), goal: number.format(state.stepsGoal) })}
          >
            <span style={{ width: `${Math.round(stepsShare * 100)}%` }} />
          </div>
          <form className="ws-form" onSubmit={saveSteps} noValidate>
            <label htmlFor="ws-step-input">{t("Steps so far today")}</label>
            <div className="ws-form-row">
              <input
                id="ws-step-input"
                inputMode="numeric"
                autoComplete="off"
                placeholder={number.format(day.steps || 4500)}
                value={stepText}
                onChange={(event) => setStepText(event.target.value)}
                aria-invalid={stepError ? true : undefined}
                aria-describedby={stepError ? "ws-step-error" : undefined}
                disabled={readOnly}
              />
              <button type="submit" className="ws-btn ws-btn-main" disabled={readOnly}>
                {t("Save")}
              </button>
            </div>
            {stepError ? (
              <p id="ws-step-error" className="ws-error" role="alert">
                {stepError}
              </p>
            ) : null}
          </form>
          <div className="ws-actions" role="group" aria-label={t("Add steps after a walk")}>
            {STEP_CHUNKS.map((chunk) => (
              <button key={chunk} type="button" className="ws-btn" onClick={() => quickSteps(chunk)} disabled={readOnly}>
                {t("+ {count}", { count: number.format(chunk) })}
              </button>
            ))}
          </div>
          {day.steps >= state.stepsGoal ? <p className="ws-done">{t("You reached your steps goal today.")}</p> : null}
        </section>
      </div>

      <section className="ws-week" aria-labelledby="ws-week-title">
        <h4 id="ws-week-title">{t("The last 7 days")}</h4>
        {week.notedDays === 0 ? (
          <p className="hd-hint">{t("Nothing noted this week yet. Your days will appear here.")}</p>
        ) : (
          <p className="hd-hint">
            {t("Water goal reached on {water} of 7 days. Steps goal reached on {steps} of 7 days.", {
              water: week.waterGoalDays,
              steps: week.stepsGoalDays,
            })}
          </p>
        )}
        <ol className="ws-chart">
          {week.days.map((item) => (
            <li key={item.date} className={item.isToday ? "ws-day ws-day-today" : "ws-day"}>
              <span className="sr-only">
                {longDay(item.date)}:{" "}
                {t("{count} of {goal} glasses", { count: item.water, goal: state.waterGoal })},{" "}
                {t("{count} of {goal} steps", { count: number.format(item.steps), goal: number.format(state.stepsGoal) })}
              </span>
              <span className="ws-cols" aria-hidden="true">
                <span className="ws-col ws-col-water">
                  <span style={{ height: `${Math.round(item.waterShare * 100)}%` }} />
                </span>
                <span className="ws-col ws-col-steps">
                  <span style={{ height: `${Math.round(item.stepsShare * 100)}%` }} />
                </span>
              </span>
              <span className="ws-day-name" aria-hidden="true">
                {dayName(item.date)}
              </span>
            </li>
          ))}
        </ol>
        <p className="ws-legend" aria-hidden="true">
          <span className="ws-key ws-key-water" /> {t("Water")} <span className="ws-key ws-key-steps" /> {t("Steps")}
          <span className="ws-legend-note"> · {t("A full bar means you reached your goal.")}</span>
        </p>
      </section>

      {goalsOpen ? (
        <form className="ws-goals" onSubmit={saveGoals} noValidate>
          <h4>{t("My daily goals")}</h4>
          <p className="hd-hint">
            {t("Pick numbers that feel right for you. If a doctor has told you how much to drink or how far to walk, follow that advice.")}
          </p>
          <label htmlFor="ws-goal-water">{t("Glasses of water a day")}</label>
          <input
            id="ws-goal-water"
            inputMode="numeric"
            value={waterGoalText}
            onChange={(event) => setWaterGoalText(event.target.value)}
            aria-describedby={goalError ? "ws-goal-error" : undefined}
          />
          <label htmlFor="ws-goal-steps">{t("Steps a day")}</label>
          <input
            id="ws-goal-steps"
            inputMode="numeric"
            value={stepsGoalText}
            onChange={(event) => setStepsGoalText(event.target.value)}
            aria-describedby={goalError ? "ws-goal-error" : undefined}
          />
          {goalError ? (
            <p id="ws-goal-error" className="ws-error" role="alert">
              {goalError}
            </p>
          ) : null}
          <div className="ws-actions">
            <button type="submit" className="ws-btn ws-btn-main">
              {t("Save goals")}
            </button>
            <button type="button" className="ws-btn" onClick={() => setGoalsOpen(false)}>
              {t("Cancel")}
            </button>
          </div>
        </form>
      ) : (
        <div className="ws-goals-line">
          <p className="hd-hint">
            {t("Your goals: {water} glasses and {steps} steps a day.", { water: state.waterGoal, steps: number.format(state.stepsGoal) })}
          </p>
          <button type="button" className="ws-btn" onClick={openGoals} disabled={readOnly}>
            {t("Change my goals")}
          </button>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </article>
  );
}
