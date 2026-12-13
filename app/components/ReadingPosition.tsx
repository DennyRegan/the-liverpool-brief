"use client";
import { useEffect } from "react";
import { finishedKey } from "@/lib/series-progress";
import { usePathname } from "next/navigation";
import {
  parsePlace,
  pauseKey,
  positionPrefix,
  type Place,
} from "@/lib/reading-progress";
import { usePreference, readPreference } from "./preferences";

function jump(body: HTMLElement, place: Place) {
  const box = body.getBoundingClientRect();
  const target =
    place.block === undefined ? null : body.children.item(place.block);
  const rect = target?.getBoundingClientRect();
  const y = rect
    ? rect.top + rect.height * (place.fraction ?? 0)
    : box.top + (box.height * place.pct) / 100;
  window.scrollBy({ top: y - innerHeight * 0.22, behavior: "instant" });
  if (target instanceof HTMLElement) {
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
}

const selector = ".article-body,.ha-body";
export function ReadingPosition({
  readingPath,
}: { readingPath?: string } = {}) {
  const pathname = usePathname();
  const path = readingPath ?? pathname;
  const key = positionPrefix + path;
  const [finished] = usePreference(finishedKey(path));
  const [raw] = usePreference(key);
  const [paused] = usePreference(pauseKey);
  const place = parsePlace(raw);
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(selector);
    if (!body || paused || finished) return;
    let timer = 0,
      cancelled = false;
    if (location.hash === "#resume") {
      document.fonts.ready.then(() =>
        requestAnimationFrame(() => {
          if (cancelled || readPreference(pauseKey)) return;
          const saved = parsePlace(readPreference(key));
          if (saved) jump(body, saved);
          history.replaceState(
            history.state,
            "",
            location.pathname + location.search,
          );
        }),
      );
    }
    function flush() {
      if (!timer || !body?.isConnected) return;
      clearTimeout(timer);
      timer = 0;
      const box = body.getBoundingClientRect();
      const line = innerHeight * 0.22;
      const pct = Math.round((100 * (line - box.top)) / box.height);
      if (!box.height || pct < 5 || readPreference(pauseKey)) return;
      try {
        if (pct >= 95 || (box.bottom <= innerHeight && box.top < 0)) {
          localStorage.removeItem(key);
        } else {
          const block = Array.from(body.children).findIndex(
            (el) => el.getBoundingClientRect().bottom > line,
          );
          const rect = body.children.item(block)?.getBoundingClientRect();
          const fraction = rect?.height
            ? Math.max(0, (line - rect.top) / rect.height)
            : 0;
          localStorage.setItem(
            key,
            JSON.stringify({ pct, block, fraction, time: Date.now() }),
          );
        }
      } catch {}
    }
    function scroll() {
      clearTimeout(timer);
      timer = window.setTimeout(flush, 250);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [key, paused, finished]);
  if (!place || paused || finished) return null;
  return (
    <button
      className="night-read"
      onClick={() => {
        const body = document.querySelector<HTMLElement>(selector);
        if (body) jump(body, place);
      }}
    >
      Resume {place.pct}%
    </button>
  );
}
