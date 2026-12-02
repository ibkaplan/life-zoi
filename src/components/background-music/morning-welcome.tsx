"use client";

import { useSyncExternalStore } from "react";
import { useLocale } from "@/components/locale-provider";
import { useBackgroundMusic } from "@/components/background-music/provider";
import { MusicNoteIcon, PlayPauseButton, statusText } from "@/components/background-music/shared";
import { fmt } from "@/lib/i18n/config";
import { dayPartFor, type DayPart } from "@/lib/background-music/prefs";

function subscribeClock(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}
const currentPart = (): DayPart => dayPartFor(new Date().getHours());
const morning = (): DayPart => "morning";

/** The time of day on the visitor's own clock (the server renders morning). */
export function useDayPart(): DayPart {
  return useSyncExternalStore(subscribeClock, currentPart, morning);
}

/**
 * The music part of the dashboard welcome on its own: the short note and the PLAY MUSIC control.
 * Used inside the redesigned dashboard welcome (design system 2026-12). Music never starts on its own.
 */
export function WelcomeMusic() {
  const { messages: m } = useLocale();
  const music = useBackgroundMusic();
  const part = useDayPart();
  const off = music.ready && music.prefs.choice === "off";
  const showStatus = music.ready && !off && music.status !== "idle";
  return (
    <div className="welcome-music">
      {off ? (
        <p className="hint">{m.music.welcomeOff}</p>
      ) : (
        <div className="morning-actions">
          <span className="morning-note" aria-hidden="true">
            <MusicNoteIcon size={22} />
          </span>
          <PlayPauseButton label={part === "morning" ? m.music.playMorning : m.music.playMusic} className="btn morning-play" />
          <p className="welcome-music-note">{m.music.welcomeLede}</p>
        </div>
      )}
      {showStatus ? (
        <p className="hint" role="status">
          {statusText(m, music.status, music.holdReason)}
        </p>
      ) : null}
    </div>
  );
}

/** The dashboard greeting with the optional PLAY MORNING MUSIC control. Music never starts on its own here. */
export function MorningWelcome({ firstName }: { firstName?: string }) {
  const { messages: m } = useLocale();
  const music = useBackgroundMusic();
  // The server renders the morning greeting; the browser switches to the visitor's own clock.
  const part = useSyncExternalStore(subscribeClock, currentPart, morning);

  const greeting = firstName
    ? fmt(part === "morning" ? m.music.greetingMorningName : part === "afternoon" ? m.music.greetingAfternoonName : m.music.greetingEveningName, { name: firstName })
    : part === "morning" ? m.music.greetingMorning : part === "afternoon" ? m.music.greetingAfternoon : m.music.greetingEvening;
  const off = music.ready && music.prefs.choice === "off";
  const showStatus = music.ready && !off && music.status !== "idle";

  return (
    <section className="morning-welcome stack" aria-labelledby="morning-welcome-title">
      <span className="morning-glow" aria-hidden="true" />
      <p id="morning-welcome-title" className="morning-title">{greeting}</p>
      <p>{m.music.welcomeLede}</p>
      {off ? (
        <p className="hint">{m.music.welcomeOff}</p>
      ) : (
        <div className="morning-actions">
          <span className="morning-note" aria-hidden="true">
            <MusicNoteIcon size={26} />
          </span>
          <PlayPauseButton label={part === "morning" ? m.music.playMorning : m.music.playMusic} className="btn morning-play" />
        </div>
      )}
      {showStatus ? (
        <p className="hint" role="status">
          {statusText(m, music.status, music.holdReason)}
        </p>
      ) : null}
    </section>
  );
}
