"use client";
import Link from "next/link";
import type { ReactNode } from "react";

export function CollectionBackLink({href, children}: {href:string; children:ReactNode}) {
  return <Link href={href} onClick={event=>{
    try {
      const stored=JSON.parse(sessionStorage.getItem("collection-return") ?? "null");
      if (stored?.article===location.pathname && typeof stored.href==="string" && (stored.href.startsWith(href+"?") || stored.href.startsWith(href+"#"))) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        location.assign(stored.href);
      }
    } catch {}
  }}>{children}</Link>;
}
