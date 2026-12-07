import { useEffect, useState } from "react";
import type { SettingsResponse } from "@shared/types";
import { getSettings } from "@client/lib/api";

// Server settings only change when the server restarts, so one request per page load is enough.
let settingsPromise: Promise<SettingsResponse> | null = null;

function loadSettings(): Promise<SettingsResponse> {
  settingsPromise ??= getSettings().catch((error: unknown) => {
    // Let a later caller try again instead of caching the failure.
    settingsPromise = null;
    throw error;
  });
  return settingsPromise;
}

// Returns null until the settings have loaded (or if they fail to load). The server enforces
// every setting itself, so a missing value only means the UI cannot adapt in advance.
export function useSettings(): SettingsResponse | null {
  const [settings, setSettings] = useState<SettingsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadSettings()
      .then((loaded) => {
        if (!cancelled) setSettings(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}
