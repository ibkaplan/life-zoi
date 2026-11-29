"use client";

import "@/components/habit-challenge/habit-challenge.css";
import Link from "next/link";
import { useState } from "react";
import { formatDay, useToday } from "@/components/growth-academy/shared";
import { useLocale, useT } from "@/components/locale-provider";
import { useSession } from "@/components/session-provider";
import { LoadingState } from "@/components/sources";
import { commitCompanion, useCompanion } from "@/lib/companion/store";
import type { CompanionState } from "@/lib/companion/state";
import { addIsoDays } from "@/lib/dates";
import {
  CHALLENGE_DAYS,
  CHALLENGE_HABITS,
  CHALLENGE_NOTE,
  OWN_TEXT_LIMIT,
  challengeHabit,
  checkIn,
  resumeChallenge,
  setAside,
  startChallenge,
  summarizeRun,
  undoCheckIn,
  type ChallengeHabitId,
  type ChallengeRun,
  type HabitChallengeState,
} from "@/lib/habit-challenge/challenge";
import type { Translate } from "@/lib/i18n/translate";

export const HABIT_CHALLENGE_PATH = "/habit-challenge";

function habitName(run: Pick<ChallengeRun, "habitId" | "ownText">, t: Translate): string {
  return run.habitId === "own" && run.ownText ? run.ownText : t(challengeHabit(run.habitId).title);
}

/** 21 calm cells: filled for each day checked in, outlined for the days still ahead. */
function Cells({ count, t }: { count: number; t: Translate }) {
  return (
    <ol className="hc-cells" aria-label={t("Days checked in: {done} of {total}", { done: count, total: CHALLENGE_DAYS })}>
      {Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1).map((day) => (
        <li key={day} className="hc-cell" data-done={day <= count} aria-hidden="true">
          {day <= count ? "✓" : day}
        </li>
      ))}
    </ol>
  );
}

function milestoneText(milestone: number, t: Translate): string {
  if (milestone === 1) return t("Day one is done. A good start.");
  if (milestone === 7) return t("One week of your habit. It is starting to feel familiar.");
  if (milestone === 14) return t("Two weeks! Only seven check-ins to go.");
  return "";
}

/**
 * 21-day habit challenge. `variant="page"` is /habit-challenge with the habit
 * choice, the check-in, the reward, and earlier habits. `variant="dashboard"`
 * is a short card with today's check-in. Saved with the companion state;
 * nothing is sent to an AI or any outside service.
 */
export function HabitChallenge({ variant }: { variant: "page" | "dashboard" }) {
  const { ready, sample } = useSession();
  const companion = useCompanion();
  const t = useT();
  const { locale } = useLocale();
  const today = useToday();
  const [notSaved, setNotSaved] = useState(false);
  const [choosing, setChoosing] = useState(false);

  if (!ready || !companion.ready) return <LoadingState label={t("Loading your 21-day habit…")} />;

  const state = companion.state.habitChallenge;
  const save = (change: (current: HabitChallengeState) => HabitChallengeState) => {
    const ok = commitCompanion((all: CompanionState) => ({ ...all, habitChallenge: change(all.habitChallenge) }));
    setNotSaved(!ok);
    return ok;
  };
  const sampleNote =
    notSaved && sample ? (
      <p className="hc-note" role="status">
        {t("The sample is on, so nothing is saved.")}
      </p>
    ) : null;
  const current = state.current;

  if (variant === "dashboard") {
    return (
      <section className="hc hc-dash" aria-labelledby="hc-dash-title">
        <p className="hc-kicker">{t("21-day habit challenge")}</p>
        {current ? (
          <CurrentRun run={current} today={today} locale={locale} t={t} compact save={save} onNew={() => save(setAside)} />
        ) : (
          <div className="hc-head">
            <h2 id="hc-dash-title">{t("Pick one small habit for 21 days")}</h2>
            <p>{t("Check in on the days you do it. After 21 check-ins you get a badge. There is no deadline, and a pause takes nothing away.")}</p>
            <div className="hc-actions">
              <Link className="btn btn-primary" href={HABIT_CHALLENGE_PATH}>
                {t("Choose my habit")}
              </Link>
            </div>
          </div>
        )}
        {sampleNote}
      </section>
    );
  }

  const showPicker = !current || choosing;
  const past = state.past;

  return (
    <div className="hc stack-lg">
      <section className="hc-head">
        <p className="hc-kicker">{t("Dashboard")}</p>
        <h1>{t("21-day habit challenge")}</h1>
        <p className="lede">
          {t("Choose one small habit and check in on each day you do it. When you reach 21 check-ins, you earn the 21-day habit badge. Go at your own pace: any day counts, and a pause never takes anything away.")}
        </p>
        <p className="hc-note">{t(CHALLENGE_NOTE)}</p>
      </section>
      {sampleNote}

      {current && !choosing ? (
        <section className="hc-card" aria-labelledby="hc-dash-title">
          <CurrentRun
            run={current}
            today={today}
            locale={locale}
            t={t}
            save={save}
            onNew={() => {
              if (current.finishedOn) save(setAside);
              else setChoosing(true);
            }}
          />
        </section>
      ) : null}

      {showPicker ? (
        <Picker
          t={t}
          underWay={current && !current.finishedOn ? habitName(current, t) : ""}
          onCancel={current ? () => setChoosing(false) : null}
          onStart={(habitId, ownText) => {
            if (save((s) => startChallenge(s, habitId, ownText, today))) setChoosing(false);
          }}
        />
      ) : null}

      {past.length > 0 ? (
        <section className="hc-card" aria-labelledby="hc-past-title">
          <h2 id="hc-past-title">{t("My earlier habits")}</h2>
          <ul className="hc-past">
            {past.map((run) => {
              const habit = challengeHabit(run.habitId);
              return (
                <li key={run.id} className="hc-past-item" data-done={Boolean(run.finishedOn)}>
                  <span className="hc-icon" aria-hidden="true">
                    {run.finishedOn ? "🏅" : habit.icon}
                  </span>
                  <div>
                    <p className="hc-past-name">{habitName(run, t)}</p>
                    <p className="hc-note">
                      {run.finishedOn
                        ? t("21 days done on {date}", { date: formatDay(run.finishedOn, locale) })
                        : t("Days checked in: {done} of {total}. Set aside for now.", { done: run.checkIns.length, total: CHALLENGE_DAYS })}
                    </p>
                  </div>
                  {run.finishedOn ? null : (
                    <button type="button" className="btn btn-secondary" onClick={() => save((s) => resumeChallenge(s, run.id))}>
                      {t("Continue this habit")}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <p className="hc-link-row">
        <Link href="/progress/achievements">{t("See My Streaks & Achievements")}</Link>
        <Link href="/dashboard">{t("Back to my Dashboard")}</Link>
      </p>
    </div>
  );
}

function CurrentRun({
  run,
  today,
  locale,
  t,
  compact = false,
  save,
  onNew,
}: {
  run: ChallengeRun;
  today: string;
  locale: string;
  t: Translate;
  compact?: boolean;
  save: (change: (state: HabitChallengeState) => HabitChallengeState) => boolean;
  onNew: () => void;
}) {
  const habit = challengeHabit(run.habitId);
  const summary = summarizeRun(run, today);
  const yesterday = addIsoDays(today, -1);
  const name = habitName(run, t);

  if (summary.finished) {
    return (
      <div className="hc-reward" role="status">
        <span className="hc-medal" aria-hidden="true">
          🏅
        </span>
        <h2 id="hc-dash-title">{t("You did it: 21 days of your habit!")}</h2>
        <p className="hc-name">
          <span aria-hidden="true">{habit.icon}</span> {name}
        </p>
        <p>
          {t("From {start} to {end}, you checked in on 21 days. You earned the 21-day habit badge, and it is now on My Streaks & Achievements.", {
            start: formatDay(run.checkIns[0] ?? run.startedOn, locale),
            end: formatDay(run.finishedOn, locale),
          })}
        </p>
        <p className="hc-note">{t("Keep the habit going if it feels good, or choose a new one. Both are a fine next step.")}</p>
        <div className="hc-actions">
          {compact ? (
            <Link className="btn btn-primary" href={HABIT_CHALLENGE_PATH}>
              {t("Open my 21-day habit")}
            </Link>
          ) : (
            <>
              <button type="button" className="btn btn-primary" onClick={onNew}>
                {t("Choose a new 21-day habit")}
              </button>
              <Link className="btn btn-secondary" href="/progress/achievements">
                {t("See my badge")}
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  const milestone = milestoneText(summary.milestoneToday, t);
  return (
    <div className="hc-run">
      <div className="hc-title-row">
        <span className="hc-icon" aria-hidden="true">
          {habit.icon}
        </span>
        <h2 id="hc-dash-title">{name}</h2>
      </div>
      <p className="hc-count">
        {t("Days checked in: {done} of {total}", { done: summary.count, total: CHALLENGE_DAYS })}
      </p>
      <Cells count={summary.count} t={t} />
      {summary.inARow >= 2 ? <p className="hc-kind">{t("Days in a row now: {days}.", { days: summary.inARow })}</p> : null}
      {summary.welcomeBack ? <p className="hc-kind">{t("Welcome back. Every check-in you made is still here.")}</p> : null}
      {milestone ? (
        <p className="hc-kind hc-milestone" role="status">
          {milestone}
        </p>
      ) : null}

      <div className="hc-today">
        {summary.checkedToday ? (
          <>
            <p className="hc-kind" role="status">
              {t("Checked in for today. Well done!")}{" "}
              {t("Check-ins to go: {left}.", { left: summary.remaining })}
            </p>
            <div className="hc-actions">
              <button type="button" className="btn btn-ghost" onClick={() => save((s) => undoCheckIn(s, today, today))}>
                {t("Undo today's check-in")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p>{compact ? t("Did you do your habit today?") : t(habit.text)}</p>
            <div className="hc-actions">
              <button type="button" className="btn btn-primary hc-big" onClick={() => save((s) => checkIn(s, today, today))}>
                {t("I did it today")}
              </button>
            </div>
          </>
        )}
        {summary.canAddYesterday ? (
          <button type="button" className="hc-text-btn" onClick={() => save((s) => checkIn(s, yesterday, today))}>
            {t("I did it yesterday too, but forgot to check in")}
          </button>
        ) : null}
        {!summary.checkedToday && !compact ? <p className="hc-note">{t("Today is still open, with no rush.")}</p> : null}
      </div>

      {compact ? (
        <div className="hc-link-row">
          <Link href={HABIT_CHALLENGE_PATH}>{t("Open my 21-day habit")}</Link>
        </div>
      ) : (
        <>
          <p className="hc-tiny">
            <strong>{t("On a hard day:")}</strong> {t(habit.tiny)}
          </p>
          {habit.care ? <p className="hc-note">{t(habit.care)}</p> : null}
          <p className="hc-note">{t("Started on {date}.", { date: formatDay(run.startedOn, locale) })}</p>
          <div className="hc-link-row">
            {habit.href ? <Link href={habit.href}>{t(habit.linkLabel)}</Link> : null}
            {run.checkIns.includes(yesterday) ? (
              <button type="button" className="hc-text-btn" onClick={() => save((s) => undoCheckIn(s, yesterday, today))}>
                {t("Undo yesterday's check-in")}
              </button>
            ) : null}
            <button type="button" className="hc-text-btn" onClick={onNew}>
              {t("Choose a different habit")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Picker({
  t,
  underWay,
  onCancel,
  onStart,
}: {
  t: Translate;
  underWay: string;
  onCancel: (() => void) | null;
  onStart: (habitId: ChallengeHabitId, ownText: string) => void;
}) {
  const [picked, setPicked] = useState<ChallengeHabitId | "">("");
  const [ownText, setOwnText] = useState("");
  const ownMissing = picked === "own" && !ownText.trim();
  return (
    <section className="hc-card" aria-labelledby="hc-pick-title">
      <h2 id="hc-pick-title">{t("Choose one habit")}</h2>
      <p>{t("Pick something small that you can do even on a busy day. One habit at a time works best.")}</p>
      {underWay ? (
        <p className="hc-note">{t("Your check-ins for “{habit}” are kept, and you can continue it later.", { habit: underWay })}</p>
      ) : null}
      <fieldset className="hc-choices">
        <legend className="hc-sr">{t("Choose one habit")}</legend>
        {CHALLENGE_HABITS.map((habit) => (
          <label key={habit.id} className="hc-choice" data-picked={picked === habit.id}>
            <input type="radio" name="hc-habit" value={habit.id} checked={picked === habit.id} onChange={() => setPicked(habit.id)} />
            <span className="hc-icon" aria-hidden="true">
              {habit.icon}
            </span>
            <span className="hc-choice-text">
              <span className="hc-choice-title">{t(habit.title)}</span>
              <span className="hc-note">{t(habit.text)}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {picked === "own" ? (
        <label className="hc-own">
          <span className="hc-choice-title">{t("My habit is:")}</span>
          <input type="text" value={ownText} maxLength={OWN_TEXT_LIMIT} onChange={(event) => setOwnText(event.target.value)} placeholder={t("For example: a cup of herbal tea after dinner")} />
          <span className="hc-note">{t("Please do not write health details here. A few words about the habit are enough.")}</span>
        </label>
      ) : null}
      <div className="hc-actions">
        <button type="button" className="btn btn-primary hc-big" disabled={!picked || ownMissing} onClick={() => picked && onStart(picked, ownText)}>
          {t("Start my 21 days")}
        </button>
        {onCancel ? (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            {t("Keep my current habit")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
