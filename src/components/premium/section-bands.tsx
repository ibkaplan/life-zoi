"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Apple, Armchair, Clock3, Dumbbell, Flower2, Music2, Salad, Waves } from "lucide-react";
import { useT } from "@/components/locale-provider";
import { PhotoCollage, PhotoCredit, PhotoTile, PremiumHero, SectionHead } from "@/components/premium/premium";

/**
 * Section heroes and photo bands for the premium pass (2026-12-05). Each one takes the page's
 * existing title and text, so the words people know stay the same; only the presentation changes.
 */

type HeroText = { kicker: ReactNode; title: ReactNode; text?: ReactNode; actions?: ReactNode; children?: ReactNode };

export function LibraryHero({ kicker, title, text, actions, children }: HeroText) {
  const t = useT();
  return (
    <PremiumHero
      tone="teal"
      labelledBy="library-title"
      kicker={kicker}
      title={title}
      text={text}
      actions={actions}
      collage={
        <PhotoCollage
          main="beachTaiChi"
          second="pilatesStudio"
          third="womenDanceClass"
          cards={[
            { icon: Clock3, title: t("10 to 60 minutes"), text: t("Choose the length that fits today"), tone: "glass" },
            { icon: Flower2, title: t("Every level"), text: t("Never harder because of age"), tone: "ivory" },
          ]}
        />
      }
    >
      {children}
      <PhotoCredit />
    </PremiumHero>
  );
}

export function FindMovementHero({ text }: { text: ReactNode }) {
  const t = useT();
  return (
    <PremiumHero
      tone="emerald"
      labelledBy="find-title"
      kicker={t("Movement Studio")}
      title={t("Find My Movement")}
      accent={t("Choose your activity and start moving!")}
      text={text}
      collage={
        <PhotoCollage
          main="homeStretch"
          second="seatedBands"
          third="gymStretch"
          cards={[
            { icon: Armchair, title: t("Seated or standing"), text: t("Pick the position that feels safe"), tone: "glass" },
            { icon: Dumbbell, title: t("Your goal, your pace"), text: t("Strength, balance, or flexibility"), tone: "ivory" },
          ]}
        />
      }
    >
      <PhotoCredit />
    </PremiumHero>
  );
}

export function NutritionHero({ text }: { text: ReactNode }) {
  const t = useT();
  return (
    <PremiumHero
      tone="emerald"
      labelledBy="nutrition-title"
      kicker={t("Food & Wellness")}
      title={t("Nutrition")}
      accent={t("Colourful, simple, nourishing.")}
      text={text}
      collage={
        <PhotoCollage
          main="saladBowl"
          second="marketVeg"
          third="breakfastTable"
          cards={[
            { icon: Salad, title: t("Half a plate of plants"), text: t("From public dietary guidance"), tone: "glass" },
            { icon: Apple, title: t("No personal targets"), text: t("Ideas, not a diet plan"), tone: "ivory" },
          ]}
        />
      }
    >
      <PhotoCredit />
    </PremiumHero>
  );
}

/** Three food photos that open parts of the Nutrition page. */
export function FoodStrip() {
  const t = useT();
  return (
    <section className="stack" aria-labelledby="pz-food-title">
      <SectionHead id="pz-food-title" eyebrow={t("The LifeZoi kitchen")} title={t("Eat the rainbow, one plate at a time")} />
      <div className="pz-food-strip">
        <PhotoTile href="#healthy-plate" photo="grainBowl" size="lg" eyebrow={t("Healthy plate")} title={t("Build a balanced plate")} text={t("Vegetables, whole grains, and protein in simple proportions.")} />
        <PhotoTile href="#eat-the-rainbow" photo="marketVeg" eyebrow={t("Plants")} title={t("Eat the rainbow")} />
        <PhotoTile href="#feed-your-gut" photo="breakfastTable" eyebrow={t("Gut health")} title={t("Feed your gut")} />
      </div>
    </section>
  );
}

export function MusicHero({ kicker, title, text, brandLine }: { kicker: ReactNode; title: ReactNode; text: ReactNode; brandLine?: ReactNode }) {
  const t = useT();
  return (
    <PremiumHero
      tone="plum"
      labelledBy="music-title"
      kicker={kicker}
      title={title}
      accent={brandLine}
      text={text}
      collage={
        <PhotoCollage
          main="seaRest"
          second="headphones"
          third="forestLight"
          cards={[
            { icon: Music2, title: t("Calm music"), text: t("Classical, meditation, and sleep"), tone: "glass" },
            { icon: Waves, title: t("Nature sounds"), text: t("Sounds of nature to unwind"), tone: "ivory" },
          ]}
        />
      }
    >
      <PhotoCredit />
    </PremiumHero>
  );
}

/** A band of photographic doors below LifeZoi Mind's talk area. */
export function MindCalmBand() {
  const t = useT();
  return (
    <section className="pz-band stack" aria-labelledby="pz-mind-calm">
      <SectionHead light id="pz-mind-calm" eyebrow={t("Guided calm")} title={t("Rest your mind, gently")} text={t("Breathing, relaxation, and short exercises you can try any time. Educational, not therapy.")} />
      <div className="pz-mosaic">
        <PhotoTile linkAs={Link} size="lg" href="/mind/exercises" photo="gardenCalm" eyebrow={t("Exercises")} title={t("Calm and grounding exercises")} />
        <PhotoTile linkAs={Link} href="/breathe" photo="seaRest" eyebrow={t("Breathing")} title={t("Breathe for Life")} />
        <PhotoTile linkAs={Link} href="/guided" photo="parkMeditation" eyebrow={t("Meditation")} title={t("Guided sessions")} />
        <PhotoTile linkAs={Link} size="wide" href="/mind/plan" photo="forestLight" eyebrow={t("7-day plan")} title={t("A small step each day for a week")} />
        <PhotoTile linkAs={Link} href="/library/music" photo="headphones" eyebrow={t("Listen")} title={t("My Music")} />
      </div>
    </section>
  );
}

export const LIBRARY_PHOTOS = {
  pilates: "pilatesStudio",
  yoga: "yogaMat",
  aerobics: "parkExercise",
  dance: "coupleDance",
  "home-cardio": "womenDanceClass",
  strength: "dumbbells",
  chair: "seatedBands",
  stretching: "homeStretch",
  "tai-chi": "beachTaiChi",
  qigong: "parkMeditation",
  balance: "gymStretch",
  breathing: "seaRest",
  "brain-training": "wordGame",
  meditation: "gardenCalm",
} as const;

