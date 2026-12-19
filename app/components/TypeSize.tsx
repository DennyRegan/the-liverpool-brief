"use client";
import { useRef } from "react";
import { Offline } from "./Offline";
import { ReadingGuide } from "./ReadingGuide";
import { ReadingPosition } from "./ReadingPosition";
import { usePreference } from "./preferences";
export { usePreference } from "./preferences";
export function TypeSize({
  offline = true,
  article = true,
  readingPath,
}: {
  offline?: boolean;
  article?: boolean;
  readingPath?: string;
}) {
  const [large, size] = usePreference("tlb.large"),
    [night, mode] = usePreference("tlb.night");
  const settings = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="reading-options"
        aria-haspopup="dialog"
        onClick={() => settings.current?.showModal()}
      >
        Reading options
      </button>
      <dialog
        ref={settings}
        aria-label="Reading options"
        className="reading-settings"
      >
        <header>
          <strong>Reading options</strong>
          <button type="button" onClick={() => settings.current?.close()}>
            Close ×
          </button>
        </header>
        <button
          className="type-size"
          aria-pressed={!!large}
          onClick={() => size(large ? "" : "1")}
        >
          Larger article text
        </button>
        <button
          className="night-read"
          aria-pressed={!!night}
          onClick={() => mode(night ? "" : "1")}
        >
          Night mode
        </button>
        {offline && <Offline key="offline" />}
      </dialog>
      {article && <ReadingGuide />}
      {article && <ReadingPosition readingPath={readingPath} />}
    </>
  );
}
