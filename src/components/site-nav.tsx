"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  Apple,
  Brain,
  ChevronDown,
  Footprints,
  HeartPulse,
  House,
  LayoutDashboard,
  LibraryBig,
  Menu,
  Salad,
  Star,
  TrendingUp,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { HeaderMusicButton } from "@/components/background-music/header-button";
import { DisplayButton } from "@/components/display-prefs";
import { NavLink } from "@/components/nav-link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useMessages } from "@/components/locale-provider";
import { Logo } from "@/components/logo";
import { signOutAccount, useAccount } from "@/lib/account-store";
import { navLabel } from "@/lib/i18n/nav";
import {
  currentPageIn,
  isCurrentLink,
  NAV_SECTIONS,
  PHONE_QUICK_SECTIONS,
  sectionFor,
  type NavSection,
  type SectionKey,
} from "@/lib/navigation";

/** One Lucide icon per main section (design system 2026-12). Decorative: the label is the name. */
const SECTION_ICONS: Record<SectionKey, LucideIcon> = {
  home: House,
  dashboard: LayoutDashboard,
  myHealth: HeartPulse,
  food: Salad,
  nutrition: Apple,
  movement: Footprints,
  library: LibraryBig,
  brain: Brain,
  progress: TrendingUp,
  reviews: Star,
  profile: UserRound,
};

function SectionIcon({ section, size = 20 }: { section: NavSection; size?: number }) {
  const Icon = SECTION_ICONS[section.key];
  return <Icon className="nav-icon" size={size} strokeWidth={1.9} aria-hidden="true" focusable="false" />;
}

/** Line icons for the phone tab bar, from the same Lucide set as the sidebar. Decorative. */
function TabIcon({ name }: { name: "home" | "dashboard" | "movement" | "menu" | "close" }) {
  const icons: Record<typeof name, LucideIcon> = {
    home: House,
    dashboard: LayoutDashboard,
    movement: Footprints,
    menu: Menu,
    close: X,
  };
  const Icon = icons[name];
  return <Icon className="tab-icon" size={26} strokeWidth={1.9} aria-hidden="true" focusable="false" />;
}

/** A small gold star beside Reviews & Feedback. Decorative; the label is the name. */
function SectionMark({ section }: { section: NavSection }) {
  if (section.key !== "reviews") return null;
  return (
    <svg className="nav-star" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M12 2.8l2.75 5.6 6.15.9-4.45 4.33 1.05 6.12L12 16.87l-5.5 2.88 1.05-6.12L3.1 9.3l6.15-.9z" />
    </svg>
  );
}

/**
 * The pages of the current section on wide screens, always on one line.
 * Every page is measured in a hidden copy of the row; the pages that fit are shown, and the rest
 * go into a "More" list at the end, so a long section never wraps onto a second line.
 * The current page always stays visible.
 */
function WideSubnav({
  label,
  ariaLabel,
  moreLabel,
  pages,
  currentPage,
  pathname,
}: {
  label: string;
  ariaLabel: string;
  moreLabel: string;
  pages: { href: string; label: string }[];
  currentPage: string | null;
  pathname: string;
}) {
  const row = useRef<HTMLElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLDetailsElement>(null);
  const [fit, setFit] = useState(pages.length);

  // Close the More list after moving to another page, on Escape, or on a click outside it.
  useEffect(() => {
    if (more.current) more.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const close = (event: Event) => {
      const list = more.current;
      if (!list?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        list.open = false;
        list.querySelector("summary")?.focus();
        return;
      }
      if (!list.contains(event.target as Node)) list.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const pagesKey = pages.map((page) => `${page.href}=${page.label}`).join("|");

  useLayoutEffect(() => {
    const nav = row.current;
    const box = measure.current;
    if (!nav || !box) return;
    const compute = () => {
      const items = Array.from(box.querySelectorAll<HTMLElement>("[data-measure]"));
      const labelWidth = (box.querySelector<HTMLElement>("[data-measure-label]")?.offsetWidth ?? 0) + 8;
      const moreWidth = (box.querySelector<HTMLElement>("[data-measure-more]")?.offsetWidth ?? 0) + 8;
      const style = getComputedStyle(nav);
      const available = nav.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const widths = items.map((item) => item.offsetWidth + 3.2);
      const total = labelWidth + widths.reduce((sum, width) => sum + width, 0);
      if (total <= available) {
        setFit(pages.length);
        return;
      }
      let used = labelWidth + moreWidth;
      let count = 0;
      for (const width of widths) {
        if (used + width > available) break;
        used += width;
        count += 1;
      }
      setFit(Math.max(1, count));
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(nav);
    void document.fonts?.ready.then(compute);
    return () => observer.disconnect();
  }, [pagesKey, pages.length]);

  // Keep the current page visible: if it would fall into More, it takes the last visible place.
  const order = pages.map((_, index) => index);
  const currentIndex = pages.findIndex((page) => page.href === currentPage);
  if (fit < pages.length && currentIndex >= fit) {
    order.splice(currentIndex, 1);
    order.splice(fit - 1, 0, currentIndex);
  }
  const shown = order.slice(0, fit).map((index) => pages[index]);
  const hidden = order.slice(fit).map((index) => pages[index]);

  return (
    <nav ref={row} className="site-subnav site-subnav-wide" aria-label={ariaLabel}>
      <span className="site-subnav-label">{label}</span>
      {shown.map((page) => (
        <NavLink key={page.href} href={page.href} aria-current={currentPage === page.href ? "page" : undefined}>
          {page.label}
        </NavLink>
      ))}
      {hidden.length > 0 ? (
        <details ref={more} className="site-subnav-more-list">
          <summary>{moreLabel}</summary>
          <ul>
            {hidden.map((page) => (
              <li key={page.href}>
                <NavLink href={page.href} aria-current={currentPage === page.href ? "page" : undefined}>
                  {page.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <div ref={measure} className="site-subnav-measure" aria-hidden="true">
        <span className="site-subnav-label" data-measure-label>
          {label}
        </span>
        {pages.map((page) => (
          <span key={page.href} className="site-subnav-measure-item" data-measure>
            {page.label}
          </span>
        ))}
        <span className="site-subnav-measure-item site-subnav-measure-more" data-measure-more>
          {moreLabel} ▾
        </span>
      </div>
    </nav>
  );
}

/**
 * Wide screens (design system 2026-12): a left sidebar with every main section and a Lucide icon.
 * The current section opens to list its pages, so the top bars are no longer needed there.
 * Phones and tablets keep the bottom tab bar and the fold-out menu (CSS decides which one shows).
 */
function SiteSidebar({
  pathname,
  current,
  currentPage,
}: {
  pathname: string;
  current: NavSection | null;
  currentPage: string | null;
}) {
  const m = useMessages();
  return (
    <aside className="site-sidebar">
      <div className="site-sidebar-brand">
        <Logo />
      </div>
      <nav className="site-sidebar-nav" aria-label={m.shell.mainNav}>
        <ul>
          {NAV_SECTIONS.map((section) => {
            const open = current?.key === section.key;
            const pages = section.pages.length > 1 ? section.pages : [];
            return (
              <li key={section.key} data-open={open || undefined}>
                <NavLink
                  className="site-sidebar-section"
                  href={section.href}
                  data-section={section.key}
                  aria-current={open ? (pathname === section.href ? "page" : "true") : undefined}
                >
                  <SectionIcon section={section} />
                  <span>{m.sections[section.key]}</span>
                  {pages.length > 0 ? <ChevronDown className="site-sidebar-chevron" size={16} aria-hidden="true" focusable="false" /> : null}
                </NavLink>
                {open && pages.length > 0 ? (
                  <ul className="site-sidebar-pages">
                    {pages.map((page) => (
                      <li key={page.href}>
                        <NavLink href={page.href} aria-current={currentPage === page.href ? "page" : undefined}>
                          {navLabel(m, page)}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

/**
 * One header for every page.
 * Wide screens: the eleven main sections on one line, with short labels (the full name is the
 * tooltip and is used everywhere else), in a bar that wraps instead of scrolling if it must.
 * Phones and small tablets: a tab bar at the bottom of the screen with Home, Dashboard, Movement,
 * and Menu, which opens every section (and, when signed in, Account and Sign out).
 * Under the bar, the pages of the current section.
 */
export function SiteNav() {
  const pathname = usePathname() ?? "/";
  const account = useAccount();
  const m = useMessages();
  const signedIn = account.phase === "ready";
  const current = sectionFor(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);

  // Close the phone menu after moving to another page.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const sectionLabel = (section: NavSection) => m.sections[section.key];
  const shortLabel = (section: NavSection) => m.sectionsShort[section.key];
  const isCurrentSection = (section: NavSection) => current?.key === section.key;
  const quick = NAV_SECTIONS.filter((section) => PHONE_QUICK_SECTIONS.includes(section.key));
  const currentPage = current ? currentPageIn(current, pathname) : null;

  return (
    <>
    <SiteSidebar pathname={pathname} current={current} currentPage={currentPage} />
    <header className="page site-header">
      <div className="site-brand">
        <Logo />
      </div>
      <div className="site-account">
        <HeaderMusicButton />
        <DisplayButton />
        <LanguageSwitcher />
        {signedIn ? (
          <>
            <NavLink className="site-account-wide" href="/settings" aria-current={isCurrentLink(pathname, "/settings") ? "page" : undefined}>
              {m.common.account}
            </NavLink>
            <button className="site-account-wide" type="button" onClick={() => void signOutAccount()}>
              {m.common.signOut}
            </button>
          </>
        ) : account.phase === "needs-mfa" ? (
          <NavLink className="site-signin" href="/sign-in">
            {m.shell.finishSignIn}
          </NavLink>
        ) : account.phase === "loading" || account.phase === "off" ? null : (
          <NavLink className="site-signin" href="/sign-in" aria-current={pathname === "/sign-in" ? "page" : undefined}>
            {m.common.signIn}
          </NavLink>
        )}
      </div>

      <nav className="site-nav" aria-label={m.shell.mainNav}>
        <ul className="site-nav-wide">
          {NAV_SECTIONS.map((section) => (
            <li key={section.key}>
              <NavLink
                href={section.href}
                data-section={section.key}
                title={shortLabel(section) !== sectionLabel(section) ? sectionLabel(section) : undefined}
                aria-current={isCurrentSection(section) ? (pathname === section.href ? "page" : "true") : undefined}
              >
                <SectionMark section={section} />
                {shortLabel(section)}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="site-nav-quick">
          {quick.map((section) => (
            <Link
              key={section.key}
              href={section.href}
              data-section={section.key}
              aria-current={isCurrentSection(section) ? (pathname === section.href ? "page" : "true") : undefined}
            >
              <TabIcon name={section.key as "home" | "dashboard" | "movement"} />
              <span>{sectionLabel(section)}</span>
            </Link>
          ))}
          <button
            ref={menuButton}
            type="button"
            className="site-menu-button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <TabIcon name={menuOpen ? "close" : "menu"} />
            <span>{menuOpen ? m.shell.closeMenu : m.shell.menu}</span>
          </button>
        </div>
        <div id={menuId} className="site-menu" hidden={!menuOpen}>
          {signedIn ? (
            <div className="site-menu-account">
              <NavLink href="/settings" aria-current={isCurrentLink(pathname, "/settings") ? "page" : undefined}>
                {m.common.account}
              </NavLink>
              <button type="button" onClick={() => void signOutAccount()}>
                {m.common.signOut}
              </button>
            </div>
          ) : null}
          <p className="site-menu-title">{m.shell.allSections}</p>
          <ul className="site-menu-sections">
            {NAV_SECTIONS.map((section) => (
              <li key={section.key} className="site-menu-section" data-current={isCurrentSection(section) || undefined}>
                <NavLink
                  className="site-menu-main"
                  href={section.href}
                  data-section={section.key}
                  aria-current={pathname === section.href ? "page" : undefined}
                >
                  <SectionMark section={section} />
                  {sectionLabel(section)}
                </NavLink>
                {section.pages.length > 1 ? (
                  <ul className="site-menu-pages">
                    {section.pages
                      .filter((page) => page.href !== section.href)
                      .map((page) => (
                        <li key={page.href}>
                          <NavLink href={page.href} aria-current={pathname === page.href ? "page" : undefined}>
                            {navLabel(m, page)}
                          </NavLink>
                        </li>
                      ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {current && current.pages.length > 1 ? (
        <>
          <WideSubnav
            key={`wide-${current.key}`}
            label={sectionLabel(current)}
            ariaLabel={`${sectionLabel(current)}: ${m.shell.sectionPages}`}
            moreLabel={m.shell.morePages}
            pages={current.pages.map((page) => ({ href: page.href, label: navLabel(m, page) }))}
            currentPage={currentPage}
            pathname={pathname}
          />
          <details key={`phone-${current.key}`} className="site-subnav site-subnav-phone">
            <summary>
              <span className="site-subnav-label">{sectionLabel(current)}</span>
              <span className="site-subnav-current">
                {currentPage ? navLabel(m, current.pages.find((page) => page.href === currentPage)!) : m.shell.sectionPages}
              </span>
              <span className="site-subnav-more">{m.shell.sectionPages}</span>
            </summary>
            <nav aria-label={`${sectionLabel(current)}: ${m.shell.sectionPages}`}>
              {current.pages.map((page) => (
                <NavLink key={page.href} href={page.href} aria-current={currentPage === page.href ? "page" : undefined}>
                  {navLabel(m, page)}
                </NavLink>
              ))}
            </nav>
          </details>
        </>
      ) : null}
    </header>
    </>
  );
}
