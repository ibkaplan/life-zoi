import type { SupabaseClient } from "@supabase/supabase-js";
import { readPendingReadings, removePendingReading } from "./pending";
import { insertPendingReading } from "./repository";
import type { HealthReading } from "./types";

export type SyncResult = { sent: HealthReading[]; left: number; missingTable: boolean };

/**
 * Sends the readings that waited on this device to the signed-in account, oldest
 * first, and removes each one from the device as soon as the account has it. It stops
 * at the first reading that fails and tries again next time. Each reading keeps its
 * own id, so a second try after a lost answer cannot make a copy.
 */
export async function sendPendingReadings(storage: Storage | null, client: SupabaseClient, userId: string): Promise<SyncResult> {
  const waiting = readPendingReadings(storage, userId);
  const sent: HealthReading[] = [];
  let left = waiting.length;
  for (const item of waiting) {
    const result = await insertPendingReading(client, userId, item.id, item.reading);
    if (!result.ok) return { sent, left, missingTable: result.missingTable };
    removePendingReading(storage, userId, item.id);
    sent.push(result.value);
    left -= 1;
  }
  return { sent, left, missingTable: false };
}
