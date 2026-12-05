import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_APIS, PUBLIC_PAGE_PREFIXES, PUBLIC_PAGES, PUBLIC_PREFIXES } from "@/lib/auth/public-paths";

const APP = join(process.cwd(), "src", "app");

function files(dir: string, name: RegExp): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return files(path, name);
    return name.test(entry) ? [path] : [];
  });
}

/** "/api/ai-assistant/wellness" from "src/app/api/ai-assistant/wellness/route.ts", dropping (groups). */
function urlOf(file: string): string {
  const parts = relative(APP, file).split("/").slice(0, -1).filter((part) => !/^\(.*\)$/.test(part));
  return `/${parts.join("/")}`;
}

describe("every page and API is members-only unless it is on the public list", () => {
  it("guards every members' API route on the server", () => {
    const routes = files(join(APP, "api"), /^route\.ts$/);
    expect(routes.length).toBeGreaterThan(8);
    for (const file of routes) {
      const url = urlOf(file);
      if ((PUBLIC_APIS as readonly string[]).includes(url)) continue;
      const code = readFileSync(file, "utf8");
      const handlers = code.match(/export async function (GET|POST|PUT|PATCH|DELETE)/g) ?? [];
      const checks = code.match(/await (requireMember|requireAdmin|memberFromRequest)\(request\)/g) ?? [];
      expect(handlers.length, url).toBeGreaterThan(0);
      expect(checks.length, `${url}: every handler checks the sign-in`).toBe(handlers.length);
    }
  });

  it("keeps route handlers inside members' pages behind the sign-in check too", () => {
    const routes = files(join(APP, "(members)"), /^route\.ts$/);
    for (const file of routes) {
      expect(urlOf(file).startsWith("/api"), file).toBe(false);
    }
  });

  it("puts each page either in the members' group, behind MemberGate, or on the public list", () => {
    const pages = files(APP, /^page\.tsx$/);
    const publicPages = new Set<string>();
    for (const file of pages) {
      const rel = relative(APP, file);
      const url = urlOf(file);
      if (rel.startsWith("(members)/")) continue;
      if (rel.startsWith("(public)/") || rel === "page.tsx") {
        if (PUBLIC_PREFIXES.some((prefix) => url === prefix || url.startsWith(`${prefix}/`))) continue;
        // Health tips articles are public under one prefix rather than listed one by one.
        if (PUBLIC_PAGE_PREFIXES.some((prefix) => url === prefix || url.startsWith(`${prefix}/`))) continue;
        publicPages.add(url);
        continue;
      }
      expect(readFileSync(file, "utf8"), rel).toContain("<MemberGate>");
    }
    expect([...publicPages].sort()).toEqual([...PUBLIC_PAGES].sort());
    const members = readFileSync(join(APP, "(members)", "layout.tsx"), "utf8");
    expect(members).toContain("<MemberGate>");
  });

  it("never imports the service role client into browser code", () => {
    for (const file of files(join(process.cwd(), "src"), /\.tsx?$/)) {
      const code = readFileSync(file, "utf8");
      if (!/^["']use client["']/.test(code.trimStart())) continue;
      expect(code, file).not.toMatch(/supabase-admin|invitations\/supabase-store|SUPABASE_SERVICE_ROLE_KEY/);
    }
  });

  it("matches the proxy on every page and API, leaving out only build files, public images, and install files", () => {
    const proxy = readFileSync(join(process.cwd(), "src", "proxy.ts"), "utf8");
    expect(proxy).toContain("export async function proxy");
    expect(proxy).toContain(
      '"/((?!_next/static|_next/image|__nextjs|icon\\\\.svg|favicon\\\\.ico|home/|icons/|pages/|imagery/|nutrition/|editorial/|voice/|sw\\\\.js$|manifest\\\\.webmanifest$|offline\\\\.html$).*)"',
    );
  });

  it("has no page under a folder the proxy skips", () => {
    const skipped = ["home", "icons", "pages", "imagery", "nutrition", "editorial", "voice"];
    const app = join(process.cwd(), "src", "app");
    const groups = readdirSync(app, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith("("))
      .map((entry) => join(app, entry.name));
    for (const dir of [app, ...groups]) {
      for (const name of skipped) {
        // "/home" itself is the members' home page; only "/home/..." is skipped, and it has no sub-pages.
        const top = join(dir, name);
        if (!existsSync(top)) continue;
        expect(name, top).toBe("home");
        const nested = readdirSync(top, { withFileTypes: true }).filter((entry) => entry.isDirectory());
        expect(nested.map((entry) => entry.name), top).toEqual([]);
      }
    }
  });

  it("keeps the proxy on members-only files and every page or API", () => {
    const proxy = readFileSync(join(process.cwd(), "src", "proxy.ts"), "utf8");
    const source = /"(\/\(\(\?!.*\)\.\*\))"/.exec(proxy)?.[1];
    expect(source).toBeTruthy();
    const matcher = new RegExp(`^${source!.replace(/\\\\/g, "\\")}$`);
    for (const path of ["/", "/home", "/dashboard", "/api/account", "/library/pdfs/guide.pdf", "/audio/library/a.mp3", "/sign-in", "/robots.txt"]) {
      expect(matcher.test(path), path).toBe(true);
    }
    for (const path of ["/nutrition/oats.jpg", "/pages/nature.webp", "/imagery/sleep.webp", "/editorial/heroJoy.webp", "/icons/icon-192.png", "/voice/piper-worker.js", "/sw.js", "/manifest.webmanifest", "/offline.html"]) {
      expect(matcher.test(path), path).toBe(false);
    }
  });
});
