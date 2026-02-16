"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getSnapshot() {
  return !navigator.onLine;
}

function getServerSnapshot() {
  return false;
}

export function OfflineBanner() {
  const isOffline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (!isOffline) return null;

  return (
    <div className="flex items-center justify-center gap-2 bg-lego-yellow px-4 py-2 text-sm font-semibold text-foreground">
      <WifiOff className="h-4 w-4" />
      <span>
        You&apos;re offline. BrickForge requires an internet connection.
      </span>
    </div>
  );
}
