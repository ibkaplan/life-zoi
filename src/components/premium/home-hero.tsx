"use client";

import Link from "next/link";
import { ArrowRight, HeartPulse, Leaf, MessageCircleHeart, Wind } from "lucide-react";
import { useT } from "@/components/locale-provider";
import { PhotoCollage, PhotoCredit, PhotoTile, PremiumHero, SectionHead } from "@/components/premium/premium";

/**
 * The editorial hero of the members' home (owner brief, 2026-12-05): headline, one supporting
 * line, three actions, and a layered photo collage of people of different ages. The facts under
 * the actions are statements about LifeZoi, never numbers about the person.
 */
export function HomeHeroPremium() {
  const t = useT();
  return (
    <PremiumHero
      labelledBy="pz-home-title"
      kicker={t("Your wellness companion")}
      title={t("Live Better. Feel Better.")}
      accent={t("Discover Your Potential.")}
      text={<p>{t("Your personal companion for a healthier, happier, and more balanced life.")}</p>}
      actions={
        <>
          <Link className="pz-btn pz-btn-gold" href="/dashboard">
            {t("Explore Your Wellness")} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="pz-btn pz-btn-light" href="/my-health">
            <HeartPulse size={18} aria-hidden="true" /> {t("Discover Your Health")}
          </Link>
          <Link className="pz-btn pz-btn-light" href="/ai-assistant">
            <MessageCircleHeart size={18} aria-hidden="true" /> {t("Talk to LifeZoi")}
          </Link>
        </>
      }
      collage={
        <PhotoCollage
          priority
          main="heroJoy"
          second="friendsTalk"
          third="parkExercise"
          cards={[
            { icon: Leaf, title: t("Move every day"), text: t("Gentle classes for every level"), tone: "glass" },
            { icon: Wind, title: t("Calm mind"), text: t("Breathing and guided rest"), tone: "ivory" },
          ]}
        />
      }
    >
      <dl className="pz-hero-facts pz-rise">
        <div>
          <dt>{t("Every age")}</dt>
          <dd>{t("Made for adults at every stage of life")}</dd>
        </div>
        <div>
          <dt>{t("Four languages")}</dt>
          <dd>English · Українська · Русский · Ελληνικά</dd>
        </div>
        <div>
          <dt>{t("Educational")}</dt>
          <dd>{t("Not a diagnosis or a prediction")}</dd>
        </div>
      </dl>
      <PhotoCredit />
    </PremiumHero>
  );
}

/** Four photographic doors into the main areas, laid out as an asymmetric mosaic. */
export function HomePillars() {
  const t = useT();
  return (
    <section className="stack" aria-labelledby="pz-pillars-title">
      <SectionHead
        id="pz-pillars-title"
        eyebrow={t("Live well at every age")}
        title={t("Four paths to feeling your best")}
        text={t("Movement, food, a calm mind, and good rest. Choose where to begin today.")}
      />
      <div className="pz-mosaic">
        <PhotoTile linkAs={Link} size="lg" href="/academy/move/library" photo="beachTaiChi" eyebrow={t("Movement")} title={t("Wellness Library")} text={t("Yoga, Pilates, tai chi, dance, and chair classes, from 10 minutes.")} />
        <PhotoTile linkAs={Link} href="/academy/meals" photo="grainBowl" eyebrow={t("Nutrition")} title={t("Eat well, simply")} text={t("Plates, plants, and recipes based on public guidance.")} />
        <PhotoTile linkAs={Link} href="/mind" photo="gardenCalm" eyebrow={t("Mind")} title={t("LifeZoi Mind")} text={t("Talk, reflect, and try calm exercises.")} />
        <PhotoTile linkAs={Link} size="wide" href="/guided" photo="restfulSleep" eyebrow={t("Rest")} title={t("Sleep & relaxation")} text={t("Voice-guided breathing, stretching, and relaxation.")} />
        <PhotoTile linkAs={Link} href="/library/music" photo="headphones" eyebrow={t("Listen")} title={t("My Music")} text={t("Calm music and nature sounds.")} />
      </div>
    </section>
  );
}
