"use client";
import { useEffect } from "react";

// Keep the return point on this history entry only, including its filters.
export function ReturnToReading() {
  useEffect(() => {
    let interacted = false;
    function markInteraction() { interacted = true; }
    function remember(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[data-reading-link]");
      if (!link) return;
      interacted = false;
      history.replaceState({
        ...history.state,
        readingReturn: { page: location.href, id: link.id, href: link.href },
      }, "");
    }
    function restore() {
      const saved = history.state?.readingReturn;
      if (saved?.page !== location.href || interacted) return;
      // WebKit can focus the More results fragment before the return frame.
      // Leave any other focus, or a deliberate keyboard/touch choice, alone.
      const active = document.activeElement;
      if (active !== document.body && !(active?.matches("a[data-reading-link]") &&
        location.hash === "#" + active.id && /^hit-\d+$/.test(active.id))) return;
      const link = document.getElementById(saved.id);
      if (!(link instanceof HTMLAnchorElement) || link.href !== saved.href) return;
      link.closest("details")?.setAttribute("open", "");
      link.focus({ preventScroll: true });
      const rect = link.getBoundingClientRect();
      if (rect.top < 0 || rect.top >= innerHeight) link.scrollIntoView({ block: "center" });
    }
    document.addEventListener("keydown", markInteraction, true);
    document.addEventListener("pointerdown", markInteraction, true);
    const frame = requestAnimationFrame(restore);
    document.addEventListener("click", remember);
    window.addEventListener("pageshow", restore);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", markInteraction, true);
      document.removeEventListener("pointerdown", markInteraction, true);
      document.removeEventListener("click", remember);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  return null;
}
