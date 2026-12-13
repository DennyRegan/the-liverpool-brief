"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { passages } from "@/lib/reading-guide";
const selector = ".article-body,.ha-body";
export function ReadingGuide() {
  const path = usePathname(),
    bar = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [guide, set] = useState<{
    parts: ReturnType<typeof passages>;
    minutes: number;
  }>();
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(selector);
    if (!body) return;
    let frame = 0,
      previousY = window.scrollY;
    function paint() {
      frame = 0;
      if (!body || !bar.current) return;
      const rect = body.getBoundingClientRect();
      const fraction = Math.min(
        1,
        Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight)),
      );
      bar.current.dataset.active = String(
        rect.top < 0 && rect.bottom > innerHeight * 0.35,
      );
      // On a phone reveal the shortcut on an upward scroll. Keep the column clear while reading down.
      if (Math.abs(window.scrollY - previousY) > 8) {
        bar.current.dataset.returning = String(window.scrollY < previousY);
        previousY = window.scrollY;
      }
      bar.current.style.transform = "scaleX(" + fraction + ")";
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(scroll);
    observer.observe(body);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    paint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [path]);
  function open() {
    const body = document.querySelector<HTMLElement>(selector);
    if (!body) return;
    let remaining = 0;
    const blocks = Array.from(body.children).map((el) => {
      const text = el.textContent?.trim() ?? "";
      const rect = el.getBoundingClientRect();
      remaining +=
        Math.min(
          1,
          Math.max(
            0,
            (rect.bottom - innerHeight * 0.22) / Math.max(1, rect.height),
          ),
        ) * text.split(/\s+/).length;
      return { text, heading: /^H[2-4]$/.test(el.tagName) };
    });
    set({ parts: passages(blocks), minutes: Math.ceil(remaining / 225) });
    dialog.current?.showModal();
  }
  return (
    <>
      <div aria-hidden="true" className="reader-line" ref={bar} />
      <button
        className="reader-jump"
        aria-label="Guide to this article"
        aria-haspopup="dialog"
        onClick={open}
      >
        Guide ↑
      </button>
      <button className="night-read" onClick={open} aria-haspopup="dialog">
        Guide
      </button>
      <dialog ref={dialog} className="reader-guide" aria-label="Reading guide">
        <header>
          <strong>Reading guide</strong>
          <button onClick={() => dialog.current?.close()}>Close ×</button>
        </header>
        <p>About {guide?.minutes} min remaining</p>
        {guide?.parts.map(({ i, label, heading }) => (
          <button
            key={i}
            onClick={() => {
              dialog.current?.close();
              const el = document.querySelector(selector)?.children.item(i);
              if (el instanceof HTMLElement) {
                el.tabIndex = -1;
                el.focus({ preventScroll: true });
                el.scrollIntoView({ block: "start" });
              }
            }}
          >
            <small>
              {i === 0 ? "Opening" : heading ? "Section" : "Passage"}
            </small>
            {label}
          </button>
        ))}
      </dialog>
    </>
  );
}
