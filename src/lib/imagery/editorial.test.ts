import { describe, expect, it } from "vitest";
import { EDITORIAL, editorialSrcSet, editorialUrl } from "./editorial";

const entries = Object.entries(EDITORIAL);

describe("editorial photos", () => {
  it("never lists the same Unsplash photo or page twice", () => {
    const ids = entries.map(([, photo]) => photo.id);
    const pages = entries.map(([, photo]) => photo.page);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(pages).size).toBe(pages.length);
  });

  it("uses only Unsplash CDN ids and Unsplash photo pages", () => {
    for (const [key, photo] of entries) {
      expect(photo.id, key).toMatch(/^photo-\d+-[0-9a-f]+$/);
      expect(photo.page, key).toMatch(/^https:\/\/unsplash\.com\/photos\/[\w-]+$/);
      expect(photo.alt.length, key).toBeGreaterThan(10);
    }
  });

  it("builds resized CDN addresses", () => {
    expect(editorialUrl("heroJoy", 800)).toBe("https://images.unsplash.com/photo-1546383906-0c780bf53528?auto=format&fit=crop&w=800&q=72");
    expect(editorialSrcSet("heroJoy", [480, 960])).toContain("w=960&q=72 960w");
  });
});
