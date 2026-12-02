import { describe, expect, it } from "vitest";
import { WARM_INTERVAL_MS, warmedRecently } from "./offline-data";

describe("warmedRecently", () => {
  const now = 1_800_000_000_000;

  it("asks again when nothing is stored", () => {
    expect(warmedRecently(null, now)).toBe(false);
    expect(warmedRecently("", now)).toBe(false);
  });

  it("skips a refresh made less than a day ago", () => {
    expect(warmedRecently(String(now - 60_000), now)).toBe(true);
    expect(warmedRecently(String(now - WARM_INTERVAL_MS + 1), now)).toBe(true);
  });

  it("refreshes once a day has passed", () => {
    expect(warmedRecently(String(now - WARM_INTERVAL_MS), now)).toBe(false);
  });

  it("treats a broken or future time as stale", () => {
    expect(warmedRecently("1", now)).toBe(false);
    expect(warmedRecently("soon", now)).toBe(false);
    expect(warmedRecently(String(now + 60_000), now)).toBe(false);
  });
});
