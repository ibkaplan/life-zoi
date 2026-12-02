"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type ComponentProps } from "react";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "prefetch" | "href"> & { href: string };

/**
 * A menu link that does not fetch its page when it scrolls into view.
 * Next's default <Link> prefetches every visible link, so a menu with ~30 pages
 * fetched ~30 page shells on every page load (docs/claude-migration/CDN_USAGE.md).
 * This one asks for the page only when the pointer rests on it, it gets keyboard
 * focus, or a finger touches it, so the click still opens quickly.
 */
export function NavLink({ href, onMouseEnter, onFocus, onTouchStart, ...rest }: NavLinkProps) {
  const router = useRouter();
  const asked = useRef(false);
  const warm = () => {
    if (asked.current) return;
    asked.current = true;
    router.prefetch(href);
  };
  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onMouseEnter={(event) => {
        warm();
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        warm();
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        warm();
        onTouchStart?.(event);
      }}
    />
  );
}
