"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAccountSnapshot } from "@/lib/account-store";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { isOffline } from "@/lib/pwa/offline-data";
import {
  clearPendingReadings,
  pendingAsReading,
  queueReading,
  readPendingReadings,
  removePendingReading,
  type PendingReading,
} from "./pending";
import { sendPendingReadings } from "./sync";
import { insertReading, loadReadings, removeAllReadings, removeReading } from "./repository";
import { sampleReadings } from "./sample";
import type { HealthReading, NewReading } from "./types";

/**
 * loading: reading the account. account: saved in the person's account.
 * device: no internet; new readings wait on this device and are sent when it is back.
 * not-ready: the account is signed in but the diary table is not set up yet.
 * offline: the account could not be reached. sample: the labeled sample.
 * signed-out: nobody is signed in (members' pages normally prevent this).
 */
export type DiaryStatus = "loading" | "account" | "device" | "not-ready" | "offline" | "sample" | "signed-out";

/** Where add() put the reading, or false when it was not saved. */
export type SaveResult = false | "account" | "device";

export type DiaryApi = {
  status: DiaryStatus;
  readings: HealthReading[];
  /** Readings typed offline that have not reached the account yet. */
  pending: HealthReading[];
  add: (reading: NewReading) => Promise<SaveResult>;
  remove: (id: string) => Promise<boolean>;
  removeAll: () => Promise<boolean>;
  removePending: (id: string) => void;
  retry: () => void;
};

function localStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function byNewest(list: HealthReading[]): HealthReading[] {
  return [...list].sort((a, b) => b.measuredAt.localeCompare(a.measuredAt));
}

/**
 * The diary lives in the account. It keeps no copy of the account's readings in this
 * browser, so readings are not left behind on a shared computer. The one exception:
 * a reading typed while offline waits on this device (pending.ts) until it is sent,
 * then is removed from here.
 *
 * `offlineOwner` is the member who last signed in on this browser. It is used only
 * while the browser is offline, when the account cannot be asked who is signed in.
 */
export function useHealthDiary(userId: string | null, sample: boolean, offlineOwner: string | null = null): DiaryApi {
  const [status, setStatus] = useState<DiaryStatus>("loading");
  const [readings, setReadings] = useState<HealthReading[]>([]);
  const [pending, setPending] = useState<PendingReading[]>([]);
  const [attempt, setAttempt] = useState(0);
  const owner = sample ? null : (userId ?? offlineOwner);

  useEffect(() => {
    // Back online: load the account again, which also sends what waited here.
    const online = () => setAttempt((value) => value + 1);
    // Gone offline: keep what is on screen and save new readings on this device.
    const offline = () => {
      if (owner) setStatus((current) => (current === "account" || current === "offline" ? "device" : current));
    };
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, [owner]);

  useEffect(() => {
    let live = true;
    const settle = (next: DiaryStatus, rows: HealthReading[]) => {
      if (!live) return;
      setStatus(next);
      setReadings(rows);
    };
    if (sample) {
      queueMicrotask(() => {
        settle("sample", sampleReadings());
        if (live) setPending([]);
      });
      return () => {
        live = false;
      };
    }
    const waiting = readPendingReadings(localStore(), owner);
    queueMicrotask(() => live && setPending(waiting));
    const supabase = getBrowserSupabase();
    if (!userId || !supabase) {
      const canQueue = Boolean(supabase && offlineOwner && isOffline());
      queueMicrotask(() => settle(canQueue ? "device" : "signed-out", []));
      return () => {
        live = false;
      };
    }
    queueMicrotask(() => live && setStatus("loading"));
    void (async () => {
      const result = await loadReadings(supabase, userId);
      if (!live) return;
      if (!result.ok) {
        settle(result.missingTable ? "not-ready" : isOffline() ? "device" : "offline", []);
        return;
      }
      const rows = result.value;
      settle("account", rows);
      if (waiting.length === 0) return;
      // Send readings that waited offline. Each keeps its id, so a second sender cannot make a copy.
      const synced = await sendPendingReadings(localStore(), supabase, userId);
      if (!live) return;
      if (synced.missingTable) {
        settle("not-ready", []);
        return;
      }
      const ids = new Set(synced.sent.map((row) => row.id));
      setReadings(byNewest([...synced.sent, ...rows.filter((row) => !ids.has(row.id))]));
      setPending(readPendingReadings(localStore(), userId));
    })();
    return () => {
      live = false;
    };
  }, [userId, sample, offlineOwner, owner, attempt]);

  const queue = useCallback(
    (reading: NewReading): SaveResult => {
      if (!owner) return false;
      const item = queueReading(localStore(), owner, reading);
      if (!item) return false;
      setPending(readPendingReadings(localStore(), owner));
      setStatus("device");
      return "device";
    },
    [owner],
  );

  const add = useCallback(
    async (reading: NewReading): Promise<SaveResult> => {
      if (status === "device") return queue(reading);
      const supabase = getBrowserSupabase();
      if (status !== "account" || !supabase || !userId) return false;
      const result = await insertReading(supabase, userId, reading);
      if (!result.ok) {
        if (result.missingTable) setStatus("not-ready");
        // The connection dropped while the page was open: keep it on this device instead.
        else if (isOffline()) return queue(reading);
        return false;
      }
      setReadings((current) => byNewest([result.value, ...current]));
      return "account";
    },
    [status, userId, queue],
  );

  const remove = useCallback(
    async (id: string) => {
      const supabase = getBrowserSupabase();
      if (status !== "account" || !supabase || !userId) return false;
      const ok = await removeReading(supabase, userId, id);
      if (ok) setReadings((current) => current.filter((reading) => reading.id !== id));
      return ok;
    },
    [status, userId],
  );

  const removeAll = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (status !== "account" || !supabase || !userId) return false;
    const ok = await removeAllReadings(supabase, userId);
    if (ok) {
      setReadings([]);
      clearPendingReadings(localStore());
      setPending([]);
    }
    return ok;
  }, [status, userId]);

  const removePending = useCallback(
    (id: string) => {
      if (!owner) return;
      setPending(removePendingReading(localStore(), owner, id));
    },
    [owner],
  );

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const pendingReadings = useMemo(() => byNewest(pending.map(pendingAsReading)), [pending]);

  return { status, readings, pending: pendingReadings, add, remove, removeAll, removePending, retry };
}

/** "Clear my data" in Settings: deletes every diary reading in the signed-in account and any waiting on this device. */
export async function clearHealthDiaryAccount(): Promise<void> {
  clearPendingReadings(localStore());
  const supabase = getBrowserSupabase();
  const userId = getAccountSnapshot().userId;
  if (!supabase || !userId) return;
  await removeAllReadings(supabase, userId);
}
