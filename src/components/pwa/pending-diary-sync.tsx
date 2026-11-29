"use client";

import { useEffect } from "react";
import { useAccount } from "@/lib/account-store";
import { readPendingReadings } from "@/lib/health-diary/pending";
import { sendPendingReadings } from "@/lib/health-diary/sync";
import { getBrowserSupabase } from "@/lib/supabase-browser";

/**
 * Sends diary readings that waited on this device as soon as the member is signed in
 * and online again, on whatever page is open. The diary page does the same when it
 * opens. Renders nothing.
 */
export function PendingDiarySync() {
  const account = useAccount();
  const userId = account.phase === "ready" ? account.userId : null;

  useEffect(() => {
    if (!userId) return;
    let storage: Storage | null = null;
    try {
      storage = window.localStorage;
    } catch {
      return;
    }
    if (readPendingReadings(storage, userId).length === 0) return;
    const supabase = getBrowserSupabase();
    if (!supabase || navigator.onLine === false) return;
    void sendPendingReadings(storage, supabase, userId).catch(() => undefined);
  }, [userId]);

  return null;
}
