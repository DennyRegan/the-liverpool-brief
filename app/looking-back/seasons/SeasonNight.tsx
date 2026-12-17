"use client";

import { usePreference } from "@/app/components/preferences";

export function SeasonNight() {
  const [night, setNight] = usePreference("tlb.night");
  return (
    <button className="night-read season-mode" type="button" aria-pressed={!!night}
      onClick={() => setNight(night ? "" : "1")}>
      Night mode
    </button>
  );
}
