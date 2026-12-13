"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePreference } from "./preferences";
async function enable() {
  if (!("serviceWorker" in navigator)) throw new Error("Unavailable");
  await navigator.serviceWorker.register("/reader-worker.js", { scope: "/" });
  await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => setTimeout(reject, 12000)),
  ]);
}
export function Offline() {
  const path = usePathname(),
    key = "tlb.offline." + path;
  const [saved] = usePreference(key);
  const [status, update] = useState("");
  async function toggle() {
    try {
      if (saved) localStorage.removeItem(key);
      else {
        update("Saving…");
        const body = document.querySelector<HTMLElement>(
          ".article-body,.ha-body",
        );
        if (!body) throw Error();
        const title =
          document.querySelector("main h1")?.textContent || document.title;
        const blocks = Array.from(body.children)
          .map((el) => ({
            text: (el as HTMLElement).innerText,
            heading: /^H[2-4]$/.test(el.tagName),
          }))
          .filter((b) => b.text);
        await enable();
        localStorage.setItem(
          key,
          JSON.stringify({
            blocks,
            title,
            saved: Date.now(),
            date: new Date().toLocaleDateString("en-GB"),
          }),
        );
      }
      window.dispatchEvent(new Event("tlb-settings"));
      update("");
    } catch {
      update(
        "Offline storage unavailable. Check your connection and browser settings.",
      );
    }
  }
  return (
    <>
      <button
        className="keep-local"
        disabled={status === "Saving…"}
        aria-pressed={!!saved}
        onClick={toggle}
      >
        {saved ? "Remove offline copy" : "Keep offline"}
      </button>
      {status && <span role="status">{status}</span>}
    </>
  );
}
type InstallEvent = Event & { prompt: () => Promise<void> };
export function AppTools() {
  const [install, setInstall] = useState<InstallEvent>();
  useEffect(() => {
    function ready(e: Event) {
      e.preventDefault();
      setInstall(e as InstallEvent);
    }
    window.addEventListener("beforeinstallprompt", ready);
    enable().catch(() => {});
    return () => window.removeEventListener("beforeinstallprompt", ready);
  }, []);
  return (
    <details className="reg-person">
      <summary>Offline reading &amp; installation</summary>
      <p>
        Choose Keep offline on an article for a text copy on this device. Saved
        copies stay as they were when downloaded. Clearing browser data removes
        them.
      </p>
      <a href="/offline.html">Open offline reading →</a>
      {install ? (
        <button
          onClick={async () => {
            await install.prompt();
            setInstall(undefined);
          }}
        >
          Install The Liverpool Brief
        </button>
      ) : (
        <p>
          Use your browser’s Install or Add to Home Screen option if available.
        </p>
      )}
    </details>
  );
}
