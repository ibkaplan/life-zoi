import { readingToRow, rowToReading } from "./repository";
import type { HealthReading, NewReading } from "./types";

/**
 * Diary readings typed while offline, waiting to be sent to the account.
 *
 * The diary normally keeps nothing in the browser (HEALTH_DIARY.md). The one
 * exception is this short queue: a reading the person saved while there was no
 * internet stays here until it reaches `health_readings`, and is removed from here
 * as soon as it does. It is kept for one account only, never for a sample, holds at
 * most MAX_PENDING readings, and is removed on sign-out, account deletion, and
 * "Clear my data". Readings already in the account are never copied here.
 */
export const PENDING_KEY = "lifezoi.diary.pending.v1";
export const MAX_PENDING = 100;

export type PendingReading = {
  /** Also the row id it gets in the account, so sending it twice cannot make two rows. */
  id: string;
  queuedAt: string;
  reading: NewReading;
};

type Stored = { v: 1; owner: string; items: PendingReading[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function newPendingId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** The reading checked again with the same limits as a row from the account, or null. */
function clean(id: string, reading: unknown, owner: string): HealthReading | null {
  if (!reading || typeof reading !== "object") return null;
  try {
    return rowToReading({ id, ...readingToRow(reading as NewReading, owner) });
  } catch {
    return null;
  }
}

function withoutId(reading: HealthReading): NewReading {
  const { id: _id, ...rest } = reading;
  void _id;
  return rest as NewReading;
}

function read(storage: Storage | null): Stored | null {
  try {
    const raw = storage?.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Stored>;
    if (parsed?.v !== 1 || typeof parsed.owner !== "string" || !UUID.test(parsed.owner) || !Array.isArray(parsed.items)) return null;
    const items: PendingReading[] = [];
    for (const item of parsed.items.slice(0, MAX_PENDING)) {
      if (!item || typeof item.id !== "string" || !UUID.test(item.id) || typeof item.queuedAt !== "string") continue;
      const reading = clean(item.id, item.reading, parsed.owner);
      if (reading) items.push({ id: item.id, queuedAt: item.queuedAt, reading: withoutId(reading) });
    }
    return { v: 1, owner: parsed.owner, items };
  } catch {
    return null;
  }
}

function write(storage: Storage | null, owner: string, items: PendingReading[]): boolean {
  try {
    if (!storage) return false;
    if (items.length === 0) storage.removeItem(PENDING_KEY);
    else storage.setItem(PENDING_KEY, JSON.stringify({ v: 1, owner, items } satisfies Stored));
    return true;
  } catch {
    return false;
  }
}

/** Readings waiting for this account. Readings queued for another account are never shown. */
export function readPendingReadings(storage: Storage | null, owner: string | null): PendingReading[] {
  if (!owner) return [];
  const stored = read(storage);
  return stored && stored.owner === owner ? stored.items : [];
}

/**
 * Adds a reading to the queue. A queue left by another account on this browser is
 * replaced, so one person's readings are never sent to someone else's diary.
 */
export function queueReading(
  storage: Storage | null,
  owner: string,
  reading: NewReading,
  now: Date = new Date(),
  id: string = newPendingId(),
): PendingReading | null {
  if (!UUID.test(owner) || !UUID.test(id)) return null;
  const checked = clean(id, reading, owner);
  if (!checked) return null;
  const current = readPendingReadings(storage, owner);
  if (current.length >= MAX_PENDING) return null;
  const item: PendingReading = { id, queuedAt: now.toISOString(), reading: withoutId(checked) };
  return write(storage, owner, [...current, item]) ? item : null;
}

export function removePendingReading(storage: Storage | null, owner: string, id: string): PendingReading[] {
  const next = readPendingReadings(storage, owner).filter((item) => item.id !== id);
  write(storage, owner, next);
  return next;
}

export function clearPendingReadings(storage: Storage | null): void {
  try {
    storage?.removeItem(PENDING_KEY);
  } catch {
    // Nothing to remove.
  }
}

/** A queued reading as a diary reading, for the "waiting to be sent" list. */
export function pendingAsReading(item: PendingReading): HealthReading {
  return { ...item.reading, id: item.id } as HealthReading;
}
