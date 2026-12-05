"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useT } from "@/components/locale-provider";
import { EDITORIAL, editorialSrcSet, editorialUrl, type EditorialId } from "@/lib/imagery/editorial";

/**
 * Shared pieces of the 2026-12 premium design system (docs/claude-migration/DESIGN_SYSTEM.md):
 * editorial photos, layered photo collages, floating glass cards, the dark editorial hero,
 * scroll reveal, and a circular progress ring. Styles live in src/app/premium.css (`pz-` names).
 * Decorative pieces are aria-hidden; every photo keeps its alt text; motion stops under
 * prefers-reduced-motion and the calm layout.
 */

/** One editorial photo from Unsplash's free CDN, responsive and lazy. A soft gradient shows if it cannot load. */
export function EditorialImg({
  id,
  sizes = "(min-width: 1000px) 40vw, 100vw",
  className,
  priority = false,
  decorative = false,
}: {
  id: EditorialId;
  sizes?: string;
  className?: string;
  priority?: boolean;
  /** True when a nearby text already says what the photo shows. */
  decorative?: boolean;
}) {
  const t = useT();
  const photo = EDITORIAL[id];
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // An error that happened before hydration is not reported to onError, so check once on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <span className={`pz-img${className ? ` ${className}` : ""}`} data-failed={failed || undefined}>
      {failed ? null : (
        // A plain <img>: Unsplash resizes the photo for free, so Vercel's optimiser is not used.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={editorialUrl(id, 1200)}
          srcSet={editorialSrcSet(id)}
          sizes={sizes}
          alt={decorative ? "" : t(photo.alt)}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          referrerPolicy="no-referrer"
          style={"focus" in photo && photo.focus ? { objectPosition: photo.focus } : undefined}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

export type FloatCardProps = {
  icon?: LucideIcon;
  title: string;
  text?: string;
  tone?: "glass" | "ivory" | "gold" | "teal";
  className?: string;
};

/** A small floating information panel. It never carries a made-up number. */
export function FloatCard({ icon: Icon, title, text, tone = "glass", className }: FloatCardProps) {
  return (
    <div className={`pz-float pz-float-${tone}${className ? ` ${className}` : ""}`}>
      {Icon ? (
        <span className="pz-float-icon" aria-hidden="true">
          <Icon size={18} strokeWidth={2} focusable="false" />
        </span>
      ) : null}
      <span className="pz-float-text">
        <strong>{title}</strong>
        {text ? <span>{text}</span> : null}
      </span>
    </div>
  );
}

/**
 * Layered photos: a large arched photo, a second one overlapping it, an optional small
 * round one, floating cards, and soft organic shapes behind. On phones the overlap shrinks
 * and the cards sit under the photos so nothing covers text or buttons.
 */
export function PhotoCollage({
  main,
  second,
  third,
  cards = [],
  priority = false,
  className,
}: {
  main: EditorialId;
  second?: EditorialId;
  third?: EditorialId;
  cards?: FloatCardProps[];
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`pz-collage${second ? "" : " pz-collage-single"}${className ? ` ${className}` : ""}`}>
      <div className="pz-collage-frame">
        <span className="pz-blob pz-blob-a" aria-hidden="true" />
        <span className="pz-blob pz-blob-b" aria-hidden="true" />
        <span className="pz-arch-line" aria-hidden="true" />
        <EditorialImg id={main} priority={priority} className="pz-collage-main" sizes="(min-width: 1000px) 30vw, 70vw" />
        {second ? <EditorialImg id={second} priority={priority} className="pz-collage-second" sizes="(min-width: 1000px) 18vw, 45vw" /> : null}
        {third ? <EditorialImg id={third} className="pz-collage-third" sizes="160px" /> : null}
      </div>
      {cards.length ? (
        <div className="pz-collage-cards">
          {cards.map((card, index) => (
            <FloatCard key={card.title} {...card} className={`pz-collage-card pz-collage-card-${index + 1}${card.className ? ` ${card.className}` : ""}`} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** "Photos: Unsplash" with a link to the license. */
export function PhotoCredit({ className }: { className?: string }) {
  const t = useT();
  return (
    <p className={`pz-credit${className ? ` ${className}` : ""}`}>
      <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">
        {t("Illustrative photos: Unsplash")}
      </a>
    </p>
  );
}

/**
 * The editorial hero: deep plum-to-teal backdrop with soft light, a large headline, a short
 * line, actions, and a photo collage. `tone` changes the backdrop per section.
 */
export function PremiumHero({
  kicker,
  title,
  accent,
  text,
  actions,
  collage,
  children,
  tone = "plum",
  as: Tag = "section",
  labelledBy,
  className,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  /** Optional second line of the headline, set in gold italic. */
  accent?: ReactNode;
  text?: ReactNode;
  actions?: ReactNode;
  collage?: ReactNode;
  children?: ReactNode;
  tone?: "plum" | "teal" | "emerald" | "night" | "sunrise";
  as?: ElementType;
  labelledBy?: string;
  className?: string;
}) {
  return (
    <Tag className={`pz-hero pz-hero-${tone}${collage ? "" : " pz-hero-solo"}${className ? ` ${className}` : ""}`} aria-labelledby={labelledBy}>
      <span className="pz-hero-glow" aria-hidden="true" />
      <div className="pz-hero-copy">
        {kicker ? <p className="pz-eyebrow">{kicker}</p> : null}
        <h1 id={labelledBy} className="pz-hero-title">
          <span className="pz-rise">{title}</span>
          {accent ? <span className="pz-rise pz-accent">{accent}</span> : null}
        </h1>
        {text ? <div className="pz-hero-text pz-rise">{text}</div> : null}
        {actions ? <div className="pz-hero-actions pz-rise">{actions}</div> : null}
        {children}
      </div>
      {collage ? <div className="pz-hero-art">{collage}</div> : null}
    </Tag>
  );
}

/** Fades and lifts its content in once when it scrolls into view. Content is visible without JavaScript. */
export function Reveal({ children, className, delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    element.classList.add("pz-reveal-armed");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("pz-reveal-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`pz-reveal${className ? ` ${className}` : ""}`} style={{ "--pz-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

const RING_R = 44;
const RING_C = 2 * Math.PI * RING_R;

/**
 * A circular progress indicator for a real count (for example 3 of 7). With no data it shows
 * an empty ring and the `empty` text, never an invented value.
 */
export function ProgressRing({
  value,
  max,
  label,
  center,
  tone = "royal",
  empty = "—",
}: {
  value: number | null;
  max: number;
  /** Accessible description, e.g. "3 of 7 habit areas". */
  label: string;
  /** Text in the middle; defaults to value/max. */
  center?: string;
  tone?: "royal" | "teal" | "gold";
  empty?: string;
}) {
  const share = value === null || max <= 0 ? 0 : Math.max(0, Math.min(1, value / max));
  return (
    <span className={`pz-ring pz-ring-${tone}`} role="img" aria-label={label}>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle className="pz-ring-track" cx="50" cy="50" r={RING_R} />
        {value === null ? null : (
          <circle
            className="pz-ring-fill"
            cx="50"
            cy="50"
            r={RING_R}
            strokeDasharray={RING_C}
            style={{ "--pz-ring-offset": `${RING_C * (1 - share)}`, "--pz-ring-full": `${RING_C}` } as CSSProperties}
          />
        )}
      </svg>
      <span className="pz-ring-center" aria-hidden="true">
        {value === null ? empty : center ?? `${value}/${max}`}
      </span>
    </span>
  );
}

/** Section heading in the editorial style: small eyebrow, serif title, optional line and link. */
export function SectionHead({ eyebrow, title, text, id, action, light = false }: { eyebrow?: ReactNode; title: ReactNode; text?: ReactNode; id?: string; action?: ReactNode; light?: boolean }) {
  return (
    <header className={`pz-section-head${light ? " pz-section-head-light" : ""}`}>
      <div>
        {eyebrow ? <p className="pz-eyebrow">{eyebrow}</p> : null}
        <h2 id={id} className="pz-display">{title}</h2>
        {text ? <p className="pz-section-text">{text}</p> : null}
      </div>
      {action ? <div className="pz-section-action">{action}</div> : null}
    </header>
  );
}

/**
 * A photographic link card: the photo fills the card, a dark gradient keeps the text readable
 * (WCAG AA white on the darkest part), and the photo zooms gently on hover.
 */
export function PhotoTile({
  href,
  photo,
  title,
  text,
  eyebrow,
  size = "md",
  className,
  linkAs: LinkTag = "a",
}: {
  href: string;
  photo: EditorialId;
  title: ReactNode;
  text?: ReactNode;
  eyebrow?: ReactNode;
  size?: "sm" | "md" | "lg" | "tall" | "wide";
  className?: string;
  /** next/link's Link for internal pages. */
  linkAs?: ElementType;
}) {
  return (
    <LinkTag href={href} className={`pz-tile pz-tile-${size}${className ? ` ${className}` : ""}`}>
      <EditorialImg id={photo} decorative className="pz-tile-img" sizes={size === "lg" || size === "wide" ? "(min-width: 1000px) 50vw, 100vw" : "(min-width: 1000px) 25vw, 50vw"} />
      <span className="pz-tile-shade" aria-hidden="true" />
      <span className="pz-tile-body">
        {eyebrow ? <span className="pz-tile-eyebrow">{eyebrow}</span> : null}
        <span className="pz-tile-title">{title}</span>
        {text ? <span className="pz-tile-text">{text}</span> : null}
      </span>
    </LinkTag>
  );
}
