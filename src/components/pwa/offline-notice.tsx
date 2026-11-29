"use client";

import "@/components/pwa/offline-notice.css";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/locale-provider";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** How long "You are back online" stays after the connection returns. */
const BACK_ONLINE_MS = 5000;

/**
 * A calm bar at the bottom of every page while the device has no internet. It says
 * briefly what still works and that diary readings wait on this device. It shows nothing
 * about the person and stores nothing.
 */
export function OfflineNotice() {
  const { t } = useLocale();
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const [wasOffline, setWasOffline] = useState(false);
  const [backOnline, setBackOnline] = useState(false);

  useEffect(() => {
    if (!online) {
      queueMicrotask(() => {
        setWasOffline(true);
        setBackOnline(false);
      });
      return;
    }
    if (!wasOffline) return;
    queueMicrotask(() => setBackOnline(true));
    const timer = window.setTimeout(() => {
      setBackOnline(false);
      setWasOffline(false);
    }, BACK_ONLINE_MS);
    return () => window.clearTimeout(timer);
  }, [online, wasOffline]);

  if (online && !backOnline) return null;

  return (
    <div className={`offline-notice no-print${online ? " is-online" : ""}`} role="status" aria-live="polite">
      {online ? (
        <p>
          <strong>{t("You are back online.")}</strong> {t("Diary readings that waited on this device are sent to your account.")}
        </p>
      ) : (
        <p>
          <strong>{t("You are offline.")}</strong>{" "}
          {t("Pages you used here before still open. New diary readings wait on this device until you are back online.")}
        </p>
      )}
    </div>
  );
}
