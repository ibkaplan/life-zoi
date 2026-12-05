"use client";

import "@/components/dashboard-assistant.css";
import "@/components/imagery/imagery.css";
import Link from "next/link";
import { useLocale, useT } from "@/components/locale-provider";
import { Apple, ArrowRight, Brain, Droplets, Footprints, GraduationCap, MoonStar, Sparkles, Wind, type LucideIcon } from "lucide-react";
import { useDayPart, WelcomeMusic } from "@/components/background-music/morning-welcome";
import { NewsSections } from "@/components/news-sections";
import { firstNameOf } from "@/lib/news/greeting";
import { WellnessScoreCard } from "@/components/wellness-score-card";
import { AssistantMascot } from "@/components/imagery/assistant-mascot";
import { LzPhoto } from "@/components/imagery/lz-photo";
import { TopicGallery } from "@/components/imagery/topic-gallery";
import { RecommendationsPanel } from "@/components/recommendations-panel";
import { fmt, LOCALE_META } from "@/lib/i18n/config";
import { useSession } from "@/components/session-provider";
import { formatMonth, localISODate, monthKey } from "@/lib/dates";
import { assessmentHasAnswers } from "@/lib/labels";
import { LoadingState } from "@/components/sources";
import { DIGNITY_NOTE, purposeReflection } from "@/lib/purpose";
import { ReviewInvitation } from "@/components/feedback/review-invitation";
import { HabitChallenge } from "@/components/habit-challenge/habit-challenge";
import { MiniCourses } from "@/components/courses/mini-courses";
import { EditorialImg, PhotoTile, ProgressRing } from "@/components/premium/premium";
import { wellnessScore } from "@/lib/wellness-score";

type TodayKey = "movement" | "nutrition" | "hydration" | "sleep" | "breathing" | "brain" | "growth" | "recommendations";

/** The eight daily-overview cards. Each opens a page that already exists; none shows a number. */
const TODAY: { key: TodayKey; href: string; icon: LucideIcon }[] = [
  { key: "movement", href: "/academy/move/studio/daily-movement", icon: Footprints },
  { key: "nutrition", href: "/academy/meals", icon: Apple },
  { key: "hydration", href: "/#ws-title", icon: Droplets },
  { key: "sleep", href: "/guided", icon: MoonStar },
  { key: "breathing", href: "/breathe", icon: Wind },
  { key: "brain", href: "/focus", icon: Brain },
  { key: "growth", href: "/training-academy", icon: GraduationCap },
  { key: "recommendations", href: "#recommendations", icon: Sparkles },
];

export function DashboardView() {
  const { ready, session, sample } = useSession();
  const { locale, messages: m } = useLocale();
  const t = useT();
  const d = m.dashboard;
  const l = m.labels;
  const part = useDayPart();
  if (!ready) return <LoadingState label={m.common.loadingSession} />;

  const latest = session.history[0] ?? null;
  const draftStarted = assessmentHasAnswers(session.draft);
  const month = monthKey(localISODate());
  const monthCheckIns = session.checkIns.filter((item) => item.date.startsWith(month));
  const done = monthCheckIns.filter((item) => item.done).length;
  const name = latest?.answers.displayName || session.draft.displayName;
  const first = sample ? undefined : firstNameOf(name);
  const score = wellnessScore(session.history);
  const hello = first
    ? fmt(part === "morning" ? d.helloMorningName : part === "afternoon" ? d.helloAfternoonName : d.helloEveningName, { name: first })
    : part === "morning" ? d.helloMorning : part === "afternoon" ? d.helloAfternoon : d.helloEvening;

  return (
    <div className="stack-lg dash pz-dash">
      <section className="dash-welcome" aria-labelledby="dash-welcome-title">
        <div className="dash-welcome-copy">
          <EditorialImg id="coupleLaugh" decorative className="pz-welcome-photo" sizes="40vw" />
          <p className="kicker">{d.kicker}</p>
          <h1 id="dash-welcome-title">{hello}</h1>
          <p className="dash-welcome-sub">{d.journeyLine}</p>
          <p className="dash-welcome-note">{d.lede}</p>
          <WelcomeMusic />
        </div>
        <aside className="dash-assistant" aria-labelledby="dash-assistant-title">
          <span className="dash-assistant-stage"><AssistantMascot className="dash-assistant-mascot" /></span>
          <div className="dash-assistant-copy">
            <p className="dash-assistant-kicker">{d.assistantArea}</p>
            <h2 id="dash-assistant-title">{d.assistantTitle}</h2>
            <p>{d.assistantText}</p>
            <Link className="btn btn-primary" href="/ai-assistant">
              {d.assistantOpen}
            </Link>
            <p className="dash-assistant-hint">{d.assistantHint}</p>
          </div>
        </aside>
      </section>
      <section className="dash-today" aria-labelledby="dash-today-title">
        <header className="dash-section-head">
          <p className="kicker">{d.todayKicker}</p>
          <h2 id="dash-today-title">{d.todayTitle}</h2>
          <p className="muted">{d.todayText}</p>
        </header>
        <ul className="dash-today-grid">
          {TODAY.map(({ key, href, icon: Icon }) => (
            <li key={key}>
              <Link className="dash-today-card" data-area={key} href={href}>
                <span className="dash-today-icon"><Icon size={22} strokeWidth={1.9} aria-hidden="true" focusable="false" /></span>
                <span className="dash-today-title">{d.todayCards[key].title}</span>
                <span className="dash-today-text">{d.todayCards[key].text}</span>
                <ArrowRight className="dash-today-arrow" size={18} aria-hidden="true" focusable="false" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="pz-pulse" aria-label={t("Your progress at a glance")}>
        <article className="pz-cell pz-cell-lav">
          <ProgressRing
            value={score ? score.current.met.length : null}
            max={score ? score.current.counted : 7}
            label={score ? t("{met} of {counted} habit areas in line with guidance", { met: score.current.met.length, counted: score.current.counted }) : t("No score yet")}
            empty="?"
          />
          <div>
            <h2>{t("My Wellness Score")}</h2>
            <p>{score ? t("{met} of {counted} habit areas in line with guidance", { met: score.current.met.length, counted: score.current.counted }) : t("Appears after your first lifestyle assessment.")}</p>
            <Link className="pz-cell-link" href="#ws-title">{t("See details")} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </article>
        <article className="pz-cell pz-cell-gold">
          <ProgressRing
            tone="gold"
            value={monthCheckIns.length ? done : null}
            max={monthCheckIns.length || 1}
            label={monthCheckIns.length ? fmt(d.monthCount, { count: monthCheckIns.length, done }) : d.monthEmpty}
          />
          <div>
            <h2>{t("This month's check-ins")}</h2>
            <p>{monthCheckIns.length ? fmt(d.monthCount, { count: monthCheckIns.length, done }) : d.monthEmpty}</p>
            <Link className="pz-cell-link" href="/progress">{d.goProgress} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </article>
        <PhotoTile
          linkAs={Link}
          href="/outlook"
          photo="valleyHike"
          size="sm"
          eyebrow={t("Life outlook")}
          title={t("Healthy years, explained")}
          text={t("Public population figures and the habits that shape them. Never a personal prediction.")}
        />
      </section>
      {sample ? <p className="hint">{d.fromSample}</p> : null}
      <WellnessScoreCard history={session.history} monthCheckIns={monthCheckIns} sample={sample} />
      {sample ? null : <ReviewInvitation />}
      <section className="dash-tiles" aria-label={t("Main tools")}>
        <article className="dash-tile dash-tile-lab">
          <LzPhoto id="change-lab" variant="tile" />
          <p className="dash-tile-kicker">{d.labKicker}</p>
          <h2>{d.labTitle}</h2>
          <p>{d.labText}</p>
          <div className="dash-tile-actions">
            <Link className="btn btn-primary dash-btn" href="/change-lab">{d.labOpen}</Link>
            <Link className="btn btn-secondary dash-btn" href="/lab-results">{d.labExample}</Link>
          </div>
        </article>
        <article className="dash-tile dash-tile-assessment">
          <LzPhoto id="assessment" variant="tile" />
          <h2>{d.assessmentTitle}</h2>
          <p>
            {latest
              ? d.assessmentLatest
              : draftStarted
                ? d.assessmentStarted
                : d.assessmentEmpty}
          </p>
          <Link className="btn btn-primary dash-btn" href="/assessment">
            {latest ? d.update : draftStarted ? d.continueAssessment : d.start}
          </Link>
        </article>
        <article className="dash-tile dash-tile-whatif">
          <LzPhoto id="what-if" variant="tile" />
          <h2>WHAT IF?</h2>
          <p>{d.whatIfText}</p>
          <Link className="btn btn-primary dash-btn" href="/what-if">
            {d.whatIfOpen}
          </Link>
        </article>
      </section>
      <MiniCourses variant="dashboard" />
      <HabitChallenge variant="dashboard" />
      <TopicGallery />
      <NewsSections />
      <article className="card stack dash-card dash-matters">
        <EditorialImg id="family" decorative className="pz-matters-photo" sizes="(min-width: 1000px) 40vw, 100vw" />
        <p className="kicker">{d.mattersKicker}</p>
        <h2>{d.mattersTitle}</h2>
        <p>{d.mattersText}</p>
        <Link className="btn btn-primary" href="/life-matters">{d.mattersOpen}</Link>
      </article>
      {latest?.answers.purposeHope ? (
        <section className="card stack" aria-labelledby="purpose-hope-title">
          <h2 id="purpose-hope-title">{d.hopeTitle}</h2>
          <p>{purposeReflection(latest.answers.purposeHope, t)}</p>
          <p>{t(DIGNITY_NOTE)}</p>
          <p className="hint">{d.hopeHint}</p>
        </section>
      ) : null}
      <section className="card stack dash-card">
        <h2>{d.overview}</h2>
        {latest ? (
          <dl className="review-list">
            {latest.answers.ageRange ? (
              <div>
                <dt>{d.ageRange}</dt>
                <dd>{l.age[latest.answers.ageRange]}</dd>
              </div>
            ) : null}
            <div>
              <dt>{d.sleep}</dt>
              <dd>
                {fmt(d.sleepValue, { hours: latest.answers.sleepHours })}
                {latest.answers.sleepQuality
                  ? `, ${l.sleepQuality[latest.answers.sleepQuality]}`
                  : ""}
              </dd>
            </div>
            <div>
              <dt>{d.movement}</dt>
              <dd>
                {fmt(d.movementValue, { days: latest.answers.activityDays, minutes: latest.answers.activityMinutes || "0" })}
              </dd>
            </div>
            <div>
              <dt>{d.focus}</dt>
              <dd>{latest.answers.goals.map((goal) => l.goal[goal]).join(", ")}</dd>
            </div>
          </dl>
        ) : (
          <p>{d.noAssessment}</p>
        )}
        {sample ? <p className="hint">{d.fromSample}</p> : null}
      </section>
      <section className="stack">
        <h2>{d.learn}</h2>
        <div className="grid-2 pz-learn">
          {Object.entries(d.learnLinks).map(([href, { title, text }]) => (
            <Link key={href} className="card learn-link" href={href}>
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="card stack dash-card">
        <h2>{d.month}</h2>
        <p>{formatMonth(month, LOCALE_META[locale].htmlLang)}</p>
        {monthCheckIns.length === 0 ? (
          <p>{d.monthEmpty}</p>
        ) : (
          <p>{fmt(d.monthCount, { count: monthCheckIns.length, done })}</p>
        )}
        <Link href="/progress">{d.goProgress}</Link>
      </section>
      <section className="pz-band pz-motivation" aria-label={t("A thought for today")}>
        <p className="pz-eyebrow">{t("A thought for today")}</p>
        <p className="pz-quote">{t("Small steps, taken often, are how lasting change begins. Choose one kind thing for your body or mind today.")}</p>
      </section>
      <div id="recommendations" className="dash-anchor">
        <RecommendationsPanel answers={latest?.answers ?? null} />
      </div>
    </div>
  );
}
