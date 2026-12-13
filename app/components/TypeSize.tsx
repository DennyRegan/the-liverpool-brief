"use client";
import { Offline } from "./Offline";
import { ReadingGuide } from "./ReadingGuide";
import { ReadingPosition } from "./ReadingPosition";
import { usePreference } from "./preferences";
export { usePreference } from "./preferences";
export function TypeSize({ offline = true }: { offline?: boolean }) {
  const [large, size] = usePreference("tlb.large"),
    [night, mode] = usePreference("tlb.night");
  return (
    <>
      <button
        className="type-size"
        title="Larger text"
        aria-label="Larger article text"
        aria-pressed={!!large}
        onClick={() => size(large ? "" : "1")}
      >
        A<span>A</span>
      </button>
      <button
        className="night-read"
        aria-pressed={!!night}
        onClick={() => mode(night ? "" : "1")}
      >
        Night
      </button>
      {offline && <Offline key="offline" />}
      <ReadingGuide />
      <ReadingPosition />
    </>
  );
}
