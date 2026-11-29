import { describe, expect, it } from "vitest";
import { clearPendingReadings, MAX_PENDING, PENDING_KEY, queueReading, readPendingReadings, removePendingReading } from "./pending";
import { sendPendingReadings } from "./sync";
import type { NewReading } from "./types";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, String(value)),
  };
}

const ALICE = "11111111-1111-4111-8111-111111111111";
const BOB = "22222222-2222-4222-8222-222222222222";
const bp: NewReading = { kind: "blood_pressure", measuredAt: "2026-11-28T08:00:00.000Z", systolic: 128, diastolic: 82, pulse: 70, note: "after coffee" };
const sugar: NewReading = { kind: "glucose", measuredAt: "2026-11-28T09:00:00.000Z", glucose: 95, context: "fasting", unit: "mmol/L", note: "" };

describe("offline diary queue", () => {
  it("keeps a reading for one account until it is removed", () => {
    const storage = memoryStorage();
    const item = queueReading(storage, ALICE, bp);
    expect(item).not.toBeNull();
    expect(readPendingReadings(storage, ALICE)).toEqual([item]);
    expect(removePendingReading(storage, ALICE, item!.id)).toEqual([]);
    expect(storage.getItem(PENDING_KEY)).toBeNull();
  });

  it("never shows one account's readings to another, and replaces them on a new queue", () => {
    const storage = memoryStorage();
    queueReading(storage, ALICE, bp);
    expect(readPendingReadings(storage, BOB)).toEqual([]);
    queueReading(storage, BOB, sugar);
    expect(readPendingReadings(storage, ALICE)).toEqual([]);
    expect(readPendingReadings(storage, BOB)).toHaveLength(1);
  });

  it("checks readings with the diary's limits and drops anything changed by hand", () => {
    const storage = memoryStorage();
    expect(queueReading(storage, ALICE, { ...bp, systolic: 900 })).toBeNull();
    expect(queueReading(storage, "not-an-id", bp)).toBeNull();
    const item = queueReading(storage, ALICE, bp)!;
    const raw = JSON.parse(storage.getItem(PENDING_KEY)!);
    raw.items.push({ id: "33333333-3333-4333-8333-333333333333", queuedAt: "x", reading: { kind: "glucose", glucose: 5000 } });
    raw.items.push({ id: "<script>", queuedAt: "x", reading: bp });
    storage.setItem(PENDING_KEY, JSON.stringify(raw));
    expect(readPendingReadings(storage, ALICE).map((entry) => entry.id)).toEqual([item.id]);
    storage.setItem(PENDING_KEY, "{not json");
    expect(readPendingReadings(storage, ALICE)).toEqual([]);
  });

  it("holds at most MAX_PENDING readings and clears completely", () => {
    const storage = memoryStorage();
    for (let i = 0; i < MAX_PENDING; i += 1) expect(queueReading(storage, ALICE, bp)).not.toBeNull();
    expect(queueReading(storage, ALICE, bp)).toBeNull();
    clearPendingReadings(storage);
    expect(storage.getItem(PENDING_KEY)).toBeNull();
  });

  it("works without storage", () => {
    expect(queueReading(null, ALICE, bp)).toBeNull();
    expect(readPendingReadings(null, ALICE)).toEqual([]);
  });
});

type Call = { row: Record<string, unknown> };

/** A stand-in for the Supabase client: insert answers from `answers`, in order. */
function fakeClient(answers: Array<{ code?: string } | null>, existing: Record<string, unknown> | null = null) {
  const calls: Call[] = [];
  const client = {
    from: () => ({
      insert: (row: Record<string, unknown>) => {
        calls.push({ row });
        const error = answers.shift() ?? null;
        return {
          select: () => ({
            single: async () => (error ? { data: null, error } : { data: { ...row }, error: null }),
          }),
        };
      },
      select: () => ({
        eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: existing, error: null }) }) }),
      }),
    }),
  };
  return { client: client as never, calls };
}

describe("sending readings that waited offline", () => {
  it("sends each reading with its own id and removes it from the device", async () => {
    const storage = memoryStorage();
    const first = queueReading(storage, ALICE, bp)!;
    const second = queueReading(storage, ALICE, sugar)!;
    const { client, calls } = fakeClient([null, null]);
    const result = await sendPendingReadings(storage, client, ALICE);
    expect(calls.map((call) => call.row.id)).toEqual([first.id, second.id]);
    expect(calls.every((call) => call.row.user_id === ALICE)).toBe(true);
    expect(result.sent.map((row) => row.id)).toEqual([first.id, second.id]);
    expect(result.left).toBe(0);
    expect(readPendingReadings(storage, ALICE)).toEqual([]);
  });

  it("treats a reading the account already has (same id) as sent, so no copy is made", async () => {
    const storage = memoryStorage();
    const item = queueReading(storage, ALICE, bp)!;
    const { client } = fakeClient([{ code: "23505" }], {
      id: item.id,
      kind: "blood_pressure",
      measured_at: bp.measuredAt,
      systolic: 128,
      diastolic: 82,
      pulse: 70,
      glucose_mgdl: null,
      glucose_context: null,
      total_mgdl: null,
      ldl_mgdl: null,
      hdl_mgdl: null,
      triglycerides_mgdl: null,
      unit: null,
      note: "after coffee",
    });
    const result = await sendPendingReadings(storage, client, ALICE);
    expect(result.sent).toHaveLength(1);
    expect(readPendingReadings(storage, ALICE)).toEqual([]);
  });

  it("stops at the first failure and keeps the rest for next time", async () => {
    const storage = memoryStorage();
    queueReading(storage, ALICE, bp);
    queueReading(storage, ALICE, sugar);
    const { client, calls } = fakeClient([{ code: "08006" }]);
    const result = await sendPendingReadings(storage, client, ALICE);
    expect(calls).toHaveLength(1);
    expect(result).toMatchObject({ sent: [], left: 2, missingTable: false });
    expect(readPendingReadings(storage, ALICE)).toHaveLength(2);
  });

  it("does not send another account's readings", async () => {
    const storage = memoryStorage();
    queueReading(storage, ALICE, bp);
    const { client, calls } = fakeClient([]);
    await sendPendingReadings(storage, client, BOB);
    expect(calls).toHaveLength(0);
    expect(readPendingReadings(storage, ALICE)).toHaveLength(1);
  });
});
