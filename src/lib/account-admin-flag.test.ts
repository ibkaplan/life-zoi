import { describe, expect, it } from "vitest";
import { ADMIN_FLAG_TTL_MS, readAdminFlag } from "./account-store";

const user = "7b1c2d3e-0000-4000-8000-000000000001";
const now = 1_800_000_000_000;
const kept = (value: object) => JSON.stringify(value);

describe("readAdminFlag", () => {
  it("reuses a recent answer for the same member", () => {
    expect(readAdminFlag(kept({ userId: user, isAdmin: true, at: now - 1000 }), user, now)).toBe(true);
    expect(readAdminFlag(kept({ userId: user, isAdmin: false, at: now - 1000 }), user, now)).toBe(false);
  });

  it("asks again for another member", () => {
    expect(readAdminFlag(kept({ userId: "someone-else", isAdmin: true, at: now }), user, now)).toBeNull();
  });

  it("asks again once the answer is old, from the future, or unreadable", () => {
    expect(readAdminFlag(kept({ userId: user, isAdmin: true, at: now - ADMIN_FLAG_TTL_MS }), user, now)).toBeNull();
    expect(readAdminFlag(kept({ userId: user, isAdmin: true, at: now + 1000 }), user, now)).toBeNull();
    expect(readAdminFlag("not json", user, now)).toBeNull();
    expect(readAdminFlag(kept({ userId: user, isAdmin: "yes", at: now }), user, now)).toBeNull();
    expect(readAdminFlag(null, user, now)).toBeNull();
  });
});
