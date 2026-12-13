"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { fold } from "@/lib/library-search";
export function Passage() {
  const path = usePathname();
  useEffect(() => {
    let selected: HTMLElement | undefined;
    function jump() {
      selected?.classList.remove("found-passage");
      const text = new URLSearchParams(location.hash.slice(1)).get("passage");
      if (!text) return;
      selected = Array.from(
        document.querySelectorAll<HTMLElement>(
          ".article-body>*,.ha-body>*,.season-page :is(p,li,h3,td,dd)",
        ),
      ).find((el) => fold(el.innerText).includes(text));
      if (!selected) return;
      selected.closest("details")?.setAttribute("open", "");
      selected.classList.add("found-passage");
      selected.tabIndex = -1;
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: "center" });
    }
    const frame = requestAnimationFrame(jump);
    window.addEventListener("hashchange", jump);
    return () => {
      cancelAnimationFrame(frame);
      selected?.classList.remove("found-passage");
      window.removeEventListener("hashchange", jump);
    };
  }, [path]);
  return null;
}
