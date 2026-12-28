"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getLondonToday } from "@/lib/content/london";

// The server decides eligibility. Recheck open tabs on the next London day.
export function HomeDateRefresh({ today }: { today: string }) {
  const router = useRouter();
  useEffect(() => {
    function check() {
      if (!document.hidden && getLondonToday() > today) router.refresh();
    }
    const timer = window.setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    check();
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [router, today]);
  return null;
}
