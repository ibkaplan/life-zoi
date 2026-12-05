"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { FreeCards } from "@/components/free/free-hub";
import { useMessages, useT } from "@/components/locale-provider";
import { PublicFooter, PublicHeader } from "@/components/public-shell";
import { PhotoCollage, PhotoCredit, PremiumHero, PhotoTile } from "@/components/premium/premium";
import { Leaf, Wind } from "lucide-react";
import { hubGroup } from "@/lib/free/hub";
import { inviteTokenFromInput } from "@/lib/invitations/link";

/**
 * The public landing page, the only feature-free page a visitor sees.
 * Logo, an introductory image, a short description, Log in, and how to join by invitation.
 * Members' features need a signed-in member. The only other links are the free
 * public tools under /free (src/lib/free/hub.ts) and the public Health tips under /blog,
 * which need no account.
 */
export function LandingView() {
  const m = useMessages();
  const h = m.home;
  const a = m.access;
  const t = useT();
  const router = useRouter();
  const fieldId = useId();
  const [value, setValue] = useState("");
  const [problem, setProblem] = useState("");

  return (
    <div className="home landing">
      <PublicHeader />
      <main id="main">
        <div className="page landing-hero">
          <PremiumHero
            labelledBy="landing-title"
            kicker={h.kicker}
            title={t("Live Better. Feel Better.")}
            accent={t("Discover Your Potential.")}
            text={
              <>
                <p>{t("Your personal companion for a healthier, happier, and more balanced life.")}</p>
                <p className="pz-note">{a.landingText}</p>
              </>
            }
            actions={
              <>
                <Link className="pz-btn pz-btn-gold" href="/sign-in">
                  {a.logIn}
                </Link>
                <a className="pz-btn pz-btn-light" href="#invitation">
                  {a.haveInvitation}
                </a>
              </>
            }
            collage={
              <PhotoCollage
                priority
                main="heroJoy"
                second="coupleLaugh"
                third="saladBowl"
                cards={[
                  { icon: Leaf, title: t("Move every day"), text: t("Gentle classes for every level"), tone: "glass" },
                  { icon: Wind, title: t("Calm mind"), text: t("Breathing and guided rest"), tone: "ivory" },
                ]}
              />
            }
          >
            <p className="pz-hero-text pz-note" role="note">
              {a.membersOnly}
            </p>
            <PhotoCredit />
          </PremiumHero>
        </div>

        <section className="page stack landing-free" aria-labelledby="landing-free-title">
          <div className="stack">
            <p className="kicker">{t("Free for everyone")}</p>
            <h2 id="landing-free-title">{t("Try our free health calculators")}</h2>
            <p>{t("No account needed. Nothing you type is sent or saved.")}</p>
          </div>
          <FreeCards entries={hubGroup("calculators")} />
          <p>
            <Link href="/free">{t("See all free tools")} →</Link>
          </p>
        </section>

        <section className="page landing-tips" aria-labelledby="landing-tips-title">
          <div className="pz-band pz-split">
            <div className="stack">
              <p className="pz-eyebrow">{t("Free for everyone")}</p>
              <h2 id="landing-tips-title">{t("Free health tips for everyone")}</h2>
              <p>{t("Short articles about walking, sleep, water, food, stress, and staying in touch, each linked to public health guidance. No account needed.")}</p>
              <div className="actions">
                <Link className="pz-btn pz-btn-gold" href="/blog">
                  {t("Read health tips")}
                </Link>
              </div>
            </div>
            <PhotoTile linkAs={Link} href="/blog" photo="valleyHike" eyebrow={t("Health tips")} title={t("Walking, sleep, food, and calm")} size="tall" />
          </div>
        </section>

        <section id="invitation" className="page landing-invite" aria-labelledby="landing-invite-title">
          <div className="card stack">
            <h2 id="landing-invite-title">{a.inviteTitle}</h2>
            <p>{a.inviteEmail}</p>
            <p>{a.inviteLink}</p>
            <form
              className="stack"
              onSubmit={(event) => {
                event.preventDefault();
                const token = inviteTokenFromInput(value);
                if (!token) {
                  setProblem(a.inviteInvalid);
                  return;
                }
                setProblem("");
                router.push(`/welcome?invite=${encodeURIComponent(token)}`);
              }}
            >
              <label className="field" htmlFor={fieldId}>
                <span>{a.inviteLabel}</span>
                <input
                  id={fieldId}
                  autoComplete="off"
                  spellCheck={false}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                />
              </label>
              <div className="actions">
                <button className="btn btn-primary" type="submit">
                  {a.inviteGo}
                </button>
              </div>
              {problem ? (
                <p className="alert alert-error" role="alert">
                  {problem}
                </p>
              ) : null}
            </form>
            <p className="hint">{a.noPublicSignUp}</p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
