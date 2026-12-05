import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDITORIAL, editorialUrl, type EditorialId } from "./editorial";

const entries = Object.entries(EDITORIAL);

/** Width of a WebP file from its header (VP8, VP8L, or VP8X), or null. */
function webpWidth(bytes: Buffer): number | null {
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = bytes.toString("ascii", 12, 16);
  if (chunk === "VP8X") return 1 + bytes.readUIntLE(24, 3);
  if (chunk === "VP8L") return 1 + (bytes.readUInt32LE(21) & 0x3fff);
  if (chunk === "VP8 ") return bytes.readUInt16LE(26) & 0x3fff;
  return null;
}

describe("editorial photos", () => {
  it("never lists the same Unsplash photo or page twice", () => {
    const ids = entries.map(([, photo]) => photo.id);
    const pages = entries.map(([, photo]) => photo.page);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(pages).size).toBe(pages.length);
  });

  it("records the Unsplash source of every photo", () => {
    for (const [key, photo] of entries) {
      expect(photo.id, key).toMatch(/^photo-\d+-[0-9a-f]+$/);
      expect(photo.page, key).toMatch(/^https:\/\/unsplash\.com\/photos\/[\w-]+$/);
      expect(photo.alt.length, key).toBeGreaterThan(10);
    }
  });

  it("serves every photo from a stored WebP in public/editorial", () => {
    for (const [key] of entries) {
      const url = editorialUrl(key as EditorialId);
      expect(url, key).toBe(`/editorial/${key}.webp`);
      const file = path.join(process.cwd(), "public", url);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, key).toBeLessThan(250_000);
      expect(webpWidth(readFileSync(file)), key).toBe(1200);
    }
  });
});
