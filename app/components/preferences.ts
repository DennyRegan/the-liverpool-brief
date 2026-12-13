"use client";
import { useState, useSyncExternalStore } from "react";
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("tlb-settings", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("tlb-settings", update);
  };
}
export function readPreference(key: string) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}
export function usePreference(key: string) {
  const stored = useSyncExternalStore(
    subscribe,
    () => readPreference(key),
    () => "",
  );
  const [fallback, set] = useState<{ key: string; value: string }>();
  function write(value: string) {
    try {
      localStorage.setItem(key, value);
      set(undefined);
      window.dispatchEvent(new Event("tlb-settings"));
    } catch {
      set({ key, value });
    }
  }
  return [fallback?.key === key ? fallback.value : stored, write] as const;
}
