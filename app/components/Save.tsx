"use client";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

const key = "tlb.reading-list.v1";
function snapshot() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("reading-list", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("reading-list", update);
  };
}
export function useReadingList(): string[] {
  const json = useSyncExternalStore(subscribe, snapshot, () => "[]");
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}
export function Save({ href, title }: { href?: string; title: string }) {
  const path = usePathname(),
    url = href ?? path;
  const list = useReadingList(),
    saved = list.includes(url);
  const [error, setError] = useState(false);
  function toggle() {
    try {
      localStorage.setItem(key, JSON.stringify(saved ? list.filter((v) => v !== url) : [url, ...list]));
      window.dispatchEvent(new Event("reading-list"));
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <button
      type="button"
      aria-label={(saved ? "Remove from saved · " : "Save · ") + title}
      aria-pressed={saved}
      className="save-piece"
      onClick={toggle}
    >
      <svg
        width="15"
        height="19"
        viewBox="0 0 16 20"
        stroke="currentColor"
        strokeWidth="1.5"
        fill={saved ? "currentColor" : "none"}
        aria-hidden="true"
      >
        <path d="M2 1H14V18L8 14L2 18Z" />
      </svg>
      <span aria-live="polite">{error ? "Storage unavailable" : saved ? "Saved" : "Save"}</span>
    </button>
  );
}
